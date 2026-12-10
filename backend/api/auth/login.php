<?php
// backend/api/auth/login.php

require_once __DIR__ . '/../../config/auth.php';

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

$email = isset($data['email']) ? trim(filter_var($data['email'], FILTER_SANITIZE_EMAIL)) : '';
$password = isset($data['password']) ? trim($data['password']) : '';

if (empty($email) || empty($password)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Email and password are required.'
    ]);
    exit();
}

$db = Database::getDatabase();
if (!$db) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database is not available.']);
    exit();
}

$usersCollection = $db->users;

// Search for user
$userDoc = null;
try {
    $filter = ['email' => ['$regex' => '^' . preg_quote($email) . '$', '$options' => 'i']];
    $userDoc = $usersCollection->findOne($filter);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Query error: ' . $e->getMessage()]);
    exit();
}

if (!$userDoc) {
    http_response_code(401);
    echo json_encode([
        'success' => false,
        'message' => 'Invalid email or password.'
    ]);
    exit();
}

// Convert BSON document to array if object
$user = (array)$userDoc;
if (isset($user['status']) && $user['status'] === 'disabled') {
    http_response_code(403);
    echo json_encode([
        'success' => false,
        'message' => 'Your account has been disabled. Please contact the campus administrator.'
    ]);
    exit();
}

$hash = $user['passwordHash'] ?? $user['password'] ?? '';
if (!password_verify($password, $hash)) {
    // In case plaintext seed fallback
    if ($password !== $hash) {
        http_response_code(401);
        echo json_encode([
            'success' => false,
            'message' => 'Invalid email or password.'
        ]);
        exit();
    }
}

// User role determined by MongoDB
$userRole = $user['role'] ?? 'student';

// Fetch campus name if campusId is set
$campusName = $user['campusName'] ?? '';
if (!empty($user['campusId']) && empty($campusName)) {
    try {
        $cDoc = $db->campuses->findOne(['_id' => $user['campusId']]);
        if ($cDoc) {
            $cArr = (array)$cDoc;
            $campusName = $cArr['name'] ?? '';
        }
    } catch (Exception $e) {
        // ignore
    }
}

// Generate JWT token
$token = Auth::generateToken($user);

// Prepare safe user object (Never return passwordHash)
$userId = (string)($user['_id'] ?? $user['id']);
$safeUser = [
    'id' => $userId,
    '_id' => $userId,
    'name' => $user['name'] ?? '',
    'email' => $user['email'] ?? '',
    'phone' => $user['phone'] ?? '',
    'role' => $userRole,
    'campusId' => $user['campusId'] ?? '',
    'campusName' => $campusName,
    'status' => $user['status'] ?? 'active',
    'createdAt' => $user['createdAt'] ?? date('Y-m-d H:i:s')
];

echo json_encode([
    'success' => true,
    'message' => 'Login successful',
    'token' => $token,
    'user' => $safeUser
]);
