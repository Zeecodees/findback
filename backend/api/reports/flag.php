<?php
// backend/api/reports/flag.php

require_once __DIR__ . '/../../config/auth.php';

$auth = Auth::requireAuth();
$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

$itemId = isset($data['itemId']) ? trim($data['itemId']) : '';
$reason = isset($data['reason']) ? trim($data['reason']) : '';
$details = isset($data['details']) ? trim($data['details']) : '';

if (empty($itemId) || empty($reason)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Item ID and reason are required.']);
    exit();
}

$db = Database::getDatabase();
if (!$db) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database is not available.']);
    exit();
}

try {
    // 1. Resilient item lookup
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
        echo json_encode(['success' => false, 'message' => 'The item you are reporting was not found.']);
        exit();
    }

    $item = (array)$itemDoc;
    $canonicalItemId = (string)($item['_id'] ?? $item['id'] ?? $itemId);

    // 2. Prevent user from reporting their own listing
    if ((string)($item['userId'] ?? '') === (string)$auth['userId']) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'You cannot report your own listing.']);
        exit();
    }

    // 3. Prevent duplicate pending report from the same user for this item
    $existing = $db->flagged_reports->findOne([
        '$or' => [
            ['itemId' => $canonicalItemId],
            ['itemId' => $itemId]
        ],
        'reportedByUserId' => $auth['userId'],
        'status' => 'pending'
    ]);

    if ($existing) {
        http_response_code(409);
        echo json_encode([
            'success' => false,
            'message' => 'You have already submitted a pending report for this item. Campus moderators are reviewing it.'
        ]);
        exit();
    }

    $now = date('Y-m-d H:i:s');
    $flagDoc = [
        'itemId' => $canonicalItemId,
        'itemName' => $item['itemName'] ?? '',
        'itemOwnerUserId' => $item['userId'] ?? '',
        'campusId' => $item['campusId'] ?? '',
        'reportedByUserId' => $auth['userId'],
        'reportedByName' => $auth['name'],
        'reportedByEmail' => $auth['email'],
        'reason' => $reason,
        'details' => $details,
        'status' => 'pending', // 'pending', 'reviewed', 'dismissed', 'actioned'
        'createdAt' => $now,
        'updatedAt' => $now
    ];

    $res = $db->flagged_reports->insertOne($flagDoc);
    $insertedId = (string)($res->insertedId ?? $res->getInsertedId());

    echo json_encode([
        'success' => true,
        'message' => 'Report submitted successfully. Campus moderators have been alerted.',
        'flagId' => $insertedId
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to flag report: ' . $e->getMessage()]);
}
