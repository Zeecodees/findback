<?php
// backend/api/auth/forgot_password.php

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/mail.php';

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

$email = isset($data['email']) ? trim(filter_var($data['email'], FILTER_SANITIZE_EMAIL)) : '';

if (empty($email)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Please enter your registered college email address.'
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
    $userDoc = $db->users->findOne([
        'email' => ['$regex' => '^' . preg_quote($email) . '$', '$options' => 'i']
    ]);

    if (!$userDoc) {
        // Return generic success to prevent email enumeration
        echo json_encode([
            'success' => true,
            'message' => 'If an account exists with this email, password reset instructions have been generated.'
        ]);
        exit();
    }

    $user = (array)$userDoc;
    $token = bin2hex(random_bytes(24));
    $now = date('Y-m-d H:i:s');
    $expiresAt = date('Y-m-d H:i:s', time() + 3600); // 1 hour validity

    $db->password_resets->insertOne([
        'email' => strtolower($email),
        'userId' => (string)($user['_id'] ?? $user['id']),
        'token' => $token,
        'expiresAt' => $expiresAt,
        'used' => false,
        'createdAt' => $now
    ]);

    $frontendUrl = getenv('APP_FRONTEND_URL') ?: 'http://localhost:5173';
    $resetLink = rtrim($frontendUrl, '/') . '/reset-password?token=' . $token;

    // Send reset instructions via mailer
    $subject = 'FindBack: Reset Your Password';
    $html = "
    <div style='font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;'>
        <h2 style='color: #1e3a8a; margin-top: 0;'>Password Reset Request</h2>
        <p>Hello <strong>" . htmlspecialchars($user['name'] ?? 'Student') . "</strong>,</p>
        <p>We received a request to reset your password for your FindBack campus account.</p>
        <p style='margin: 25px 0;'>
            <a href='{$resetLink}' style='background-color: #2563eb; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;'>
                Reset My Password
            </a>
        </p>
        <p style='font-size: 13px; color: #64748b;'>
            Or copy and paste this link in your browser:<br>
            <a href='{$resetLink}' style='color: #2563eb;'>{$resetLink}</a>
        </p>
        <p style='font-size: 12px; color: #94a3b8; margin-top: 25px;'>
            This link is valid for 1 hour. If you did not request a password reset, you can safely ignore this email.
        </p>
    </div>";

    Mailer::send($email, $subject, $html, "Reset your password by opening: {$resetLink}");

    echo json_encode([
        'success' => true,
        'message' => 'Password reset instructions have been generated. Please check your email or proceed with the reset token.',
        'resetToken' => $token,
        'resetLink' => $resetLink
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to process password reset: ' . $e->getMessage()]);
}
