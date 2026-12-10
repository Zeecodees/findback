<?php
// backend/api/admin/users.php

require_once __DIR__ . '/../../config/auth.php';

// Server-side Admin Authorization
$admin = Auth::requireAdmin();

$db = Database::getDatabase();
if (!$db) {
    echo json_encode(['success' => true, 'users' => []]);
    exit();
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $userId = isset($_GET['id']) ? trim($_GET['id']) : '';

    if (!empty($userId)) {
        // Detailed Single User View
        try {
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

            $userDoc = $db->users->findOne($filter);
            if (!$userDoc) {
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'User not found.']);
                exit();
            }

            $user = (array)$userDoc;
            $id = (string)($user['_id'] ?? $user['id']);

            $toArray = function($items) {
                if (is_array($items)) return $items;
                if ($items instanceof Traversable) return iterator_to_array($items);
                return [];
            };

            $uids = [$id];
            if (class_exists('MongoDB\\BSON\\ObjectId') && strlen($id) === 24) {
                try { $uids[] = new MongoDB\BSON\ObjectId($id); } catch (Exception $e) {}
            }

            // Fetch user's lost items, found items, claims, returned items, notifications
            $lostItemsCursor = $db->items->find(['userId' => ['$in' => $uids], 'type' => 'lost']);
            $lostItems = array_map(function($d) { $a = (array)$d; $a['id'] = (string)($a['_id'] ?? $a['id']); return $a; }, $toArray($lostItemsCursor));

            $foundItemsCursor = $db->items->find(['userId' => ['$in' => $uids], 'type' => 'found']);
            $foundItems = array_map(function($d) { $a = (array)$d; $a['id'] = (string)($a['_id'] ?? $a['id']); return $a; }, $toArray($foundItemsCursor));

            $claimsCursor = $db->claims->find(['claimantUserId' => ['$in' => $uids]]);
            $claims = array_map(function($d) { $a = (array)$d; $a['id'] = (string)($a['_id'] ?? $a['id']); return $a; }, $toArray($claimsCursor));

            $returnedItemsCursor = $db->items->find(['userId' => ['$in' => $uids], 'status' => 'returned']);
            $returnedItems = array_map(function($d) { $a = (array)$d; $a['id'] = (string)($a['_id'] ?? $a['id']); return $a; }, $toArray($returnedItemsCursor));

            $notifsCursor = $db->notifications->find(['userId' => ['$in' => $uids]], ['sort' => ['createdAt' => -1], 'limit' => 20]);
            $notifs = array_map(function($d) { $a = (array)$d; $a['id'] = (string)($a['_id'] ?? $a['id']); return $a; }, $toArray($notifsCursor));

            echo json_encode([
                'success' => true,
                'user' => [
                    'id' => $id,
                    '_id' => $id,
                    'name' => $user['name'] ?? '',
                    'email' => $user['email'] ?? '',
                    'role' => $user['role'] ?? 'student',
                    'campusId' => $user['campusId'] ?? '',
                    'cityId' => $user['cityId'] ?? '',
                    'status' => $user['status'] ?? 'active',
                    'createdAt' => $user['createdAt'] ?? ''
                ],
                'lostItems' => $lostItems,
                'foundItems' => $foundItems,
                'claims' => $claims,
                'returnedItems' => $returnedItems,
                'notifications' => $notifs
            ]);
            exit();
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Error fetching user: ' . $e->getMessage()]);
            exit();
        }
    }

    // List all users
    $search = isset($_GET['search']) ? trim($_GET['search']) : '';
    $role = isset($_GET['role']) ? trim($_GET['role']) : '';
    $campusId = isset($_GET['campusId']) ? trim($_GET['campusId']) : '';

    $filter = [];
    if ($role && $role !== 'all') $filter['role'] = $role;
    if ($campusId && $campusId !== 'all') $filter['campusId'] = $campusId;
    if (!empty($search)) {
        $regex = ['$regex' => preg_quote($search), '$options' => 'i'];
        $filter['$or'] = [
            ['name' => $regex],
            ['email' => $regex]
        ];
    }

    try {
        $cursor = $db->users->find($filter, ['sort' => ['createdAt' => -1]]);
        $users = [];
        foreach ($cursor as $doc) {
            $u = (array)$doc;
            $id = (string)($u['_id'] ?? $u['id']);
            $users[] = [
                'id' => $id,
                '_id' => $id,
                'name' => $u['name'] ?? '',
                'email' => $u['email'] ?? '',
                'role' => $u['role'] ?? 'student',
                'campusId' => $u['campusId'] ?? '',
                'cityId' => $u['cityId'] ?? '',
                'status' => $u['status'] ?? 'active',
                'createdAt' => $u['createdAt'] ?? ''
            ];
        }

        echo json_encode([
            'success' => true,
            'users' => $users
        ]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to list users: ' . $e->getMessage()]);
    }
    exit();
}

if ($method === 'POST') {
    // Action like enable/disable or update role
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    $action = $data['action'] ?? 'update_status';
    $userId = $data['userId'] ?? ($data['id'] ?? '');
    $status = $data['status'] ?? 'active';

    if (empty($userId)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'User ID is required.']);
        exit();
    }

    // Prevent administrators from self-deletion or self-deactivation
    $currentAdminId = (string)($admin['userId'] ?? '');
    if ((string)$userId === $currentAdminId) {
        if ($action === 'delete') {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => 'Action prohibited: Administrators cannot delete their own account.'
            ]);
            exit();
        }
        if (in_array(strtolower($status), ['disabled', 'inactive', 'suspended'])) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => 'Action prohibited: Administrators cannot deactivate or disable their own account.'
            ]);
            exit();
        }
    }

    try {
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

        if ($action === 'delete') {
            $db->users->deleteOne($filter);
            echo json_encode(['success' => true, 'message' => 'User deleted successfully.']);
            exit();
        }

        $db->users->updateOne($filter, ['$set' => ['status' => $status]]);
        echo json_encode(['success' => true, 'message' => "User status updated to {$status}."]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Action failed: ' . $e->getMessage()]);
    }
    exit();
}
