<?php
// backend/api/claims/list.php

require_once __DIR__ . '/../../config/auth.php';

$auth = Auth::requireAuth();
$type = isset($_GET['type']) ? trim($_GET['type']) : 'all'; // 'my_claims', 'received', 'all' (admin)

$db = Database::getDatabase();
if (!$db) {
    echo json_encode(['success' => true, 'claims' => []]);
    exit();
}

$campusId = isset($_GET['campusId']) ? trim($_GET['campusId']) : '';

if ($auth['role'] !== 'admin') {
    if ($type === 'my_claims') {
        $filter['claimantUserId'] = $auth['userId'];
    } elseif ($type === 'received') {
        $filter['itemOwnerUserId'] = $auth['userId'];
    } else {
        $filter['$or'] = [
            ['claimantUserId' => $auth['userId']],
            ['itemOwnerUserId' => $auth['userId']]
        ];
    }
    // Exclude archived and deleted item claims from active views
    $filter['status'] = ['$nin' => ['archived', 'item_deleted']];
    $filter['itemDeleted'] = ['$ne' => true];
} else {
    // Admin can see all claims or filter by status
    if (isset($_GET['status']) && $_GET['status'] !== 'all') {
        $filter['status'] = trim($_GET['status']);
    } else {
        $filter['status'] = ['$nin' => ['archived', 'item_deleted']];
        $filter['itemDeleted'] = ['$ne' => true];
    }
}

if ($campusId && $campusId !== 'all') {
    $campusItems = $db->items->find(['campusId' => $campusId], ['projection' => ['_id' => 1, 'id' => 1]]);
    $itemIds = [];
    foreach ($campusItems as $ci) {
        $ciArr = (array)$ci;
        $idStr = (string)($ciArr['_id'] ?? $ciArr['id']);
        $itemIds[] = $idStr;
    }
    $campusCondition = [
        '$or' => [
            ['campusId' => $campusId],
            ['itemId' => ['$in' => $itemIds]]
        ]
    ];
    if (empty($filter)) {
        $filter = $campusCondition;
    } else {
        $filter = ['$and' => [$filter, $campusCondition]];
    }
}

try {
    $cursor = $db->claims->find($filter, ['sort' => ['createdAt' => -1]]);
    $rawClaims = [];
    $itemIdsToFetch = [];
    foreach ($cursor as $doc) {
        $arr = (array)$doc;
        $id = (string)($arr['_id'] ?? $arr['id']);
        $arr['id'] = $id;
        $arr['_id'] = $id;
        if (isset($arr['itemId'])) {
            $arr['itemId'] = (string)$arr['itemId'];
        }
        if (!empty($arr['itemId'])) {
            $itemIdsToFetch[] = $arr['itemId'];
        }
        $rawClaims[] = $arr;
    }

    $itemMap = [];
    if (!empty($itemIdsToFetch)) {
        $objectIds = [];
        $stringIds = [];
        foreach ($itemIdsToFetch as $itId) {
            $itIdStr = (string)$itId;
            $stringIds[] = $itIdStr;
            if (class_exists('MongoDB\\BSON\\ObjectId') && strlen($itIdStr) === 24) {
                try {
                    $objectIds[] = new MongoDB\BSON\ObjectId($itIdStr);
                } catch (Exception $e) {}
            }
        }
        $idConditions = [];
        if (!empty($objectIds)) {
            $idConditions[] = ['_id' => ['$in' => $objectIds]];
        }
        if (!empty($stringIds)) {
            $idConditions[] = ['_id' => ['$in' => $stringIds]];
            $idConditions[] = ['id' => ['$in' => $stringIds]];
        }
        $itemDocs = $db->items->find(['$or' => $idConditions]);
        foreach ($itemDocs as $iDoc) {
            $iArr = (array)$iDoc;
            $id1 = (string)($iArr['_id'] ?? '');
            $id2 = (string)($iArr['id'] ?? '');
            if ($id1) $itemMap[$id1] = $iArr;
            if ($id2) $itemMap[$id2] = $iArr;
        }
    }

    $claims = [];
    foreach ($rawClaims as $arr) {
        $isArchivedOrDeleted = in_array(strtolower($arr['status'] ?? ''), ['archived', 'item_deleted']) || !empty($arr['itemDeleted']);
        $isAdminViewingArchive = ($auth['role'] === 'admin' && isset($_GET['status']) && $_GET['status'] === 'archived');
        if ($isArchivedOrDeleted && !$isAdminViewingArchive) {
            continue;
        }

        // If referenced item does not exist in DB, exclude from active claim view
        if (!empty($arr['itemId']) && empty($itemMap[$arr['itemId']]) && !$isAdminViewingArchive) {
            continue;
        }

        $isFinder = ($auth['role'] === 'admin' || (string)($arr['itemOwnerUserId'] ?? '') === (string)$auth['userId']);
        $isClaimant = ($auth['role'] === 'admin' || (string)($arr['claimantUserId'] ?? '') === (string)$auth['userId']);

        // Only finder (or admin) can see the claimant's phone number
        if (!$isFinder) {
            unset($arr['claimantPhone']);
        }

        // Only authorized claimant after claim approval (or admin) can see finder's contact number
        $isApproved = in_array(strtolower($arr['status'] ?? ''), ['accepted', 'approved']);
        if ($isClaimant && ($isApproved || $auth['role'] === 'admin') && !empty($arr['itemId']) && isset($itemMap[$arr['itemId']])) {
            $matchedItem = $itemMap[$arr['itemId']];
            if (!empty($matchedItem['finderPhone'])) {
                $arr['finderPhone'] = $matchedItem['finderPhone'];
            }
        }

        $claims[] = $arr;
    }

    echo json_encode([
        'success' => true,
        'claims' => $claims
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to list claims: ' . $e->getMessage()]);
}
