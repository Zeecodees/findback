<?php
// backend/api/items/get.php

require_once __DIR__ . '/../../config/database.php';

$id = isset($_GET['id']) ? trim($_GET['id']) : '';

if (empty($id)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Item ID is required.']);
    exit();
}

$db = Database::getDatabase();
if (!$db) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database is not available.']);
    exit();
}

try {
    $filter = [];
    if (class_exists('MongoDB\\BSON\\ObjectId') && strlen($id) === 24) {
        try {
            $filter = ['_id' => new MongoDB\BSON\ObjectId($id)];
        } catch (Exception $e) {
            $filter = ['_id' => $id];
        }
    } else {
        $filter = ['_id' => $id];
    }

    $doc = $db->items->findOne($filter);
    if (!$doc) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Item not found.']);
        exit();
    }

    $item = (array)$doc;
    $itemId = (string)($item['_id'] ?? $item['id']);
    $item['id'] = $itemId;
    $item['_id'] = $itemId;
    if (isset($item['userId'])) {
        $item['userId'] = (string)$item['userId'];
    }
    unset($item['userEmail']);
    unset($item['finderPhone']);
    unset($item['phone']);
    unset($item['contactNumber']);

    if (empty($item['campusName']) && !empty($item['campusId'])) {
        try {
            $cDoc = $db->campuses->findOne(['_id' => $item['campusId']]);
            if ($cDoc) {
                $cArr = (array)$cDoc;
                $item['campusName'] = $cArr['name'] ?? '';
            }
        } catch (Exception $e) {}
    }

    echo json_encode([
        'success' => true,
        'item' => $item
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Error fetching item: ' . $e->getMessage()]);
}
