<?php
// backend/api/items/delete.php

require_once __DIR__ . '/../../config/auth.php';

$auth = Auth::requireAuth();
$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

$id = isset($_GET['id']) ? trim($_GET['id']) : ($data['id'] ?? ($data['_id'] ?? ''));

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

    // Authorization: only owner or admin can delete
    if ($auth['role'] !== 'admin' && (string)($existingArr['userId'] ?? '') !== (string)$auth['userId']) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Forbidden: You can only delete your own listings.']);
        exit();
    }

    // 1. Gather all canonical and formatted item IDs
    $itemDbIdStr = (string)$itemDbId;
    $itemIdProp = (string)($existingArr['id'] ?? '');
    $paramIdStr = (string)$id;
    $allItemIds = array_values(array_unique(array_filter([$itemDbIdStr, $itemIdProp, $paramIdStr])));

    $itemObjectIds = [];
    if (class_exists('MongoDB\\BSON\\ObjectId')) {
        foreach ($allItemIds as $iid) {
            if (strlen($iid) === 24) {
                try {
                    $itemObjectIds[] = new MongoDB\BSON\ObjectId($iid);
                } catch (Exception $e) {}
            }
        }
    }

    // 2. Identify and archive related claims so they do not appear as active claims
    $claimQueryConditions = [
        ['itemId' => ['$in' => $allItemIds]]
    ];
    if (!empty($itemObjectIds)) {
        $claimQueryConditions[] = ['itemId' => ['$in' => $itemObjectIds]];
    }

    $relatedClaimsCursor = $db->claims->find(['$or' => $claimQueryConditions]);
    $relatedClaimIds = [];
    $relatedClaimObjectIds = [];
    $now = date('Y-m-d H:i:s');

    foreach ($relatedClaimsCursor as $cDoc) {
        $cArr = (array)$cDoc;
        $cIdStr = (string)($cArr['_id'] ?? $cArr['id'] ?? '');
        if ($cIdStr) {
            $relatedClaimIds[] = $cIdStr;
            if (class_exists('MongoDB\\BSON\\ObjectId') && strlen($cIdStr) === 24) {
                try {
                    $relatedClaimObjectIds[] = new MongoDB\BSON\ObjectId($cIdStr);
                } catch (Exception $e) {}
            }
        }

        // Archive claim record to preserve audit history while excluding from active views
        $db->claims->updateOne(
            ['_id' => $cArr['_id']],
            [
                '$set' => [
                    'status' => 'archived',
                    'itemDeleted' => true,
                    'archivedAt' => $now,
                    'archivedBy' => $auth['userId'],
                    'archiveReason' => 'Item deleted by ' . ($auth['role'] === 'admin' ? 'admin' : 'reporter')
                ]
            ]
        );
    }
    $relatedClaimIds = array_values(array_unique(array_filter($relatedClaimIds)));

    // 3. Remove/clean up notifications related to this item for all affected users
    $notifConditions = [
        ['itemId' => ['$in' => $allItemIds]]
    ];
    if (!empty($itemObjectIds)) {
        $notifConditions[] = ['itemId' => ['$in' => $itemObjectIds]];
    }
    if (!empty($relatedClaimIds)) {
        $notifConditions[] = ['claimId' => ['$in' => $relatedClaimIds]];
    }
    if (!empty($relatedClaimObjectIds)) {
        $notifConditions[] = ['claimId' => ['$in' => $relatedClaimObjectIds]];
    }

    $matchingNotifs = $db->notifications->find(['$or' => $notifConditions]);
    foreach ($matchingNotifs as $mn) {
        $mnArr = (array)$mn;
        $db->notifications->deleteOne(['_id' => $mnArr['_id']]);
    }

    // 4. Clean up any related contact requests
    try {
        $matchingContacts = $db->contact_requests->find(['itemId' => ['$in' => $allItemIds]]);
        foreach ($matchingContacts as $mc) {
            $mcArr = (array)$mc;
            $db->contact_requests->deleteOne(['_id' => $mcArr['_id']]);
        }
    } catch (Exception $e) {}

    // 5. Delete the item record
    $db->items->deleteOne(['_id' => $itemDbId]);

    echo json_encode([
        'success' => true,
        'message' => 'Item deleted successfully and associated claim/notification activity cleaned up.'
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Delete failed: ' . $e->getMessage()]);
}
