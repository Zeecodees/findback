<?php
// backend/api/claims/update.php

require_once __DIR__ . '/../../config/auth.php';
require_once __DIR__ . '/../../config/mail.php';

$auth = Auth::requireAuth();
$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

$claimId = isset($data['claimId']) ? trim($data['claimId']) : (isset($data['id']) ? trim($data['id']) : '');
$status = isset($data['status']) ? strtolower(trim($data['status'])) : ''; // 'accepted' or 'rejected'
if ($status === 'approved') {
    $status = 'accepted';
}
$responseNote = isset($data['responseNote']) ? trim($data['responseNote']) : '';

if (empty($claimId) || !in_array($status, ['accepted', 'rejected'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Valid claimId and status (accepted/rejected) are required.']);
    exit();
}

$db = Database::getDatabase();
if (!$db) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database is not available.']);
    exit();
}

try {
    $claimOr = [
        ['_id' => $claimId],
        ['id' => $claimId]
    ];
    if (class_exists('MongoDB\\BSON\\ObjectId') && strlen($claimId) === 24) {
        try {
            array_unshift($claimOr, ['_id' => new MongoDB\BSON\ObjectId($claimId)]);
        } catch (Exception $e) {}
    }

    $claimDoc = $db->claims->findOne(['$or' => $claimOr]);
    if (!$claimDoc) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Claim not found.']);
        exit();
    }

    $claim = (array)$claimDoc;
    $claimDbId = $claim['_id'];

    // Authorization: Item owner OR Admin can accept/reject claim
    if ($auth['role'] !== 'admin' && (string)($claim['itemOwnerUserId'] ?? '') !== (string)$auth['userId']) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Forbidden: You do not have permission to respond to this claim.']);
        exit();
    }

    $now = date('Y-m-d H:i:s');
    $db->claims->updateOne(['_id' => $claimDbId], [
        '$set' => [
            'status' => $status,
            'responseNote' => $responseNote,
            'updatedAt' => $now
        ]
    ]);

    // If claim is accepted, mark the item as 'returned'
    if ($status === 'accepted' && !empty($claim['itemId'])) {
        $itId = $claim['itemId'];
        $itemOr = [
            ['_id' => $itId],
            ['id' => $itId]
        ];
        if (class_exists('MongoDB\\BSON\\ObjectId') && strlen($itId) === 24) {
            try {
                array_unshift($itemOr, ['_id' => new MongoDB\BSON\ObjectId($itId)]);
            } catch (Exception $e) {}
        }

        $db->items->updateOne(['$or' => $itemOr], [
            '$set' => [
                'status' => 'returned',
                'updatedAt' => $now
            ]
        ]);
    }

    // Send notification to claimant
    $notifTitle = ($status === 'accepted') ? 'Claim Accepted! 🎉' : 'Claim Update';
    $notifMsg = ($status === 'accepted') 
        ? "Your claim for '{$claim['itemName']}' was accepted! Please coordinate pickup."
        : "Your claim for '{$claim['itemName']}' was not accepted. Reason: " . ($responseNote ?: 'Proof was insufficient.');

    $db->notifications->insertOne([
        'userId' => $claim['claimantUserId'],
        'title' => $notifTitle,
        'message' => $notifMsg,
        'type' => ($status === 'accepted') ? 'claim_accepted' : 'claim_rejected',
        'itemId' => $claim['itemId'] ?? '',
        'claimId' => $claimId,
        'read' => false,
        'createdAt' => $now
    ]);

    // Dispatch email notification to claimant upon approval
    if ($status === 'accepted') {
        try {
            $claimantDoc = $db->users->findOne([
                '$or' => [
                    ['_id' => $claim['claimantUserId']],
                    ['id' => $claim['claimantUserId']]
                ]
            ]);
            $cEmail = $claim['claimantEmail'] ?? ($claimantDoc ? ((array)$claimantDoc)['email'] ?? '' : '');
            $cName = $claim['claimantName'] ?? ($claimantDoc ? ((array)$claimantDoc)['name'] ?? 'Student' : 'Student');
            $fName = $auth['name'] ?? 'Item Finder';
            $fPhone = $item['finderPhone'] ?? '';
            if ($cEmail) {
                Mailer::sendClaimApprovalNotification($cEmail, $cName, $fName, $fPhone, $claim['itemName'] ?? '', $responseNote);
            }
        } catch (Exception $e) {}
    }

    echo json_encode([
        'success' => true,
        'message' => "Claim successfully marked as {$status}."
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to update claim: ' . $e->getMessage()]);
}
