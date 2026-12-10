<?php
// backend/api/campuses/list.php

require_once __DIR__ . '/../../config/database.php';

$db = Database::getDatabase();

$defaultCampuses = [
    [
        'id' => 'cp_patel',
        '_id' => 'cp_patel',
        'name' => 'C. B. Patel Computer College',
        'shortCode' => 'CPCC',
        'address' => 'Bhagal / City Campus',
        'status' => 'active',
        'createdAt' => '2026-01-01 00:00:00'
    ],
    [
        'id' => 'scet_surat',
        '_id' => 'scet_surat',
        'name' => 'Sarvajanik College of Engineering & Technology (SCET)',
        'shortCode' => 'SCET',
        'address' => 'Engineering Campus, Athwalines',
        'status' => 'active',
        'createdAt' => '2026-01-01 00:00:00'
    ],
    [
        'id' => 'svnit_surat',
        '_id' => 'svnit_surat',
        'name' => 'Sardar Vallabhbhai National Institute of Technology (SVNIT)',
        'shortCode' => 'SVNIT',
        'address' => 'Technology Campus, Ichchhanath',
        'status' => 'active',
        'createdAt' => '2026-01-01 00:00:00'
    ],
    [
        'id' => 'vnsgu_surat',
        '_id' => 'vnsgu_surat',
        'name' => 'Veer Narmad University (VNSGU)',
        'shortCode' => 'VNSGU',
        'address' => 'University Main Campus, Udhana-Magdalla Road',
        'status' => 'active',
        'createdAt' => '2026-01-01 00:00:00'
    ]
];

if (!$db) {
    echo json_encode(['success' => true, 'campuses' => $defaultCampuses]);
    exit();
}

try {
    $cursor = $db->campuses->find([], ['sort' => ['name' => 1]]);
    $campuses = [];
    foreach ($cursor as $doc) {
        $arr = (array)$doc;
        $id = (string)($arr['_id'] ?? $arr['id']);
        $arr['id'] = $id;
        $arr['_id'] = $id;
        $campuses[] = $arr;
    }

    if (empty($campuses)) {
        // Seed default campuses if empty
        foreach ($defaultCampuses as $camp) {
            $db->campuses->insertOne($camp);
            $campuses[] = $camp;
        }
    }

    echo json_encode([
        'success' => true,
        'campuses' => $campuses
    ]);
} catch (Exception $e) {
    echo json_encode(['success' => true, 'campuses' => $defaultCampuses]);
}
