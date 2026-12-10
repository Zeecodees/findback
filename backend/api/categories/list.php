<?php
// backend/api/categories/list.php

require_once __DIR__ . '/../../config/database.php';

$defaultCategories = [
    ['id' => 'electronics', '_id' => 'electronics', 'name' => 'Electronics', 'icon' => 'Smartphone', 'status' => 'active'],
    ['id' => 'wallet', '_id' => 'wallet', 'name' => 'Wallet', 'icon' => 'Wallet', 'status' => 'active'],
    ['id' => 'keys', '_id' => 'keys', 'name' => 'Keys', 'icon' => 'Key', 'status' => 'active'],
    ['id' => 'documents', '_id' => 'documents', 'name' => 'Documents', 'icon' => 'FileText', 'status' => 'active'],
    ['id' => 'bags', '_id' => 'bags', 'name' => 'Bags', 'icon' => 'ShoppingBag', 'status' => 'active'],
    ['id' => 'books', '_id' => 'books', 'name' => 'Books', 'icon' => 'BookOpen', 'status' => 'active'],
    ['id' => 'accessories', '_id' => 'accessories', 'name' => 'Accessories', 'icon' => 'Watch', 'status' => 'active'],
    ['id' => 'clothing', '_id' => 'clothing', 'name' => 'Clothing', 'icon' => 'Shirt', 'status' => 'active'],
    ['id' => 'other', '_id' => 'other', 'name' => 'Other', 'icon' => 'HelpCircle', 'status' => 'active']
];

$db = Database::getDatabase();
if (!$db) {
    echo json_encode(['success' => true, 'categories' => $defaultCategories]);
    exit();
}

try {
    $cursor = $db->categories->find([], ['sort' => ['name' => 1]]);
    $categories = [];
    foreach ($cursor as $doc) {
        $arr = (array)$doc;
        $id = (string)($arr['_id'] ?? $arr['id']);
        $arr['id'] = $id;
        $arr['_id'] = $id;
        $categories[] = $arr;
    }

    if (empty($categories)) {
        foreach ($defaultCategories as $cat) {
            $db->categories->insertOne($cat);
            $categories[] = $cat;
        }
    }

    echo json_encode([
        'success' => true,
        'categories' => $categories
    ]);
} catch (Exception $e) {
    echo json_encode(['success' => true, 'categories' => $defaultCategories]);
}
