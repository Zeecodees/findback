<?php
// backend/api/auth/me.php

require_once __DIR__ . '/../../config/auth.php';

$auth = Auth::requireAuth();
$db = Database::getDatabase();

if (!$db) {
    echo json_encode(['success' => true, 'user' => $auth]);
    exit();
}

$userId = $auth['userId'];
$filter = [];
if (class_exists('MongoDB\\BSON\\ObjectId') && strlen($userId) === 24) {
    try {
        $filter = ['_id' => new MongoDB\BSON\ObjectId($userId)];
    } catch (Exception $e) {
        $filter = ['_id' => $userId];
    }
} else {
    $filter = ['_id' => $userId];
}

$requestMethod = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($requestMethod === 'POST') {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    $updateFields = [];

    if (isset($data['name']) && !empty(trim($data['name']))) {
        $updateFields['name'] = trim($data['name']);
    }
    if (isset($data['phone'])) {
        $updateFields['phone'] = trim($data['phone']);
    }
    if (isset($data['campusId']) && !empty(trim($data['campusId']))) {
        $updateFields['campusId'] = trim($data['campusId']);
        $updateFields['campusName'] = CampusCache::getCampusName($updateFields['campusId']);
    }

    if (!empty($updateFields)) {
        $updateFields['updatedAt'] = date('Y-m-d H:i:s');
        $db->users->updateOne($filter, ['$set' => $updateFields]);
    }
}

try {
    $userDoc = $db->users->findOne($filter);
    if ($userDoc) {
        $user = (array)$userDoc;
        $id = (string)($user['_id'] ?? $user['id']);

        $campusName = $user['campusName'] ?? '';
        if (!empty($user['campusId']) && empty($campusName)) {
            $campusName = CampusCache::getCampusName($user['campusId']);
        }

        echo json_encode([
            'success' => true,
            'user' => [
                'id' => $id,
                '_id' => $id,
                'name' => $user['name'] ?? '',
                'email' => $user['email'] ?? '',
                'phone' => $user['phone'] ?? '',
                'role' => $user['role'] ?? 'student',
                'campusId' => $user['campusId'] ?? '',
                'campusName' => $campusName,
                'status' => $user['status'] ?? 'active',
                'createdAt' => $user['createdAt'] ?? ''
            ]
        ]);
        exit();
    }
} catch (Exception $e) {
    // Fallback to token payload
}

echo json_encode(['success' => true, 'user' => $auth]);
