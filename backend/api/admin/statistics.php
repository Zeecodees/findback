<?php
// backend/api/admin/statistics.php

require_once __DIR__ . '/../../config/auth.php';

$db = Database::getDatabase();
$campusId = isset($_GET['campusId']) ? trim($_GET['campusId']) : null;

$itemFilter = [];
if ($campusId && $campusId !== 'all') {
    $itemFilter['campusId'] = $campusId;
}

if (!$db) {
    echo json_encode([
        'success' => true,
        'statistics' => [
            'totalReported' => 0,
            'totalItems' => 0,
            'foundItems' => 0,
            'lostItems' => 0,
            'returnedItems' => 0,
            'reunitedRate' => 0,
            'pendingClaims' => 0,
            'totalUsers' => 0,
            'byCategory' => [],
            'byCampus' => []
        ]
    ]);
    exit();
}

try {
    $totalReported = $db->items->countDocuments($itemFilter);
    $foundItems = $db->items->countDocuments(array_merge($itemFilter, ['type' => 'found']));
    $lostItems = $db->items->countDocuments(array_merge($itemFilter, ['type' => 'lost']));
    $returnedItems = $db->items->countDocuments(array_merge($itemFilter, ['status' => 'returned']));

    if ($campusId && $campusId !== 'all') {
        $campusItems = $db->items->find(['campusId' => $campusId], ['projection' => ['_id' => 1, 'id' => 1]]);
        $itemIds = [];
        foreach ($campusItems as $ci) {
            $ciArr = (array)$ci;
            $idStr = (string)($ciArr['_id'] ?? $ciArr['id']);
            $itemIds[] = $idStr;
        }
        $pendingClaims = $db->claims->countDocuments([
            'status' => 'pending',
            '$or' => [
                ['campusId' => $campusId],
                ['itemId' => ['$in' => $itemIds]]
            ]
        ]);
        $totalUsers = $db->users->countDocuments(['campusId' => $campusId]);
    } else {
        $pendingClaims = $db->claims->countDocuments(['status' => 'pending']);
        $totalUsers = $db->users->countDocuments([]);
    }

    $reunitedRate = $totalReported > 0 ? round(($returnedItems / $totalReported) * 100) : 0;

    // Aggregations / counts per campus
    $campusesCursor = $db->campuses->find([]);
    $campusStats = [];
    foreach ($campusesCursor as $c) {
        $cArr = (array)$c;
        $cId = (string)($cArr['_id'] ?? $cArr['id']);
        $cTotal = $db->items->countDocuments(['campusId' => $cId]);
        $cReturned = $db->items->countDocuments(['campusId' => $cId, 'status' => 'returned']);
        $campusStats[] = [
            'campusId' => $cId,
            'name' => $cArr['name'] ?? '',
            'shortCode' => $cArr['shortCode'] ?? '',
            'totalReported' => $cTotal,
            'returnedItems' => $cReturned,
            'reunitedRate' => $cTotal > 0 ? round(($cReturned / $cTotal) * 100) : 0
        ];
    }

    echo json_encode([
        'success' => true,
        'statistics' => [
            'totalReported' => $totalReported,
            'totalItems' => $totalReported,
            'foundItems' => $foundItems,
            'lostItems' => $lostItems,
            'returnedItems' => $returnedItems,
            'reunitedRate' => $reunitedRate,
            'pendingClaims' => $pendingClaims,
            'totalUsers' => $totalUsers,
            'byCampus' => $campusStats
        ]
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to calculate statistics: ' . $e->getMessage()]);
}
