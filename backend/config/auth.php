<?php
// backend/config/auth.php

require_once __DIR__ . '/database.php';

class Auth {
    private static $defaultSecret = "findback_secure_jwt_secret_campus_2026_auth";

    private static function getSecret() {
        return getenv('JWT_SECRET') ?: ($_ENV['JWT_SECRET'] ?? self::$defaultSecret);
    }

    /**
     * Standard Base64Url encode (RFC 7515 / RFC 7519)
     */
    public static function base64UrlEncode($data) {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    /**
     * Base64Url decode supporting standard base64, base64url, and URL-decoded tokens
     */
    public static function base64UrlDecode($data) {
        $remainder = strlen($data) % 4;
        if ($remainder) {
            $data .= str_repeat('=', 4 - $remainder);
        }
        return base64_decode(strtr($data, '-_ ', '+/+'));
    }

    public static function generateToken($user) {
        $header = self::base64UrlEncode(json_encode(['typ' => 'JWT', 'alg' => 'HS256']));
        $payloadData = [
            'userId' => (string)($user['_id'] ?? $user['id']),
            'email' => $user['email'] ?? '',
            'role' => $user['role'] ?? 'student',
            'name' => $user['name'] ?? '',
            'campusId' => $user['campusId'] ?? '',
            'exp' => time() + (86400 * 7) // 7 days
        ];
        $payload = self::base64UrlEncode(json_encode($payloadData));
        $signature = hash_hmac('sha256', "$header.$payload", self::getSecret(), true);
        $base64Signature = self::base64UrlEncode($signature);
        return "$header.$payload.$base64Signature";
    }

    public static function verifyToken($token) {
        if (!$token) return null;
        $parts = explode('.', trim($token));
        if (count($parts) !== 3) return null;
        list($header, $payload, $signature) = $parts;

        // Verify HMAC-SHA256 signature using timing-safe comparison
        $expectedSignature = hash_hmac('sha256', "$header.$payload", self::getSecret(), true);
        $providedSignature = self::base64UrlDecode($signature);

        if (!$providedSignature || !hash_equals($expectedSignature, $providedSignature)) {
            return null;
        }

        // Decode payload
        $decodedPayload = self::base64UrlDecode($payload);
        if (!$decodedPayload) return null;

        $data = json_decode($decodedPayload, true);
        if (!$data || !isset($data['exp']) || $data['exp'] < time()) {
            return null;
        }

        return $data;
    }

    public static function getBearerToken() {
        $headers = null;
        if (isset($_SERVER['Authorization'])) {
            $headers = trim($_SERVER["Authorization"]);
        } elseif (isset($_SERVER['HTTP_AUTHORIZATION'])) {
            $headers = trim($_SERVER["HTTP_AUTHORIZATION"]);
        } elseif (isset($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
            $headers = trim($_SERVER["REDIRECT_HTTP_AUTHORIZATION"]);
        } elseif (function_exists('apache_request_headers')) {
            $requestHeaders = apache_request_headers();
            foreach ($requestHeaders as $key => $value) {
                if (strtolower($key) === 'authorization') {
                    $headers = trim($value);
                    break;
                }
            }
        }
        if (!empty($headers)) {
            if (preg_match('/Bearer\s+(\S+)/i', $headers, $matches)) {
                return trim($matches[1]);
            }
        }
        if (!empty($_GET['token'])) {
            return trim($_GET['token']);
        }
        return null;
    }

    public static function requireAuth() {
        $token = self::getBearerToken();
        if (!$token) {
            http_response_code(401);
            echo json_encode(['success' => false, 'message' => 'Unauthorized: Access token is missing']);
            exit();
        }

        $user = self::verifyToken($token);
        if (!$user) {
            http_response_code(401);
            echo json_encode(['success' => false, 'message' => 'Unauthorized: Invalid or expired token']);
            exit();
        }
        return $user;
    }

    public static function requireAdmin() {
        $user = self::requireAuth();
        if (!isset($user['role']) || $user['role'] !== 'admin') {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Forbidden: Admin authorization required']);
            exit();
        }
        return $user;
    }
}
