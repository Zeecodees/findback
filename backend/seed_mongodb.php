<?php
// backend/seed_mongodb.php
/**
 * FINDBACK — MongoDB Seeder Script
 * Run via CLI: php backend/seed_mongodb.php
 * Or access in browser via: http://localhost/findback/backend/seed_mongodb.php
 */

require_once __DIR__ . '/config/database.php';

header("Content-Type: application/json; charset=UTF-8");

$db = Database::getDatabase();
if (!$db) {
    echo json_encode([
        'success' => false,
        'message' => 'Cannot connect to MongoDB. Please ensure MongoDB service is active and PHP MongoDB driver is enabled.'
    ]);
    exit();
}

$now = date('Y-m-d H:i:s');
$results = [];

// 1. Seed Campuses (Surat, Gujarat)
$campuses = [
    [
        '_id' => 'cp_patel',
        'cityId' => 'Surat, Gujarat',
        'name' => 'C. B. Patel Computer College',
        'shortCode' => 'CPCC',
        'address' => 'Bhagal / City Campus, Surat, Gujarat',
        'status' => 'active',
        'createdAt' => $now
    ],
    [
        '_id' => 'scet_surat',
        'cityId' => 'Surat, Gujarat',
        'name' => 'Sarvajanik College of Engineering & Technology (SCET)',
        'shortCode' => 'SCET',
        'address' => 'Dr. R.K. Desai Marg, Athwalines, Surat, Gujarat 395001',
        'status' => 'active',
        'createdAt' => $now
    ],
    [
        '_id' => 'svnit_surat',
        'cityId' => 'Surat, Gujarat',
        'name' => 'Sardar Vallabhbhai National Institute of Technology (SVNIT)',
        'shortCode' => 'SVNIT',
        'address' => 'Ichchhanath, Surat, Gujarat 395007',
        'status' => 'active',
        'createdAt' => $now
    ],
    [
        '_id' => 'vnsgu_surat',
        'cityId' => 'Surat, Gujarat',
        'name' => 'Veer Narmad South Gujarat University (VNSGU)',
        'shortCode' => 'VNSGU',
        'address' => 'University Campus, Udhana - Magdalla Rd, Surat, Gujarat 395007',
        'status' => 'active',
        'createdAt' => $now
    ]
];

foreach ($campuses as $campus) {
    try {
        $db->campuses->updateOne(['_id' => $campus['_id']], ['$set' => $campus], ['upsert' => true]);
    } catch (Exception $e) {
        $db->campuses->insertOne($campus);
    }
}
$results['campuses'] = count($campuses);

// 2. Seed Categories
$categories = [
    ['_id' => 'electronics', 'name' => 'Electronics', 'icon' => 'Smartphone', 'status' => 'active', 'createdAt' => $now],
    ['_id' => 'wallet', 'name' => 'Wallet', 'icon' => 'Wallet', 'status' => 'active', 'createdAt' => $now],
    ['_id' => 'keys', 'name' => 'Keys', 'icon' => 'Key', 'status' => 'active', 'createdAt' => $now],
    ['_id' => 'documents', 'name' => 'Documents', 'icon' => 'FileText', 'status' => 'active', 'createdAt' => $now],
    ['_id' => 'bags', 'name' => 'Bags', 'icon' => 'ShoppingBag', 'status' => 'active', 'createdAt' => $now],
    ['_id' => 'books', 'name' => 'Books', 'icon' => 'BookOpen', 'status' => 'active', 'createdAt' => $now],
    ['_id' => 'accessories', 'name' => 'Accessories', 'icon' => 'Watch', 'status' => 'active', 'createdAt' => $now],
    ['_id' => 'clothing', 'name' => 'Clothing', 'icon' => 'Shirt', 'status' => 'active', 'createdAt' => $now],
    ['_id' => 'other', 'name' => 'Other', 'icon' => 'HelpCircle', 'status' => 'active', 'createdAt' => $now]
];

foreach ($categories as $cat) {
    try {
        $db->categories->updateOne(['_id' => $cat['_id']], ['$set' => $cat], ['upsert' => true]);
    } catch (Exception $e) {
        $db->categories->insertOne($cat);
    }
}
$results['categories'] = count($categories);

// 3. Seed Initial Users (Admin + Student)
$adminHash = password_hash('admin123', PASSWORD_BCRYPT);
$studentHash = password_hash('student123', PASSWORD_BCRYPT);

$users = [
    [
        '_id' => 'admin_001',
        'name' => 'Campus Administrator',
        'email' => 'admin@findback.ac.in',
        'passwordHash' => $adminHash,
        'role' => 'admin',
        'campusId' => 'cp_patel',
        'cityId' => 'Surat, Gujarat',
        'status' => 'active',
        'createdAt' => $now
    ],
    [
        '_id' => 'student_001',
        'name' => 'Zeyad Shaikh',
        'email' => 'zeyad.shaikh@example.com',
        'passwordHash' => $studentHash,
        'role' => 'student',
        'campusId' => 'cp_patel',
        'cityId' => 'Surat, Gujarat',
        'status' => 'active',
        'createdAt' => $now
    ],
    [
        '_id' => 'student_002',
        'name' => 'Himanshu Patel',
        'email' => 'himanshu@example.com',
        'passwordHash' => $studentHash,
        'role' => 'student',
        'campusId' => 'cp_patel',
        'cityId' => 'Surat, Gujarat',
        'status' => 'active',
        'createdAt' => $now
    ],
    [
        '_id' => 'student_003',
        'name' => 'Shivam Sharma',
        'email' => 'shivam@example.com',
        'passwordHash' => $studentHash,
        'role' => 'student',
        'campusId' => 'cp_patel',
        'cityId' => 'Surat, Gujarat',
        'status' => 'active',
        'createdAt' => $now
    ]
];

