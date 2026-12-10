<?php
// backend/api/notifications/list.php

require_once __DIR__ . '/../../config/auth.php';

$auth = Auth::requireAuth();
$db = Database::getDatabase();

if (!$db) {
    echo json_encode(['success' => true, 'notifications' => [], 'unreadCount' => 0]);
    exit();
}

try {
    $cursor = $db->notifications->find(
        ['userId' => $auth['userId']],
        ['sort' => ['createdAt' => -1], 'limit' => 30]
    );

    $notifications = [];
    $unreadCount = 0;

    foreach ($cursor as $doc) {
        $arr = (array)$doc;
        // If notification is linked to an item, ensure the item still exists in database
        if (!empty($arr['itemId'])) {
            $checkItem = (string)$arr['itemId'];
            $iFind = [['_id' => $checkItem], ['id' => $checkItem]];
            if (class_exists('MongoDB\\BSON\\ObjectId') && strlen($checkItem) === 24) {
                try { array_unshift($iFind, ['_id' => new MongoDB\BSON\ObjectId($checkItem)]); } catch (Exception $e) {}
            }
            $itemExists = $db->items->findOne(['$or' => $iFind]);
            if (!$itemExists) {
                // Item was deleted; purge stale notification
                try {
                    $db->notifications->deleteOne(['_id' => $arr['_id']]);
                } catch (Exception $e) {}
                continue;
            }
        }

        $id = (string)($arr['_id'] ?? $arr['id']);
        $arr['id'] = $id;
        $arr['_id'] = $id;
        if (empty($arr['read'])) {
            $unreadCount++;
        }
        $notifications[] = $arr;
    }

    echo json_encode([
        'success' => true,
        'notifications' => $notifications,
        'unreadCount' => $unreadCount
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to load notifications: ' . $e->getMessage()]);
}
