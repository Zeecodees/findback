<?php
// backend/api/items/list.php

require_once __DIR__ . '/../../config/database.php';

$type = isset($_GET['type']) ? trim($_GET['type']) : null;
$search = isset($_GET['search']) ? trim($_GET['search']) : '';
$categoryId = isset($_GET['categoryId']) ? trim($_GET['categoryId']) : '';
$campusId = isset($_GET['campusId']) ? trim($_GET['campusId']) : '';
$status = isset($_GET['status']) ? trim($_GET['status']) : '';
$userId = isset($_GET['userId']) ? trim($_GET['userId']) : '';
$sort = isset($_GET['sort']) ? trim($_GET['sort']) : 'newest';
$limit = isset($_GET['limit']) ? max(1, min(50, (int)$_GET['limit'])) : 20;
$page = isset($_GET['page']) ? max(1, (int)$_GET['page']) : 1;

$db = Database::getDatabase();
if (!$db) {
    echo json_encode(['success' => true, 'items' => [], 'total' => 0]);
    exit();
}

$filter = [];

if ($type && $type !== 'all') {
    $filter['type'] = $type;
}

if ($categoryId && $categoryId !== 'all') {
    $filter['categoryId'] = $categoryId;
}

if ($campusId && $campusId !== 'all') {
    $filter['campusId'] = $campusId;
}

if ($status && $status !== 'all') {
    if ($status === 'active') {
        $filter['status'] = ['$in' => ['lost', 'found', 'active']];
    } elseif ($status === 'closed' || $status === 'archived') {
        $filter['status'] = ['$in' => ['closed', 'archived']];
    } else {
        $filter['status'] = $status;
    }
}

if ($userId) {
    $uids = [$userId];
    if (class_exists('MongoDB\\BSON\\ObjectId') && strlen($userId) === 24) {
        try {
            $uids[] = new MongoDB\BSON\ObjectId($userId);
        } catch (Exception $e) {}
    }
    $filter['userId'] = ['$in' => $uids];
}

if (!empty($search)) {
    $regex = ['$regex' => preg_quote($search), '$options' => 'i'];
    $searchCond = [
        '$or' => [
            ['itemName' => $regex],
            ['location' => $regex],
            ['description' => $regex],
            ['additionalDetails' => $regex]
        ]
    ];
    if (empty($filter)) {
        $filter = $searchCond;
    } else {
        $filter = ['$and' => [$filter, $searchCond]];
    }
}

$sortOrder = ($sort === 'oldest') ? 1 : -1;
$options = [
    'sort' => ['createdAt' => $sortOrder],
    'limit' => $limit,
    'skip' => ($page - 1) * $limit
];

try {
    // Campus map for safe fallback
    $campusMap = CampusCache::getCampusMap();

    $cursor = $db->items->find($filter, $options);
    $items = [];
    foreach ($cursor as $doc) {
        $arr = (array)$doc;
        $id = (string)($arr['_id'] ?? $arr['id']);
        $arr['id'] = $id;
        $arr['_id'] = $id;
        if (isset($arr['userId'])) {
            $arr['userId'] = (string)$arr['userId'];
        }
        if (empty($arr['campusName']) && !empty($arr['campusId']) && isset($campusMap[$arr['campusId']])) {
            $arr['campusName'] = $campusMap[$arr['campusId']];
        }
        unset($arr['userEmail']);
        unset($arr['finderPhone']);
        unset($arr['phone']);
        unset($arr['contactNumber']);
        $items[] = $arr;
    }

    $total = $db->items->countDocuments($filter);

    echo json_encode([
        'success' => true,
        'items' => $items,
        'total' => $total,
        'page' => $page,
        'limit' => $limit
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to list items: ' . $e->getMessage()]);
}
