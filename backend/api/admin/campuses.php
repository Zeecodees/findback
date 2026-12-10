<?php
// backend/api/admin/campuses.php

require_once __DIR__ . '/../../config/auth.php';

$admin = Auth::requireAdmin();
$db = Database::getDatabase();

if (!$db) {
    echo json_encode(['success' => true, 'campuses' => []]);
    exit();
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    try {
        $cursor = $db->campuses->find([], ['sort' => ['name' => 1]]);
        $campuses = [];
        foreach ($cursor as $doc) {
            $arr = (array)$doc;
            $id = (string)($arr['_id'] ?? $arr['id']);
            $arr['id'] = $id;
            $arr['_id'] = $id;
            $campuses[] = $arr;
        }
        echo json_encode(['success' => true, 'campuses' => $campuses]);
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
        $shortCode = trim($data['shortCode'] ?? '');
        $address = trim($data['address'] ?? '');

        if (empty($name)) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Campus name is required.']);
            exit();
        }

        $now = date('Y-m-d H:i:s');
        $newCampus = [
            'name' => $name,
            'shortCode' => $shortCode ?: strtoupper(substr(preg_replace('/[^a-zA-Z]/', '', $name), 0, 4)),
            'address' => $address,
            'status' => 'active',
            'createdAt' => $now
        ];

        $res = $db->campuses->insertOne($newCampus);
        $newCampus['_id'] = (string)($res->insertedId ?? $res->getInsertedId());
        $newCampus['id'] = $newCampus['_id'];

        echo json_encode(['success' => true, 'message' => 'Campus created successfully.', 'campus' => $newCampus]);
        exit();
    }

    if ($action === 'update' || $action === 'toggle_status') {
        $id = $data['id'] ?? ($data['campusId'] ?? '');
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
        if (isset($data['shortCode'])) $update['shortCode'] = trim($data['shortCode']);
        if (isset($data['address'])) $update['address'] = trim($data['address']);
        if (isset($data['status'])) $update['status'] = trim($data['status']);

        $db->campuses->updateOne($filter, ['$set' => $update]);
        echo json_encode(['success' => true, 'message' => 'Campus updated successfully.']);
        exit();
    }
}