foreach ($users as $user) {
    try {
        $db->users->updateOne(['email' => $user['email']], ['$set' => $user], ['upsert' => true]);
    } catch (Exception $e) {
        $db->users->insertOne($user);
    }
}
$results['users'] = count($users);

// 4. Seed Initial Listings
$sampleItems = [
    [
        '_id' => 'item_001',
        'userId' => 'student_001',
        'userName' => 'Zeyad Shaikh',
        'userEmail' => 'zeyad.shaikh@example.com',
        'campusId' => 'cp_patel',
        'cityId' => 'Surat, Gujarat',
        'itemName' => 'Blue Fastrack Water Bottle',
        'categoryId' => 'accessories',
        'type' => 'lost',
        'description' => 'Stainless steel 750ml blue bottle with a slight dent on the bottom rim.',
        'location' => 'Computer Lab 3, 2nd Floor',
        'date' => date('Y-m-d', strtotime('-2 days')),
        'additionalDetails' => 'Has a small white barcode sticker.',
        'image' => 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&auto=format&fit=crop&q=80',
        'status' => 'lost',
        'createdAt' => date('Y-m-d H:i:s', strtotime('-2 days')),
        'updatedAt' => date('Y-m-d H:i:s', strtotime('-2 days'))
    ],
    [
        '_id' => 'item_002',
        'userId' => 'student_002',
        'userName' => 'Himanshu Patel',
        'userEmail' => 'himanshu@example.com',
        'campusId' => 'cp_patel',
        'cityId' => 'Surat, Gujarat',
        'itemName' => 'Calculus & Linear Algebra Textbook',
        'categoryId' => 'books',
        'type' => 'found',
        'description' => 'Hardcover engineering mathematics book with handwritten notes on page 42.',
        'location' => 'Central Library Reading Desk #14',
        'date' => date('Y-m-d', strtotime('-1 days')),
        'additionalDetails' => 'Deposited with the library front counter.',
        'image' => 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80',
        'status' => 'found',
        'createdAt' => date('Y-m-d H:i:s', strtotime('-1 days')),
        'updatedAt' => date('Y-m-d H:i:s', strtotime('-1 days'))
    ],
    [
        '_id' => 'item_003',
        'userId' => 'student_003',
        'userName' => 'Shivam Sharma',
        'userEmail' => 'shivam@example.com',
        'campusId' => 'cp_patel',
        'cityId' => 'Surat, Gujarat',
        'itemName' => 'Black HP Scientific Calculator',
        'categoryId' => 'electronics',
        'type' => 'found',
        'description' => 'HP 10s+ scientific calculator in black sliding case.',
        'location' => 'Seminar Hall A, Row 4',
        'date' => date('Y-m-d'),
        'additionalDetails' => 'Name tag partially peeled off.',
        'image' => 'https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?w=600&auto=format&fit=crop&q=80',
        'status' => 'found',
        'createdAt' => $now,
        'updatedAt' => $now
    ],
    [
        '_id' => 'item_004',
        'userId' => 'student_001',
        'userName' => 'Zeyad Shaikh',
        'userEmail' => 'zeyad.shaikh@example.com',
        'campusId' => 'cp_patel',
        'cityId' => 'Surat, Gujarat',
        'itemName' => 'Titan Brown Leather Wallet',
        'categoryId' => 'wallet',
        'type' => 'lost',
        'description' => 'Brown bi-fold wallet containing student ID card and bus pass.',
        'location' => 'College Canteen area near juice corner',
        'date' => date('Y-m-d', strtotime('-3 days')),
        'additionalDetails' => 'Contains student ID ending in 410.',
        'image' => 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&auto=format&fit=crop&q=80',
        'status' => 'returned',
        'createdAt' => date('Y-m-d H:i:s', strtotime('-3 days')),
        'updatedAt' => date('Y-m-d H:i:s', strtotime('-1 days'))
    ],
    [
        '_id' => 'item_005',
        'userId' => 'student_002',
        'userName' => 'Himanshu Patel',
        'userEmail' => 'himanshu@example.com',
        'campusId' => 'scet_surat',
        'cityId' => 'Surat, Gujarat',
        'itemName' => 'Sony Wireless Earbuds (Black)',
        'categoryId' => 'electronics',
        'type' => 'found',
        'description' => 'Black charging case with right earbud inside. Found under the bench.',
        'location' => 'Main Garden Lawn bench near Workshop',
        'date' => date('Y-m-d', strtotime('-2 days')),
        'additionalDetails' => 'Has small red protective silicone sleeve.',
        'image' => 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&auto=format&fit=crop&q=80',
        'status' => 'found',
        'createdAt' => date('Y-m-d H:i:s', strtotime('-2 days')),
        'updatedAt' => date('Y-m-d H:i:s', strtotime('-2 days'))
    ]
];

foreach ($sampleItems as $item) {
    try {
        $db->items->updateOne(['_id' => $item['_id']], ['$set' => $item], ['upsert' => true]);
    } catch (Exception $e) {
        $db->items->insertOne($item);
    }
}
$results['items'] = count($sampleItems);

echo json_encode([
    'success' => true,
    'message' => 'MongoDB Seeded Successfully for FindBack!',
    'results' => $results,
    'adminAccount' => [
        'email' => 'admin@findback.ac.in',
        'role' => 'admin',
        'note' => 'Password is saved as bcrypt hash in MongoDB'
    ]
], JSON_PRETTY_PRINT);
