<?php
// backend/config/database.php

require_once __DIR__ . '/cors.php';

// Try to load Composer autoloader if present (supports backend/vendor or root vendor)
$autoloadCandidates = [
    __DIR__ . '/../vendor/autoload.php',
    __DIR__ . '/../../vendor/autoload.php',
];
foreach ($autoloadCandidates as $autoloadPath) {
    if (file_exists($autoloadPath)) {
        require_once $autoloadPath;
        break;
    }
}

class Database {
    private static $client = null;
    private static $db = null;
    private static $dbName = "findback_db";
    private static $uri = "mongodb://127.0.0.1:27017";

    public static function getDatabase() {
        if (self::$db !== null) {
            return self::$db;
        }

        // Support environment file (.env) in backend or root directory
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

        $uri = getenv('MONGODB_URI') ?: ($_ENV['MONGODB_URI'] ?? self::$uri);
        $dbName = getenv('MONGODB_DB') ?: ($_ENV['MONGODB_DB'] ?? self::$dbName);

        try {
            if (class_exists('MongoDB\\Client')) {
                self::$client = new MongoDB\Client($uri);
                self::$db = self::$client->selectDatabase($dbName);
                return self::$db;
            } elseif (class_exists('MongoDB\\Driver\\Manager')) {
                // Fallback using direct MongoDB Driver
                return new MongoDriverWrapper($uri, $dbName);
            } else {
                // Return json-compatible response if MongoDB extension is not enabled in PHP
                return null;
            }
        } catch (Exception $e) {
            http_response_code(500);
            echo json_encode([
                'success' => false,
                'message' => 'Database connection error: ' . $e->getMessage()
            ]);
            exit();
        }
    }

    public static function getDbName() {
        return self::$dbName;
    }
}

// Wrapper for direct MongoDB driver if composer mongodb/mongodb is not installed
class MongoDriverWrapper {
    private $manager;
    private $dbName;

    public function __construct($uri, $dbName) {
        $this->manager = new MongoDB\Driver\Manager($uri);
        $this->dbName = $dbName;
    }

    public function selectCollection($collectionName) {
        return new MongoCollectionWrapper($this->manager, $this->dbName, $collectionName);
    }

    public function __get($name) {
        return $this->selectCollection($name);
    }
}

class MongoCollectionWrapper {
    private $manager;
    private $namespace;

    public function __construct($manager, $dbName, $collectionName) {
        $this->manager = $manager;
        $this->namespace = "$dbName.$collectionName";
    }

    public function find($filter = [], $options = []) {
        $query = new MongoDB\Driver\Query($filter, $options);
        $cursor = $this->manager->executeQuery($this->namespace, $query);
        return $cursor->toArray();
    }

    public function findOne($filter = [], $options = []) {
        $options['limit'] = 1;
        $query = new MongoDB\Driver\Query($filter, $options);
        $cursor = $this->manager->executeQuery($this->namespace, $query);
        $res = $cursor->toArray();
        return !empty($res) ? $res[0] : null;
    }

    public function insertOne($document) {
        $bulk = new MongoDB\Driver\BulkWrite();
        if (!isset($document['_id'])) {
            $document['_id'] = new MongoDB\BSON\ObjectId();
        }
        $insertedId = $bulk->insert($document);
        $result = $this->manager->executeBulkWrite($this->namespace, $bulk);
        return (object)['insertedId' => $document['_id']];
    }

    public function updateOne($filter, $update, $options = []) {
        $bulk = new MongoDB\Driver\BulkWrite();
        $bulk->update($filter, $update, array_merge(['multi' => false], $options));
        return $this->manager->executeBulkWrite($this->namespace, $bulk);
    }

    public function updateMany($filter, $update, $options = []) {
        $bulk = new MongoDB\Driver\BulkWrite();
        $bulk->update($filter, $update, array_merge(['multi' => true], $options));
        return $this->manager->executeBulkWrite($this->namespace, $bulk);
    }

    public function deleteOne($filter) {
        $bulk = new MongoDB\Driver\BulkWrite();
        $bulk->delete($filter, ['limit' => 1]);
        return $this->manager->executeBulkWrite($this->namespace, $bulk);
    }

    public function deleteMany($filter) {
        $bulk = new MongoDB\Driver\BulkWrite();
        $bulk->delete($filter, ['limit' => 0]);
        return $this->manager->executeBulkWrite($this->namespace, $bulk);
    }

    public function countDocuments($filter = []) {
        $queryObj = empty($filter) ? new stdClass() : (is_array($filter) ? (object)$filter : $filter);
        $cmd = new MongoDB\Driver\Command([
            'count' => explode('.', $this->namespace)[1],
            'query' => $queryObj
        ]);
        $cursor = $this->manager->executeCommand(explode('.', $this->namespace)[0], $cmd);
        $res = $cursor->toArray();
        return isset($res[0]->n) ? (int)$res[0]->n : 0;
    }
}

// In-memory campus cache to avoid repeated database lookups
class CampusCache {
    private static $map = null;

    public static function getCampusMap() {
        if (self::$map !== null) {
            return self::$map;
        }
        self::$map = [];
        $db = Database::getDatabase();
        if ($db) {
            try {
                $docs = $db->campuses->find([]);
                foreach ($docs as $d) {
                    $a = (array)$d;
                    $id1 = (string)($a['_id'] ?? '');
                    $id2 = (string)($a['id'] ?? '');
                    $name = $a['name'] ?? '';
                    if ($id1) self::$map[$id1] = $name;
                    if ($id2) self::$map[$id2] = $name;
                }
            } catch (Exception $e) {}
        }
        return self::$map;
    }

    public static function getCampusName($campusId) {
        $map = self::getCampusMap();
        return $map[(string)$campusId] ?? '';
    }
}
