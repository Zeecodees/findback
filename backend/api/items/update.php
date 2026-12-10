<?php
// backend/api/items/update.php

require_once __DIR__ . '/../../config/auth.php';

$auth = Auth::requireAuth();
$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

$id = isset($data['id']) ? trim($data['id']) : (isset($data['_id']) ? trim($data['_id']) : '');

if (empty($id)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Item ID is required.']);
    exit();
}

$db = Database::getDatabase();
if (!$db) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database is not available.']);
    exit();
}

try {
    $itemOr = [
        ['_id' => $id],
        ['id' => $id]
    ];
    if (class_exists('MongoDB\\BSON\\ObjectId') && strlen($id) === 24) {
        try {
            array_unshift($itemOr, ['_id' => new MongoDB\BSON\ObjectId($id)]);
        } catch (Exception $e) {}
    }

    $existing = $db->items->findOne(['$or' => $itemOr]);
    if (!$existing) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Item not found.']);
        exit();
    }

    $existingArr = (array)$existing;
    $itemDbId = $existingArr['_id'];

    // Authorization check: User must own the item OR be an admin
    if ($auth['role'] !== 'admin' && (string)($existingArr['userId'] ?? '') !== (string)$auth['userId']) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Forbidden: You can only edit your own reports.']);
        exit();
    }

    $updateFields = [];
    $allowedFields = ['itemName', 'categoryId', 'type', 'description', 'location', 'date', 'campusId', 'additionalDetails', 'image', 'status'];

    foreach ($allowedFields as $field) {
        if (isset($data[$field])) {
            $updateFields[$field] = trim($data[$field]);
        }
    }

    if (isset($updateFields['campusId'])) {
        try {
            $cDoc = $db->campuses->findOne(['_id' => $updateFields['campusId']]);
            if ($cDoc) {
                $cArr = (array)$cDoc;
                $updateFields['campusName'] = $cArr['name'] ?? '';
            }
        } catch (Exception $e) {}
    }

    if (isset($updateFields['categoryId'])) {
        try {
            $catDoc = $db->categories->findOne(['_id' => $updateFields['categoryId']]);
            if ($catDoc) {
                $catArr = (array)$catDoc;
                $updateFields['categoryName'] = $catArr['name'] ?? '';
            }
        } catch (Exception $e) {}
    }

    $updateFields['updatedAt'] = date('Y-m-d H:i:s');

    $db->items->updateOne(['_id' => $itemDbId], ['$set' => $updateFields]);

    // If status changed to returned, send notification to reporter
    if (isset($data['status']) && $data['status'] === 'returned') {
        $db->notifications->insertOne([
            'userId' => $existingArr['userId'],
            'title' => 'Item Reunited & Returned!',
            'message' => "Your item '{$existingArr['itemName']}' has been marked as Returned. Thank you for using FindBack!",
            'type' => 'returned',
            'itemId' => $id,
            'read' => false,
            'createdAt' => date('Y-m-d H:i:s')
        ]);
    }

    echo json_encode([
        'success' => true,
        'message' => 'Item updated successfully.'
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Update failed: ' . $e->getMessage()]);
}
