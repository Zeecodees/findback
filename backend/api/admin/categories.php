<?php
// backend/api/admin/categories.php

require_once __DIR__ . '/../../config/auth.php';

$admin = Auth::requireAdmin();
$db = Database::getDatabase();

if (!$db) {
    echo json_encode(['success' => true, 'categories' => []]);
    exit();
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    try {
        $cursor = $db->categories->find([], ['sort' => ['name' => 1]]);
        $categories = [];
        foreach ($cursor as $doc) {
            $arr = (array)$doc;
            $id = (string)($arr['_id'] ?? $arr['id']);
            $arr['id'] = $id;
            $arr['_id'] = $id;
            $categories[] = $arr;
        }
        echo json_encode(['success' => true, 'categories' => $categories]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
    }
    exit();
}

if ($method === 'POST') {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    $action = $data['action'] ?? 'create';

    if ($action === 'create') {
        $name = trim($data['name'] ?? '');
        $icon = trim($data['icon'] ?? 'HelpCircle');

        if (empty($name)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Category name is required.']);
            exit();
        }

        $now = date('Y-m-d H:i:s');
        $newCat = [
            'name' => $name,
            'icon' => $icon,
            'status' => 'active',
            'createdAt' => $now
        ];

        $res = $db->categories->insertOne($newCat);
        $newCat['_id'] = (string)($res->insertedId ?? $res->getInsertedId());
        $newCat['id'] = $newCat['_id'];

        echo json_encode(['success' => true, 'message' => 'Category created successfully.', 'category' => $newCat]);
        exit();
    }

    if ($action === 'update' || $action === 'toggle_status') {
        $id = $data['id'] ?? ($data['categoryId'] ?? '');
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

        $update = [];
        if (isset($data['name'])) $update['name'] = trim($data['name']);
        if (isset($data['status'])) $update['status'] = trim($data['status']);
        if (isset($data['icon'])) $update['icon'] = trim($data['icon']);

        $db->categories->updateOne($filter, ['$set' => $update]);
        echo json_encode(['success' => true, 'message' => 'Category updated successfully.']);
        exit();
    }
}
