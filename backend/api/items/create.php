<?php
// backend/api/items/create.php

require_once __DIR__ . '/../../config/auth.php';

$auth = Auth::requireAuth();
$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

$itemName = isset($data['itemName']) ? trim($data['itemName']) : '';
$categoryId = isset($data['categoryId']) ? trim($data['categoryId']) : '';
$type = isset($data['type']) ? strtolower(trim($data['type'])) : 'lost'; // 'lost' or 'found'
$description = isset($data['description']) ? trim($data['description']) : '';
$location = isset($data['location']) ? trim($data['location']) : '';
$date = isset($data['date']) ? trim($data['date']) : date('Y-m-d');
$campusId = isset($data['campusId']) ? trim($data['campusId']) : ($auth['campusId'] ?? '');
$additionalDetails = isset($data['additionalDetails']) ? trim($data['additionalDetails']) : '';
$image = isset($data['image']) ? trim($data['image']) : '';
$finderPhone = isset($data['finderPhone']) ? trim($data['finderPhone']) : (isset($data['phone']) ? trim($data['phone']) : '');
$status = $type; // 'lost' or 'found'

if (empty($itemName) || empty($categoryId) || empty($location) || empty($campusId)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Please provide item name, category, location, and campus.'
    ]);
    exit();
}

if ($type === 'found') {
    if (empty($finderPhone) || !preg_match('/^[+]?[0-9\s\-()]{7,15}$/', $finderPhone)) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'Please provide a valid Finder Contact Number (7-15 digits) so rightful claimants can contact you.'
        ]);
        exit();
    }
}

$db = Database::getDatabase();
if (!$db) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database is not available.']);
    exit();
}

// Lookup campusName & categoryName
$campusName = CampusCache::getCampusName($campusId);

$categoryName = '';
try {
    $catDoc = $db->categories->findOne(['_id' => $categoryId]);
    if ($catDoc) {
        $catArr = (array)$catDoc;
        $categoryName = $catArr['name'] ?? '';
    }
} catch (Exception $e) {}

$now = date('Y-m-d H:i:s');
$itemDoc = [
    'userId' => $auth['userId'],
    'userName' => $auth['name'],
    'userEmail' => $auth['email'],
    'campusId' => $campusId,
    'campusName' => $campusName,
    'itemName' => $itemName,
    'categoryId' => $categoryId,
    'categoryName' => $categoryName,
    'type' => $type,
    'description' => $description,
    'location' => $location,
    'date' => $date,
    'additionalDetails' => $additionalDetails,
    'image' => $image,
    'finderPhone' => $finderPhone,
    'status' => $status,
    'createdAt' => $now,
    'updatedAt' => $now
];

try {
    $res = $db->items->insertOne($itemDoc);
    $insertedId = (string)($res->insertedId ?? $res->getInsertedId());
    $itemDoc['_id'] = $insertedId;
    $itemDoc['id'] = $insertedId;

    // Possible Matches Check
    $oppositeType = ($type === 'lost') ? 'found' : 'lost';
    $matchFilter = [
        'type' => $oppositeType,
        'status' => $oppositeType,
        'campusId' => $campusId,
        'categoryId' => $categoryId
    ];

    $potentialMatches = $db->items->find($matchFilter);
    $matchFound = false;
    $matchedItemName = '';

    foreach ($potentialMatches as $match) {
        $matchArr = (array)$match;
        $existingName = strtolower($matchArr['itemName'] ?? '');
        $currentName = strtolower($itemName);

        // Simple fuzzy similarity or token overlap
        if (strpos($existingName, $currentName) !== false || 
            strpos($currentName, $existingName) !== false || 
            levenshtein(substr($currentName, 0, 20), substr($existingName, 0, 20)) <= 3) {
            
            $matchFound = true;
            $matchedItemName = $matchArr['itemName'];

            // Notify the reporter of the new item
            $db->notifications->insertOne([
                'userId' => $auth['userId'],
                'title' => 'Possible Match Found!',
                'message' => "We found a matching {$oppositeType} item: '{$matchedItemName}' at {$matchArr['location']}.",
                'type' => 'match',
                'itemId' => (string)($matchArr['_id'] ?? ''),
                'read' => false,
                'createdAt' => $now
            ]);

            // Notify the reporter of the existing opposite item
            if (!empty($matchArr['userId']) && $matchArr['userId'] !== $auth['userId']) {
                $db->notifications->insertOne([
                    'userId' => $matchArr['userId'],
                    'title' => 'Possible Match Found for your listing!',
                    'message' => "A new {$type} item '{$itemName}' was just reported at {$location}.",
                    'type' => 'match',
                    'itemId' => $insertedId,
                    'read' => false,
                    'createdAt' => $now
                ]);
            }
            break;
        }
    }

    $safeItem = $itemDoc;
    unset($safeItem['userEmail']);
    unset($safeItem['finderPhone']);

    echo json_encode([
        'success' => true,
        'message' => ucfirst($type) . ' item report submitted successfully!',
        'item' => $safeItem,
        'matchFound' => $matchFound,
        'matchedItemName' => $matchedItemName
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to create item: ' . $e->getMessage()]);
}
