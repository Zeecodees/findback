<?php
// backend/api/admin/flags.php

require_once __DIR__ . '/../../config/auth.php';

$admin = Auth::requireAdmin();
$db = Database::getDatabase();

if (!$db) {
    echo json_encode(['success' => true, 'flags' => []]);
    exit();
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $status = isset($_GET['status']) ? trim($_GET['status']) : '';
    $filter = [];
    if ($status && $status !== 'all') {
        $filter['status'] = $status;
    }

    try {
        $cursor = $db->flagged_reports->find($filter, ['sort' => ['createdAt' => -1]]);
        $flags = [];
        foreach ($cursor as $doc) {
            $arr = (array)$doc;
            $id = (string)($arr['_id'] ?? $arr['id']);
            $arr['id'] = $id;
            $arr['_id'] = $id;

            // Fetch attached item details if available
            $itemId = $arr['itemId'] ?? '';
            if (!empty($itemId)) {
                $itemFilter = [];
                if (class_exists('MongoDB\\BSON\\ObjectId') && strlen($itemId) === 24) {
                    try {
                        $itemFilter = ['_id' => new MongoDB\BSON\ObjectId($itemId)];
                    } catch (Exception $e) {
                        $itemFilter = ['_id' => $itemId];
                    }
                } else {
                    $itemFilter = ['_id' => $itemId];
                }
                $itemDoc = $db->items->findOne($itemFilter);
                if ($itemDoc) {
                    $iArr = (array)$itemDoc;
                    $arr['item'] = [
                        'id' => (string)($iArr['_id'] ?? $iArr['id']),
                        'itemName' => $iArr['itemName'] ?? '',
                        'type' => $iArr['type'] ?? '',
                        'location' => $iArr['location'] ?? '',
                        'image' => $iArr['image'] ?? ''
                    ];
                }
            }

            $flags[] = $arr;
        }

        echo json_encode(['success' => true, 'flags' => $flags]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
    }
    exit();
}

if ($method === 'POST') {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    $flagId = $data['flagId'] ?? ($data['id'] ?? '');
    $status = $data['status'] ?? 'reviewed'; // 'reviewed', 'dismissed', 'actioned'

    if (empty($flagId)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Flag ID is required.']);
        exit();
    }

    try {
        $filter = [];
        if (class_exists('MongoDB\\BSON\\ObjectId') && strlen($flagId) === 24) {
            try {
                $filter = ['_id' => new MongoDB\BSON\ObjectId($flagId)];
            } catch (Exception $e) {
                $filter = ['_id' => $flagId];
            }
        } else {
            $filter = ['_id' => $flagId];
        }

        $db->flagged_reports->updateOne($filter, [
            '$set' => [
                'status' => $status,
                'updatedAt' => date('Y-m-d H:i:s')
            ]
        ]);

        echo json_encode(['success' => true, 'message' => "Flagged report status updated to {$status}."]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
    }
    exit();
}
