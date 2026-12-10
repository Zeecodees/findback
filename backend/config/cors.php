<?php
// backend/config/cors.php

// Load .env if present before checking CORS_ORIGIN
$envPaths = [__DIR__ . '/../../.env', __DIR__ . '/../.env'];
foreach ($envPaths as $p) {
    if (file_exists($p) && is_readable($p)) {
        $lines = file($p, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        foreach ($lines as $line) {
            $line = trim($line);
            if ($line === '' || str_starts_with($line, '#')) continue;
            if (strpos($line, '=') !== false) {
                list($k, $v) = explode('=', $line, 2);
                $k = trim($k);
                $v = trim(trim($v), "\"'");
                if (!getenv($k)) {
                    putenv("$k=$v");
                    $_ENV[$k] = $v;
                }
            }
        }
        break;
    }
}

$allowedOriginsRaw = getenv('CORS_ORIGIN') ?: ($_ENV['CORS_ORIGIN'] ?? '');
$allowedOrigins = array_values(array_filter(array_map('trim', explode(',', $allowedOriginsRaw))));
$requestOrigin = $_SERVER['HTTP_ORIGIN'] ?? '';

if (!empty($allowedOrigins)) {
    if ($requestOrigin && in_array($requestOrigin, $allowedOrigins, true)) {
        header("Access-Control-Allow-Origin: " . $requestOrigin);
        header("Vary: Origin");
    } else {
        header("Access-Control-Allow-Origin: " . $allowedOrigins[0]);
    }
} else {
    header("Access-Control-Allow-Origin: *");
}

header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

// Handle preflight OPTIONS request
$requestMethod = $_SERVER['REQUEST_METHOD'] ?? null;
if ($requestMethod === 'OPTIONS') {
    http_response_code(200);
    exit();
}
