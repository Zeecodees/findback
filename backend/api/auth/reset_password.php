<?php
// backend/api/auth/reset_password.php

require_once __DIR__ . '/../../config/database.php';

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

$token = isset($data['token']) ? trim($data['token']) : '';
$newPassword = isset($data['newPassword']) ? trim($data['newPassword']) : (isset($data['password']) ? trim($data['password']) : '');

if (empty($token) || empty($newPassword)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Reset token and new password are required.'
    ]);
    exit();
}

if (strlen($newPassword) < 6) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'New password must be at least 6 characters long.'
    ]);
    exit();
}

$db = Database::getDatabase();
if (!$db) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database connection unavailable.']);
    exit();
}

try {
    $now = date('Y-m-d H:i:s');
    $resetRecord = $db->password_resets->findOne([
        'token' => $token,
        'used' => false,
        'expiresAt' => ['$gt' => $now]
    ]);

    if (!$resetRecord) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'Invalid or expired password reset token. Please request a new link.'
        ]);
        exit();
    }

    $rArr = (array)$resetRecord;
    $email = $rArr['email'];
    $userId = $rArr['userId'] ?? '';

    // Securely hash the new password
    $passwordHash = password_hash($newPassword, PASSWORD_BCRYPT);

    // Update user password in users collection
    $userFilter = ['email' => ['$regex' => '^' . preg_quote($email) . '$', '$options' => 'i']];
    $db->users->updateOne($userFilter, [
        '$set' => [
            'passwordHash' => $passwordHash,
            'updatedAt' => $now
        ]
    ]);

    // Mark token as used
    $db->password_resets->updateOne(
        ['_id' => $rArr['_id']],
        ['$set' => ['used' => true, 'usedAt' => $now]]
    );

    echo json_encode([
        'success' => true,
        'message' => 'Your password has been successfully reset! You can now log in with your new password.'
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to reset password: ' . $e->getMessage()]);
}
