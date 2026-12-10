<?php
// backend/index.php
require_once __DIR__ . '/config/cors.php';

echo json_encode([
    'name' => 'FindBack API',
    'status' => 'online',
    'version' => '1.0.0',
    'server' => 'Apache/PHP',
    'database' => 'MongoDB',
    'tagline' => 'Find it. Return it. Reunite.',
    'endpoints' => [
        'auth' => '/backend/api/auth/login.php',
        'register' => '/backend/api/auth/register.php',
        'items' => '/backend/api/items/list.php',
        'claims' => '/backend/api/claims/list.php',
        'campuses' => '/backend/api/campuses/list.php',
        'categories' => '/backend/api/categories/list.php',
        'admin' => '/backend/api/admin/dashboard.php'
    ]
]);
