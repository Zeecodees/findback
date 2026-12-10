<?php
// backend/api/items/contact.php

require_once __DIR__ . '/../../config/auth.php';

$auth = Auth::requireAuth();
$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

$itemId = isset($data['itemId']) ? trim($data['itemId']) : '';
$message = isset($data['message']) ? trim($data['message']) : '';
$contactInfo = isset($data['contactInfo']) ? trim($data['contactInfo']) : '';

if (empty($itemId) || empty($message)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Please provide the item ID and your message.'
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
    // Find item
    $filter = [];
    if (class_exists('MongoDB\\BSON\\ObjectId') && strlen($itemId) === 24) {
        try {
            $filter = ['_id' => new MongoDB\BSON\ObjectId($itemId)];
        } catch (Exception $e) {
            $filter = ['_id' => $itemId];
        }
    } else {
        $filter = ['_id' => $itemId];
    }

    $itemDoc = $db->items->findOne($filter);
    if (!$itemDoc) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Item not found.']);
        exit();
    }

    $item = (array)$itemDoc;

    // Prevent contacting self
    if ((string)($item['userId'] ?? '') === (string)$auth['userId']) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'You cannot send a contact message to yourself regarding your own listing.'
        ]);
        exit();
    }

    $recipientUserId = $item['userId'] ?? '';
    if (empty($recipientUserId)) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'Item reporter information is not available.'
        ]);
        exit();
    }

    $now = date('Y-m-d H:i:s');
    $contactDoc = [
        'itemId' => $itemId,
        'itemName' => $item['itemName'] ?? '',
        'itemType' => $item['type'] ?? '',
        'senderUserId' => $auth['userId'],
        'senderName' => $auth['name'] ?? 'User',
        'senderEmail' => $auth['email'] ?? '',
        'recipientUserId' => $recipientUserId,
        'recipientName' => $item['userName'] ?? '',
        'message' => $message,
        'contactInfo' => $contactInfo,
        'status' => 'sent',
        'createdAt' => $now,
        'updatedAt' => $now
    ];

    $res = $db->contact_requests->insertOne($contactDoc);
    $insertedId = (string)($res->insertedId ?? (method_exists($res, 'getInsertedId') ? $res->getInsertedId() : ''));
    if ($insertedId) {
        $contactDoc['_id'] = $insertedId;
        $contactDoc['id'] = $insertedId;
    }

    // Create notification for recipient
    $senderName = $auth['name'] ?? 'A student';
    $itemName = $item['itemName'] ?? 'your item';
    $itemType = $item['type'] ?? 'item';

    $notifMessage = "{$senderName} sent you a message regarding your {$itemType} report '{$itemName}': \"{$message}\"";
    if (!empty($contactInfo)) {
        $notifMessage .= " | Contact info: {$contactInfo}";
    }

    $db->notifications->insertOne([
        'userId' => $recipientUserId,
        'title' => 'New Message from Student',
        'message' => $notifMessage,
        'type' => 'contact',
        'itemId' => $itemId,
        'read' => false,
        'createdAt' => $now
    ]);

    echo json_encode([
        'success' => true,
        'message' => 'Your message has been sent to the reporter successfully!',
        'contactRequest' => $contactDoc
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Failed to send message: ' . $e->getMessage()
    ]);
}
