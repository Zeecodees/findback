<?php
// backend/api/claims/create.php

require_once __DIR__ . '/../../config/auth.php';
require_once __DIR__ . '/../../config/mail.php';

$auth = Auth::requireAuth();
if (empty($auth['userId'])) {
    http_response_code(401);
    echo json_encode([
        'success' => false,
        'message' => 'Unauthorized: Invalid claimant credentials.'
    ]);
    exit();
}

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

$itemId = isset($data['itemId']) ? trim($data['itemId']) : '';
$proofDescription = isset($data['proofDescription']) ? trim($data['proofDescription']) : '';
$claimantPhone = isset($data['claimantPhone']) ? trim($data['claimantPhone']) : (isset($data['contactNumber']) ? trim($data['contactNumber']) : (isset($data['phone']) ? trim($data['phone']) : ''));
$message = isset($data['message']) ? trim($data['message']) : '';
$contactInfo = isset($data['contactInfo']) ? trim($data['contactInfo']) : '';
if (empty($message)) {
    $message = $proofDescription;
}

if (empty($itemId) || empty($proofDescription)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Please provide the item ID and proof/identifying details.'
    ]);
    exit();
}

if (empty($claimantPhone) || !preg_match('/^[+]?[0-9\s\-()]{7,15}$/', $claimantPhone)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Please provide a valid Contact Number (7-15 digits) so the finder can contact you to arrange return.'
    ]);
    exit();
}

$db = Database::getDatabase();
if (!$db) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database is not available.']);
    exit();
}

try {
    // Resilient item lookup
    $itemOr = [
        ['_id' => $itemId],
        ['id' => $itemId]
    ];
    if (class_exists('MongoDB\\BSON\\ObjectId') && strlen($itemId) === 24) {
        try {
            array_unshift($itemOr, ['_id' => new MongoDB\BSON\ObjectId($itemId)]);
        } catch (Exception $e) {}
    }
    $itemDoc = $db->items->findOne(['$or' => $itemOr]);
    if (!$itemDoc) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Item not found.']);
        exit();
    }

    $item = (array)$itemDoc;
    $canonicalItemId = (string)($item['_id'] ?? $item['id'] ?? $itemId);

    if ((string)($item['userId'] ?? '') === (string)$auth['userId']) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'You cannot claim your own reported item.']);
        exit();
    }

    if (in_array(strtolower($item['status'] ?? ''), ['returned', 'closed', 'archived'])) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'This item has already been marked as returned or closed.']);
        exit();
    }

    // Check if user already submitted a pending or accepted claim for this item
    $existingClaim = $db->claims->findOne([
        '$or' => [
            ['itemId' => $canonicalItemId],
            ['itemId' => $itemId]
        ],
        'claimantUserId' => $auth['userId'],
        'status' => ['$in' => ['pending', 'accepted', 'approved']]
    ]);

    if ($existingClaim) {
        http_response_code(409);
        echo json_encode(['success' => false, 'message' => 'You already have an active or approved claim for this item. Check your dashboard.']);
        exit();
    }

    $now = date('Y-m-d H:i:s');
    $claimDoc = [
        'itemId' => $canonicalItemId,
        'itemName' => $item['itemName'] ?? '',
        'claimantUserId' => $auth['userId'],
        'claimantName' => $auth['name'],
        'claimantEmail' => $auth['email'],
        'claimantPhone' => $claimantPhone,
        'itemOwnerUserId' => $item['userId'] ?? '',
        'proofDescription' => $proofDescription,
        'message' => $message,
        'contactInfo' => $contactInfo,
        'status' => 'pending',
        'responseNote' => '',
        'createdAt' => $now,
        'updatedAt' => $now
    ];

    $res = $db->claims->insertOne($claimDoc);
    $insertedId = (string)($res->insertedId ?? $res->getInsertedId());
    $claimDoc['_id'] = $insertedId;
    $claimDoc['id'] = $insertedId;

    // Send notification to item owner/finder
    if (!empty($item['userId'])) {
        $db->notifications->insertOne([
            'userId' => $item['userId'],
            'title' => 'New Claim Received!',
            'message' => "{$auth['name']} has submitted a claim and message for '{$item['itemName']}'. Check claims in your dashboard.",
            'type' => 'claim',
            'itemId' => $itemId,
            'claimId' => $insertedId,
            'read' => false,
            'createdAt' => $now
        ]);

        // Dispatch email notification to item finder
        try {
            $finderDoc = $db->users->findOne([
                '$or' => [
                    ['_id' => $item['userId']],
                    ['id' => $item['userId']]
                ]
            ]);
            if ($finderDoc) {
                $fArr = (array)$finderDoc;
                $fEmail = $fArr['email'] ?? ($item['userEmail'] ?? '');
                $fName = $fArr['name'] ?? ($item['userName'] ?? 'Finder');
                if ($fEmail) {
                    Mailer::sendNewClaimNotification($fEmail, $fName, $auth['name'], $item['itemName'] ?? '', $insertedId);
                }
            }
        } catch (Exception $e) {}
    }

    echo json_encode([
        'success' => true,
        'message' => 'Your claim has been submitted successfully! The finder will review your proof.',
        'claim' => $claimDoc
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to submit claim: ' . $e->getMessage()]);
}
