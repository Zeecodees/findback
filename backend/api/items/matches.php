<?php
// backend/api/items/matches.php

require_once __DIR__ . '/../../config/auth.php';

$auth = Auth::requireAuth();
$db = Database::getDatabase();

if (!$db) {
    echo json_encode(['success' => true, 'matches' => []]);
    exit();
}

try {
    // 1. Get user's active lost items (exclude returned/closed/archived)
    $myLostCursor = $db->items->find([
        'userId' => $auth['userId'],
        'type' => 'lost',
        'status' => ['$nin' => ['returned', 'closed', 'archived']]
    ]);

    // 2. Get active found items from other users
    $foundCursor = $db->items->find([
        'type' => 'found',
        'status' => ['$nin' => ['returned', 'closed', 'archived']],
        'userId' => ['$ne' => $auth['userId']]
    ]);

    $foundItems = [];
    foreach ($foundCursor as $foundDoc) {
        $found = (array)$foundDoc;
        $fId = (string)($found['_id'] ?? $found['id']);
        $found['id'] = $fId;
        $found['_id'] = $fId;
        // Strip private fields
        unset($found['finderPhone']);
        unset($found['phone']);
        unset($found['userEmail']);
        $foundItems[] = $found;
    }

    $stopWords = [
        'the', 'and', 'with', 'for', 'near', 'from', 'have', 'lost', 'found',
        'item', 'this', 'that', 'some', 'black', 'white', 'color', 'hall', 'room'
    ];

    $matches = [];
    $seenPairs = [];

    foreach ($myLostCursor as $lostDoc) {
        $lost = (array)$lostDoc;
        $lostId = (string)($lost['_id'] ?? $lost['id']);
        $lost['id'] = $lostId;
        $lost['_id'] = $lostId;
        unset($lost['userEmail']);
        unset($lost['phone']);

        $lostName = strtolower(trim($lost['itemName'] ?? ''));
        $lostCat = trim($lost['categoryId'] ?? '');
        $lostCampus = trim($lost['campusId'] ?? '');
        $lostLoc = strtolower(trim($lost['location'] ?? ''));
        $lostDesc = strtolower(trim(($lost['description'] ?? '') . ' ' . ($lost['additionalDetails'] ?? '')));
        $lostDate = !empty($lost['date']) ? strtotime($lost['date']) : 0;

        $lostWords = array_filter(
            preg_split('/[^a-z0-9]+/', $lostName),
            function($w) use ($stopWords) { return strlen($w) >= 3 && !in_array($w, $stopWords); }
        );

        $lostDescWords = array_filter(
            preg_split('/[^a-z0-9]+/', $lostDesc),
            function($w) use ($stopWords) { return strlen($w) >= 4 && !in_array($w, $stopWords); }
        );

        $lostLocWords = array_filter(
            preg_split('/[^a-z0-9]+/', $lostLoc),
            function($w) { return strlen($w) >= 3; }
        );

        foreach ($foundItems as $found) {
            $foundId = $found['id'];

            // Avoid showing an item as its own match or duplicate pairs
            if ($lostId === $foundId || (string)($lost['userId'] ?? '') === (string)($found['userId'] ?? '')) {
                continue;
            }

            $pairKey = $lostId . '_' . $foundId;
            if (isset($seenPairs[$pairKey])) continue;

            $score = 0;

            // 1. Campus Match (+25)
            $foundCampus = trim($found['campusId'] ?? '');
            if (!empty($lostCampus) && $lostCampus === $foundCampus) {
                $score += 25;
            }

            // 2. Category Match (+25)
            $foundCat = trim($found['categoryId'] ?? '');
            if (!empty($lostCat) && $lostCat === $foundCat) {
                $score += 25;
            }

            // 3. Name Similarity (+30 max)
            $foundName = strtolower(trim($found['itemName'] ?? ''));
            if ($lostName === $foundName) {
                $score += 30;
            } elseif (strpos($foundName, $lostName) !== false || strpos($lostName, $foundName) !== false) {
                $score += 25;
            } else {
                $foundWords = array_filter(
                    preg_split('/[^a-z0-9]+/', $foundName),
                    function($w) use ($stopWords) { return strlen($w) >= 3 && !in_array($w, $stopWords); }
                );
                $commonWords = array_intersect($lostWords, $foundWords);
                if (count($commonWords) > 0) {
                    $score += min(25, count($commonWords) * 12);
                } else {
                    $lev = levenshtein(substr($lostName, 0, 20), substr($foundName, 0, 20));
                    if ($lev <= 3) $score += 15;
                    elseif ($lev <= 5) $score += 10;
                }
            }

            // 4. Description Overlap (+15 max)
            $foundDesc = strtolower(trim(($found['description'] ?? '') . ' ' . ($found['additionalDetails'] ?? '')));
            if (!empty($foundDesc) && !empty($lostDescWords)) {
                $foundDescWords = array_filter(
                    preg_split('/[^a-z0-9]+/', $foundDesc),
                    function($w) use ($stopWords) { return strlen($w) >= 4 && !in_array($w, $stopWords); }
                );
                $commonDesc = array_intersect($lostDescWords, $foundDescWords);
                if (count($commonDesc) > 0) {
                    $score += min(15, count($commonDesc) * 5);
                }
            }

            // 5. Location Overlap (+15 max)
            $foundLoc = strtolower(trim($found['location'] ?? ''));
            if (!empty($foundLoc) && !empty($lostLocWords)) {
                $foundLocWords = array_filter(
                    preg_split('/[^a-z0-9]+/', $foundLoc),
                    function($w) { return strlen($w) >= 3; }
                );
                $commonLoc = array_intersect($lostLocWords, $foundLocWords);
                if (count($commonLoc) > 0) {
                    $score += min(15, count($commonLoc) * 8);
                }
            }

            // 6. Date Plausibility
            $foundDate = !empty($found['date']) ? strtotime($found['date']) : 0;
            if ($lostDate > 0 && $foundDate > 0) {
                $daysDiff = ($foundDate - $lostDate) / 86400;
                if ($daysDiff >= 0 && $daysDiff <= 45) {
                    $score += 10; // Plausible: found on or after lost date
                } elseif ($daysDiff < -14) {
                    $score -= 20; // Penalty: found more than 2 weeks before lost report
                }
            }

            // Match condition: high confidence or category+name match
            if ($score >= 45) {
                $seenPairs[$pairKey] = true;
                $matches[] = [
                    'lostItem' => $lost,
                    'matchedFoundItem' => $found,
                    'foundItem' => $found,
                    'confidence' => min(98, $score)
                ];
            }
        }
    }

    // Sort by confidence descending
    usort($matches, function($a, $b) {
        return ($b['confidence'] ?? 0) <=> ($a['confidence'] ?? 0);
    });

    echo json_encode([
        'success' => true,
        'matches' => $matches
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to fetch matches: ' . $e->getMessage()]);
}
