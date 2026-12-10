<?php
// backend/api/admin/dashboard.php

require_once __DIR__ . '/../../config/auth.php';

// Strict Admin Authorization in PHP
$admin = Auth::requireAdmin();

$db = Database::getDatabase();
if (!$db) {
    echo json_encode([
        'success' => true,
        'stats' => [
            'totalUsers' => 0,
            'totalItems' => 0,
            'lostItems' => 0,
            'foundItems' => 0,
            'returnedItems' => 0,
            'pendingClaims' => 0,
            'flaggedReports' => 0
        ]
    ]);
    exit();
}

try {
    $campusId = isset($_GET['campusId']) ? trim($_GET['campusId']) : null;
    $itemFilter = [];
    if ($campusId && $campusId !== 'all') {
        $itemFilter['campusId'] = $campusId;
    }

    $userFilter = ['role' => 'student'];
    if ($campusId && $campusId !== 'all') {
        $userFilter['campusId'] = $campusId;
    }
    $totalUsers = $db->users->countDocuments($userFilter);
    $totalItems = $db->items->countDocuments($itemFilter);
    $lostItems = $db->items->countDocuments(array_merge($itemFilter, ['type' => 'lost', 'status' => 'lost']));
    $foundItems = $db->items->countDocuments(array_merge($itemFilter, ['type' => 'found', 'status' => 'found']));
    $returnedItems = $db->items->countDocuments(array_merge($itemFilter, ['status' => 'returned']));

    // Claims filtering (exclude archived and deleted-item claims)
    $activeClaimCondition = [
        'status' => ['$nin' => ['archived', 'item_deleted']],
        'itemDeleted' => ['$ne' => true]
    ];

    if ($campusId && $campusId !== 'all') {
        $campusItems = $db->items->find(['campusId' => $campusId], ['projection' => ['_id' => 1, 'id' => 1]]);
        $itemIds = [];
        foreach ($campusItems as $ci) {
            $ciArr = (array)$ci;
            $idStr = (string)($ciArr['_id'] ?? $ciArr['id']);
            $itemIds[] = $idStr;
        }
        $claimFilter = [
            '$and' => [
                $activeClaimCondition,
                [
                    '$or' => [
                        ['campusId' => $campusId],
                        ['itemId' => ['$in' => $itemIds]]
                    ]
                ]
            ]
        ];
    } else {
        $claimFilter = $activeClaimCondition;
    }

    $pendingClaims = $db->claims->countDocuments(array_merge($claimFilter, ['status' => 'pending']));
    $flaggedReports = $db->flagged_reports->countDocuments(['status' => 'pending']);

    // Campus name mapping
    $campusMap = CampusCache::getCampusMap();

    // Recent items
    $recentItemsCursor = $db->items->find($itemFilter, ['sort' => ['createdAt' => -1], 'limit' => 5]);
    $recentItems = [];
    foreach ($recentItemsCursor as $doc) {
        $arr = (array)$doc;
        $id = (string)($arr['_id'] ?? $arr['id']);
        $arr['id'] = $id;
        if (empty($arr['campusName']) && !empty($arr['campusId']) && isset($campusMap[$arr['campusId']])) {
            $arr['campusName'] = $campusMap[$arr['campusId']];
        }
        $recentItems[] = $arr;
    }

    // Recent claims (active items only)
    $recentClaimsCursor = $db->claims->find($claimFilter, ['sort' => ['createdAt' => -1], 'limit' => 15]);
    $recentClaims = [];
    foreach ($recentClaimsCursor as $doc) {
        $arr = (array)$doc;
        if (in_array(strtolower($arr['status'] ?? ''), ['archived', 'item_deleted']) || !empty($arr['itemDeleted'])) {
            continue;
        }
        // Exclude claims if the underlying item has been deleted
        $claimItemId = (string)($arr['itemId'] ?? '');
        if (!empty($claimItemId)) {
            $itemFind = [['_id' => $claimItemId], ['id' => $claimItemId]];
            if (class_exists('MongoDB\\BSON\\ObjectId') && strlen($claimItemId) === 24) {
                try { array_unshift($itemFind, ['_id' => new MongoDB\BSON\ObjectId($claimItemId)]); } catch (Exception $e) {}
            }
            $existingItem = $db->items->findOne(['$or' => $itemFind]);
            if (!$existingItem) {
                continue;
            }
        }
        $id = (string)($arr['_id'] ?? $arr['id']);
        $arr['id'] = $id;
        $recentClaims[] = $arr;
        if (count($recentClaims) >= 5) {
            break;
        }
    }

    echo json_encode([
        'success' => true,
        'stats' => [
            'totalUsers' => $totalUsers,
            'totalItems' => $totalItems,
            'lostItems' => $lostItems,
            'foundItems' => $foundItems,
            'returnedItems' => $returnedItems,
            'pendingClaims' => $pendingClaims,
            'flaggedReports' => $flaggedReports,
            'reunitedRate' => $totalItems > 0 ? round(($returnedItems / $totalItems) * 100) : 0
        ],
        'recentItems' => $recentItems,
        'recentClaims' => $recentClaims
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Admin dashboard error: ' . $e->getMessage()]);
}
