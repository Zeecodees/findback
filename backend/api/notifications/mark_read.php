<?php
// backend/api/notifications/mark_read.php

require_once __DIR__ . '/../../config/auth.php';

$auth = Auth::requireAuth();
$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

$id = isset($data['id']) ? trim($data['id']) : (isset($data['_id']) ? trim($data['_id']) : '');
$all = isset($data['all']) ? (bool)$data['all'] : false;

$db = Database::getDatabase();
if (!$db) {
    echo json_encode(['success' => true]);
    exit();
}

try {
    if ($all) {
        $db->notifications->updateMany(
            ['userId' => $auth['userId']],
            ['$set' => ['read' => true]]
        );
    } else if ($id) {
        $filter = [];
        if (class_exists('MongoDB\\BSON\\ObjectId') && strlen($id) === 24) {
            try {
                $filter = ['_id' => new MongoDB\BSON\ObjectId($id), 'userId' => $auth['userId']];
            } catch (Exception $e) {
                $filter = ['_id' => $id, 'userId' => $auth['userId']];
            }
        } else {
            $filter = ['_id' => $id, 'userId' => $auth['userId']];
        }
        $db->notifications->updateOne($filter, ['$set' => ['read' => true]]);
    }

    echo json_encode(['success' => true, 'message' => 'Notifications updated.']);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
}
