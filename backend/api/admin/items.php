<?php
// backend/api/admin/items.php

require_once __DIR__ . '/../../config/auth.php';

// Strict Admin Authorization
$admin = Auth::requireAdmin();

$db = Database::getDatabase();
if (!$db) {
    echo json_encode(['success' => true, 'items' => []]);
    exit();
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $search = isset($_GET['search']) ? trim($_GET['search']) : '';
    $type = isset($_GET['type']) ? trim($_GET['type']) : '';
    $status = isset($_GET['status']) ? trim($_GET['status']) : '';
    $campusId = isset($_GET['campusId']) ? trim($_GET['campusId']) : '';
    $categoryId = isset($_GET['categoryId']) ? trim($_GET['categoryId']) : '';

    $filter = [];
    if ($type && $type !== 'all') $filter['type'] = $type;
    if ($status && $status !== 'all') $filter['status'] = $status;
    if ($campusId && $campusId !== 'all') $filter['campusId'] = $campusId;
    if ($categoryId && $categoryId !== 'all') $filter['categoryId'] = $categoryId;

    if (!empty($search)) {
        $regex = ['$regex' => preg_quote($search), '$options' => 'i'];
        $filter['$or'] = [
            ['itemName' => $regex],
            ['location' => $regex],
            ['userName' => $regex],
            ['userEmail' => $regex]
        ];
    }

    try {
        $cursor = $db->items->find($filter, ['sort' => ['createdAt' => -1]]);
        $items = [];
        foreach ($cursor as $doc) {
            $arr = (array)$doc;
            $id = (string)($arr['_id'] ?? $arr['id']);
            $arr['id'] = $id;
            $arr['_id'] = $id;
            $items[] = $arr;
        }

        echo json_encode(['success' => true, 'items' => $items]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to list items: ' . $e->getMessage()]);
    }
    exit();
}

if ($method === 'POST') {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    $action = $data['action'] ?? 'update_status';
    $itemId = $data['itemId'] ?? ($data['id'] ?? '');

    if (empty($itemId)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Item ID is required.']);
        exit();
    }

    try {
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

        if ($action === 'delete') {
            $db->items->deleteOne($filter);
            echo json_encode(['success' => true, 'message' => 'Item deleted successfully.']);
            exit();
        }

        $update = [];
        if (isset($data['status'])) $update['status'] = $data['status'];
        if (isset($data['itemName'])) $update['itemName'] = $data['itemName'];
        if (isset($data['description'])) $update['description'] = $data['description'];
        if (isset($data['location'])) $update['location'] = $data['location'];
        if (isset($data['campusId'])) $update['campusId'] = $data['campusId'];
        if (isset($data['categoryId'])) $update['categoryId'] = $data['categoryId'];
        $update['updatedAt'] = date('Y-m-d H:i:s');

        $db->items->updateOne($filter, ['$set' => $update]);
        echo json_encode(['success' => true, 'message' => 'Item updated successfully.']);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Action failed: ' . $e->getMessage()]);
    }
    exit();
}
