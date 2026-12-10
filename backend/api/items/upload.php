<?php
// backend/api/items/upload.php

require_once __DIR__ . '/../../config/auth.php';

// Authenticate user before allowing upload
$auth = Auth::requireAuth();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed. Use POST.']);
    exit();
}

if (!isset($_FILES['photo']) || $_FILES['photo']['error'] !== UPLOAD_ERR_OK) {
    $errorCode = $_FILES['photo']['error'] ?? 'NO_FILE';
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'No image file uploaded or upload error occurred (code: ' . $errorCode . ').'
    ]);
    exit();
}

$file = $_FILES['photo'];
$maxSize = 5 * 1024 * 1024; // 5MB limit

if ($file['size'] > $maxSize) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'File size exceeds maximum limit of 5MB.']);
    exit();
}

// Validate MIME type securely
$finfo = finfo_open(FILEINFO_MIME_TYPE);
$mimeType = finfo_file($finfo, $file['tmp_name']);
finfo_close($finfo);

$allowedMimes = [
    'image/jpeg' => 'jpg',
    'image/jpg'  => 'jpg',
    'image/png'  => 'png',
    'image/webp' => 'webp'
];

if (!array_key_exists($mimeType, $allowedMimes)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Invalid file format. Only JPG, JPEG, PNG, and WEBP images are allowed.'
    ]);
    exit();
}

$ext = $allowedMimes[$mimeType];
$uploadDir = __DIR__ . '/../../uploads/items/';

if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

// Generate secure random filename
$filename = 'item_' . time() . '_' . bin2hex(random_bytes(8)) . '.' . $ext;
$targetPath = $uploadDir . $filename;

if (!move_uploaded_file($file['tmp_name'], $targetPath)) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to save uploaded file.']);
    exit();
}

$forwardedProto = strtolower($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '');
$protocol = ($forwardedProto === 'https') || (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (isset($_SERVER['SERVER_PORT']) && $_SERVER['SERVER_PORT'] == 443) ? 'https' : 'http';
$host = $_SERVER['HTTP_HOST'] ?? 'localhost:8000';
$relativePath = '/uploads/items/' . $filename;
$publicPath = "$protocol://$host$relativePath";

echo json_encode([
    'success' => true,
    'message' => 'Image uploaded successfully.',
    'imagePath' => $relativePath,
    'url' => $publicPath,
    'relativePath' => $relativePath,
    'filename' => $filename
]);
