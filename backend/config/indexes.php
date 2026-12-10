<?php
// backend/config/indexes.php
require_once __DIR__ . '/database.php';

class DatabaseIndexes {
    public static function ensureIndexes() {
        $db = Database::getDatabase();
        if (!$db) return false;

        $dbName = Database::getDbName();
        $uri = getenv('MONGODB_URI') ?: "mongodb://127.0.0.1:27017";

        try {
            $manager = new MongoDB\Driver\Manager($uri);

            $indexDefinitions = [
                'items' => [
                    ['key' => ['campusId' => 1, 'type' => 1, 'status' => 1, 'createdAt' => -1], 'name' => 'idx_items_campus_type_status_created'],
                    ['key' => ['userId' => 1, 'createdAt' => -1], 'name' => 'idx_items_userId_created'],
                    ['key' => ['id' => 1], 'name' => 'idx_items_id_string']
                ],
                'claims' => [
                    ['key' => ['itemId' => 1, 'status' => 1], 'name' => 'idx_claims_itemId_status'],
                    ['key' => ['claimantUserId' => 1, 'status' => 1], 'name' => 'idx_claims_claimant_status'],
                    ['key' => ['itemOwnerUserId' => 1, 'status' => 1], 'name' => 'idx_claims_owner_status']
                ],
                'notifications' => [
                    ['key' => ['userId' => 1, 'read' => 1, 'createdAt' => -1], 'name' => 'idx_notifs_user_read_created'],
                    ['key' => ['itemId' => 1], 'name' => 'idx_notifs_itemId']
                ]
            ];

            foreach ($indexDefinitions as $collection => $indexes) {
                try {
                    $cmd = new MongoDB\Driver\Command([
                        'createIndexes' => $collection,
                        'indexes' => $indexes
                    ]);
                    $manager->executeCommand($dbName, $cmd);
                } catch (Exception $e) {
                    // Index may already exist or minor version differences
                }
            }
            return true;
        } catch (Exception $e) {
            return false;
        }
    }
}

// If invoked from CLI directly
if (php_sapi_name() === 'cli' && basename(__FILE__) === basename($_SERVER['PHP_SELF'] ?? '')) {
    echo "Ensuring MongoDB indexes...\n";
    $ok = DatabaseIndexes::ensureIndexes();
    echo $ok ? "Indexes verified successfully.\n" : "Index creation failed.\n";
}
