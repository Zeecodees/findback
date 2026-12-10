<?php
// backend/api/admin/claims.php

require_once __DIR__ . '/../../config/auth.php';

// Strict Admin Authorization
$admin = Auth::requireAdmin();

$db = Database::getDatabase();
if (!$db) {
    echo json_encode(['success' => true, 'claims' => []]);
    exit();
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $status = isset($_GET['status']) ? trim($_GET['status']) : '';
    $campusId = isset($_GET['campusId']) ? trim($_GET['campusId']) : '';
    $filter = [];
    if ($status && $status !== 'all') {
        $filter['status'] = $status;
    } else {
        $filter['status'] = ['$nin' => ['archived', 'item_deleted']];
        $filter['itemDeleted'] = ['$ne' => true];
    }
    if ($campusId && $campusId !== 'all') {
        $campusItems = $db->items->find(['campusId' => $campusId], ['projection' => ['_id' => 1, 'id' => 1]]);
        $itemIds = [];
        foreach ($campusItems as $ci) {
            $ciArr = (array)$ci;
            $idStr = (string)($ciArr['_id'] ?? $ciArr['id']);
            $itemIds[] = $idStr;
        }
        $campusCond = [
            '$or' => [
                ['campusId' => $campusId],
                ['itemId' => ['$in' => $itemIds]]
            ]
        ];
        $filter = ['$and' => [$filter, $campusCond]];
    }

    try {
        $cursor = $db->claims->find($filter, ['sort' => ['createdAt' => -1]]);
        $claims = [];
        foreach ($cursor as $doc) {
            $arr = (array)$doc;
            if ($status !== 'archived') {
                if (in_array(strtolower($arr['status'] ?? ''), ['archived', 'item_deleted']) || !empty($arr['itemDeleted'])) {
                    continue;
                }
            }
            $id = (string)($arr['_id'] ?? $arr['id']);
            $arr['id'] = $id;
            $arr['_id'] = $id;
            $claims[] = $arr;
        }
        echo json_encode(['success' => true, 'claims' => $claims]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
    }
    exit();
}

if ($method === 'POST') {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);

    $claimId = $data['claimId'] ?? ($data['id'] ?? '');
    $status = $data['status'] ?? '';
    $responseNote = $data['responseNote'] ?? '';

    if (empty($claimId) || !in_array($status, ['accepted', 'rejected', 'pending'])) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Invalid claimId or status.']);
        exit();
    }

    try {
        $filter = [];
        if (class_exists('MongoDB\\BSON\\ObjectId') && strlen($claimId) === 24) {
            try {
                $filter = ['_id' => new MongoDB\BSON\ObjectId($claimId)];
            } catch (Exception $e) {
                $filter = ['_id' => $claimId];
            }
        } else {
            $filter = ['_id' => $claimId];
        }

        $claim = $db->claims->findOne($filter);
        if (!$claim) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Claim not found.']);
            exit();
        }

        $claimArr = (array)$claim;
        $now = date('Y-m-d H:i:s');

        $db->claims->updateOne($filter, [
            '$set' => [
                'status' => $status,
                'responseNote' => $responseNote,
                'updatedAt' => $now
            ]
        ]);

        if ($status === 'accepted' && !empty($claimArr['itemId'])) {
            $itemFilter = [];
            if (class_exists('MongoDB\\BSON\\ObjectId') && strlen($claimArr['itemId']) === 24) {
                try {
                    $itemFilter = ['_id' => new MongoDB\BSON\ObjectId($claimArr['itemId'])];
                } catch (Exception $e) {
                    $itemFilter = ['_id' => $claimArr['itemId']];
                }
            } else {
                $itemFilter = ['_id' => $claimArr['itemId']];
            }

            $db->items->updateOne($itemFilter, [
                '$set' => [
                    'status' => 'returned',
                    'updatedAt' => $now
                ]
            ]);
        }

        echo json_encode(['success' => true, 'message' => "Claim status updated to {$status}."]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
    }
    exit();
}
