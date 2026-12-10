<?php
// backend/api/auth/register.php

require_once __DIR__ . '/../../config/auth.php';

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

$name = isset($data['name']) ? trim($data['name']) : '';
$email = isset($data['email']) ? trim(filter_var($data['email'], FILTER_SANITIZE_EMAIL)) : '';
$password = isset($data['password']) ? trim($data['password']) : '';
$confirmPassword = isset($data['confirmPassword']) ? trim($data['confirmPassword']) : '';
$campusId = isset($data['campusId']) ? trim($data['campusId']) : '';
$role = 'student'; // Public registration defaults strictly to student

if (empty($name) || empty($email) || empty($password) || empty($campusId)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Please fill in all required fields (Name, Email, Campus, Password).'
    ]);
    exit();
}

if ($confirmPassword && $password !== $confirmPassword) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Passwords do not match.'
    ]);
    exit();
}

if (strlen($password) < 6) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Password must be at least 6 characters long.'
    ]);
    exit();
}

$db = Database::getDatabase();
if (!$db) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database connection failed.']);
    exit();
}

$usersCollection = $db->users;

// Check existing user
$existing = $usersCollection->findOne(['email' => ['$regex' => '^' . preg_quote($email) . '$', '$options' => 'i']]);
if ($existing) {
    http_response_code(409);
    echo json_encode([
        'success' => false,
        'message' => 'An account with this email already exists. Please log in.'
    ]);
    exit();
}

// Fetch campus name
$campusName = '';
try {
    $cDoc = $db->campuses->findOne(['_id' => $campusId]);
    if ($cDoc) {
        $cArr = (array)$cDoc;
        $campusName = $cArr['name'] ?? '';
    }
} catch (Exception $e) {}

// Securely hash password
$passwordHash = password_hash($password, PASSWORD_BCRYPT);
$now = date('Y-m-d H:i:s');

$newUser = [
    'name' => $name,
    'email' => $email,
    'passwordHash' => $passwordHash,
    'role' => $role,
    'campusId' => $campusId,
    'campusName' => $campusName,
    'status' => 'active',
    'createdAt' => $now
];

try {
    $res = $usersCollection->insertOne($newUser);
    $insertedId = (string)($res->insertedId ?? $res->getInsertedId());

    // Create welcome notification
    try {
        $db->notifications->insertOne([
            'userId' => $insertedId,
            'title' => 'Welcome to FindBack!',
            'message' => "Welcome to FindBack, {$name}! Help keep your campus connected by reporting lost and found items.",
            'type' => 'system',
            'read' => false,
            'createdAt' => $now
        ]);
    } catch (Exception $e) {
        // Notification failure shouldn't block registration
    }

    $newUser['_id'] = $insertedId;
    $token = Auth::generateToken($newUser);

    $safeUser = [
        'id' => $insertedId,
        '_id' => $insertedId,
        'name' => $name,
        'email' => $email,
        'role' => $role,
        'campusId' => $campusId,
        'campusName' => $campusName,
        'status' => 'active',
        'createdAt' => $now
    ];

    echo json_encode([
        'success' => true,
        'message' => 'Registration successful! Welcome to FindBack.',
        'token' => $token,
        'user' => $safeUser
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Registration failed: ' . $e->getMessage()]);
}
