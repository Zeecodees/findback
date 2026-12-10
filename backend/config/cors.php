<?php
// backend/config/cors.php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

// Handle preflight OPTIONS request
$requestMethod = $_SERVER['REQUEST_METHOD'] ?? null;
if ($requestMethod === 'OPTIONS') {
    http_response_code(200);
    exit();
}
