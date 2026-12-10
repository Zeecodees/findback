<?php
// backend/tests/verify_features.php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/auth.php';
require_once __DIR__ . '/../config/mail.php';

echo "=== FINDBACK VERIFICATION TEST SUITE ===\n\n";

$db = Database::getDatabase();
if (!$db) {
    echo "[FAIL] Could not connect to MongoDB database.\n";
    exit(1);
}
echo "[PASS] MongoDB database connection established.\n";

// 1. Test CampusCache
$campusName = CampusCache::getCampusName('cp_patel');
if (strpos($campusName, 'Patel') !== false) {
    echo "[PASS] CampusCache working: found '{$campusName}'.\n";
} else {
    echo "[FAIL] CampusCache failed for cp_patel.\n";
}

// Find an admin and student user
$adminUser = $db->users->findOne(['role' => 'admin']);
$studentUser = $db->users->findOne(['role' => 'student']);

if (!$adminUser || !$studentUser) {
    echo "[FAIL] Admin or Student user not found in database.\n";
    exit(1);
}

$adminArr = (array)$adminUser;
$studentArr = (array)$studentUser;

$adminId = (string)($adminArr['_id'] ?? $adminArr['id']);
$studentId = (string)($studentArr['_id'] ?? $studentArr['id']);

$adminToken = Auth::generateToken($adminArr);
$studentToken = Auth::generateToken($studentArr);

echo "[PASS] Generated valid tokens for Admin ($adminId) and Student ($studentId).\n";

// 2. Test Admin User Details & iterator_to_array bug fix
function apiRequest($method, $url, $token = null, $data = null) {
    $opts = [
        'http' => [
            'method' => $method,
            'header' => "Content-Type: application/json\r\n" . ($token ? "Authorization: Bearer $token\r\n" : ""),
            'ignore_errors' => true
        ]
    ];
    if ($data !== null) {
        $opts['http']['content'] = json_encode($data);
    }
    $context = stream_context_create($opts);
    $response = file_get_contents($url, false, $context);
    $statusLine = $http_response_header[0] ?? '';
    preg_match('{HTTP\/\S*\s(\d{3})}', $statusLine, $match);
    $statusCode = (int)($match[1] ?? 500);
    return ['status' => $statusCode, 'body' => json_decode($response, true), 'raw' => $response];
}

$baseUrl = 'http://127.0.0.1:8000/api';

// 2.1 Admin User Details page
$res = apiRequest('GET', "$baseUrl/admin/users.php?id=$studentId", $adminToken);
if ($res['status'] === 200 && isset($res['body']['user'])) {
    echo "[PASS] Admin User Details retrieved successfully (iterator_to_array bug fixed).\n";
} else {
    echo "[FAIL] Admin User Details returned HTTP {$res['status']}: " . json_encode($res['body']) . "\n";
}

// 2.2 Admin Self-Deletion Prevention
$res = apiRequest('POST', "$baseUrl/admin/users.php", $adminToken, ['id' => $adminId, 'action' => 'delete']);
if ($res['status'] === 400 && strpos($res['body']['message'] ?? '', 'cannot delete') !== false) {
    echo "[PASS] Admin self-deletion prevented: '{$res['body']['message']}'.\n";
} else {
    echo "[FAIL] Admin self-deletion was not prevented! Status {$res['status']}: " . json_encode($res['body']) . "\n";
}

// 2.3 Admin Self-Deactivation Prevention
$res = apiRequest('POST', "$baseUrl/admin/users.php", $adminToken, ['id' => $adminId, 'status' => 'disabled']);
if ($res['status'] === 400 && strpos($res['body']['message'] ?? '', 'cannot deactivate') !== false) {
    echo "[PASS] Admin self-deactivation prevented: '{$res['body']['message']}'.\n";
} else {
    echo "[FAIL] Admin self-deactivation was not prevented! Status {$res['status']}: " . json_encode($res['body']) . "\n";
}

// 3. Test Profile Phone Number Viewing and Editing
$newPhone = '+91 98765 43210';
$res = apiRequest('POST', "$baseUrl/auth/me.php", $studentToken, ['phone' => $newPhone]);
if ($res['status'] === 200 && ($res['body']['user']['phone'] ?? '') === $newPhone) {
    echo "[PASS] Profile phone update succeeded: '{$res['body']['user']['phone']}'.\n";
} else {
    echo "[FAIL] Profile phone update failed: " . json_encode($res['body']) . "\n";
}

// 4. Test Forgot Password & Reset Password Flow
$studentEmail = $studentArr['email'];
$res = apiRequest('POST', "$baseUrl/auth/forgot_password.php", null, ['email' => $studentEmail]);
if ($res['status'] === 200 && !empty($res['body']['resetToken'])) {
    $resetToken = $res['body']['resetToken'];
    echo "[PASS] Forgot password token generated: " . substr($resetToken, 0, 10) . "...\n";

    // Test Reset Password
    $tempPass = 'NewPassTest_2026!';
    $resReset = apiRequest('POST', "$baseUrl/auth/reset_password.php", null, [
        'token' => $resetToken,
        'newPassword' => $tempPass
    ]);
    if ($resReset['status'] === 200 && ($resReset['body']['success'] ?? false)) {
        echo "[PASS] Password successfully reset with token.\n";

        // Verify login works with new password
        $resLogin = apiRequest('POST', "$baseUrl/auth/login.php", null, [
            'email' => $studentEmail,
            'password' => $tempPass
        ]);
        if ($resLogin['status'] === 200 && !empty($resLogin['body']['token'])) {
            echo "[PASS] Login with new password succeeded.\n";
        } else {
            echo "[FAIL] Login with new password failed: " . json_encode($resLogin['body']) . "\n";
        }

        // Restore default password 'password' for test user
        $defaultHash = password_hash('password', PASSWORD_BCRYPT);
        $db->users->updateOne(['_id' => $studentArr['_id']], ['$set' => ['password' => $defaultHash]]);
        echo "[PASS] Restored student account test password.\n";
    } else {
        echo "[FAIL] Password reset failed: " . json_encode($resReset['body']) . "\n";
    }
} else {
    echo "[FAIL] Forgot password request failed: " . json_encode($res['body']) . "\n";
}

// 5. Test Email Notifications Log
$emailLogPath = __DIR__ . '/../logs/email_log.txt';
if (file_exists($emailLogPath)) {
    $logContent = file_get_contents($emailLogPath);
    echo "[PASS] Outgoing email log exists (" . strlen($logContent) . " bytes logged).\n";
} else {
    echo "[FAIL] Email log file not found.\n";
}

echo "\n=== ALL VERIFICATION TESTS COMPLETED ===\n";
