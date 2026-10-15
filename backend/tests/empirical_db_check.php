<?php

declare(strict_types=1);

/**
 * Empirical Challenger DB Inspection & Assertion Suite for Milestone 1
 * Connects directly to MariaDB/MySQL via PDO, bypassing Eloquent / Framework caches.
 */
$host = '127.0.0.1';
$port = '3306';
$dbname = 'raseel_travels';
$username = 'root';
$password = '';

echo "=== EMPIRICAL CHALLENGER: LIVE DATABASE AUDIT ===\n";
echo "Connecting to MySQL at {$host}:{$port}/{$dbname}...\n";

try {
    $pdo = new PDO(
        "mysql:host={$host};port={$port};dbname={$dbname};charset=utf8mb4",
        $username,
        $password,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]
    );
    echo "[PASS] Connected successfully to MySQL/MariaDB.\n\n";
} catch (PDOException $e) {
    echo '[FAIL] Connection failed: '.$e->getMessage()."\n";
    exit(1);
}

// 1. Inspect existing tables in database
$tablesStmt = $pdo->query('SHOW TABLES');
$existingTables = $tablesStmt->fetchAll(PDO::FETCH_COLUMN);

echo 'Existing tables found ('.count($existingTables)."):\n";
foreach ($existingTables as $t) {
    echo "  - {$t}\n";
}
echo "\n";

// 2. Required 12 tables and minimum counts from dispatch
$requiredSpecs = [
    'users' => 6,
    'destinations' => 4,
    'packages' => 6,
    'package_itinerary_days' => 30,
    'b2b_agents' => 5,
    'bookings' => 5,
    'wallet_transactions' => 5,
    'offers' => 2,
    'blog_posts' => 2,
    'reviews' => 3,
    'faqs' => 5,
    'page_seo_settings' => 5,
];

$allPassed = true;
$results = [];

echo "--- RUNNING TABLE EXISTENCE & ROW COUNT ASSERTIONS ---\n";

foreach ($requiredSpecs as $table => $minCount) {
    if (! in_array($table, $existingTables, true)) {
        echo "[FAIL] Table '{$table}' DOES NOT EXIST in database!\n";
        $results[$table] = [
            'exists' => false,
            'count' => 0,
            'required' => $minCount,
            'passed' => false,
        ];
        $allPassed = false;

        continue;
    }

    $countStmt = $pdo->query("SELECT COUNT(*) FROM `{$table}`");
    $actualCount = (int) $countStmt->fetchColumn();

    $passed = $actualCount >= $minCount;
    if (! $passed) {
        $allPassed = false;
    }

    $statusStr = $passed ? '[PASS]' : '[FAIL]';
    echo sprintf(
        "%s Table '%-23s' count: %3d (Required: >= %2d)\n",
        $statusStr,
        $table,
        $actualCount,
        $minCount
    );

    $results[$table] = [
        'exists' => true,
        'count' => $actualCount,
        'required' => $minCount,
        'passed' => $passed,
    ];
}

echo "\n--- DEEP ADVERSARIAL INTEGRITY INSPECTION ---\n";

// 3. User Roles & Password Hash Check
$rolesFound = $pdo->query('SELECT DISTINCT role, COUNT(*) as cnt FROM users GROUP BY role')->fetchAll();
echo "User roles distribution:\n";
foreach ($rolesFound as $r) {
    echo "  - {$r['role']}: {$r['cnt']}\n";
}

$expectedRoles = [
    'super_admin',
    'operations_manager',
    'booking_agent',
    'content_editor',
    'seo_specialist',
    'customer',
];
$missingRoles = array_diff($expectedRoles, array_column($rolesFound, 'role'));
if (empty($missingRoles)) {
    echo "[PASS] All 6 RBAC roles are present in `users` table.\n";
} else {
    echo '[FAIL] Missing roles: '.implode(', ', $missingRoles)."\n";
    $allPassed = false;
}

// Verify password hashes start with standard bcrypt ($2y$)
$unhashedPasswords = $pdo->query("SELECT COUNT(*) FROM users WHERE password NOT LIKE '$2y$%'")->fetchColumn();
if ((int) $unhashedPasswords === 0) {
    echo "[PASS] All user passwords are validly hashed (bcrypt).\n";
} else {
    echo "[FAIL] Found {$unhashedPasswords} users with unhashed passwords!\n";
    $allPassed = false;
}

// 4. Foreign Key Orphan Checks
echo "\nForeign Key Integrity Checks:\n";

// Orphan itineraries (package_id not in packages)
$orphanItin = $pdo->query('SELECT COUNT(*) FROM package_itinerary_days WHERE package_id NOT IN (SELECT id FROM packages)')->fetchColumn();
echo "  - Orphan itinerary days: {$orphanItin} ".($orphanItin == 0 ? '[PASS]' : '[FAIL]')."\n";
if ($orphanItin > 0) {
    $allPassed = false;
}

// Orphan packages (destination_id not in destinations)
$orphanPkg = $pdo->query('SELECT COUNT(*) FROM packages WHERE destination_id NOT IN (SELECT id FROM destinations)')->fetchColumn();
echo "  - Orphan packages: {$orphanPkg} ".($orphanPkg == 0 ? '[PASS]' : '[FAIL]')."\n";
if ($orphanPkg > 0) {
    $allPassed = false;
}

// Orphan bookings (package_id not in packages)
$orphanBookings = $pdo->query('SELECT COUNT(*) FROM bookings WHERE package_id NOT IN (SELECT id FROM packages)')->fetchColumn();
echo "  - Orphan bookings (invalid package): {$orphanBookings} ".($orphanBookings == 0 ? '[PASS]' : '[FAIL]')."\n";
if ($orphanBookings > 0) {
    $allPassed = false;
}

// Orphan wallet transactions (b2b_agent_id not in b2b_agents)
$orphanWallet = $pdo->query('SELECT COUNT(*) FROM wallet_transactions WHERE b2b_agent_id NOT IN (SELECT id FROM b2b_agents)')->fetchColumn();
echo "  - Orphan wallet transactions: {$orphanWallet} ".($orphanWallet == 0 ? '[PASS]' : '[FAIL]')."\n";
if ($orphanWallet > 0) {
    $allPassed = false;
}

// 5. JSON Validity in Packages (gallery, included, excluded)
echo "\nPackages JSON validation:\n";
$packages = $pdo->query('SELECT id, slug, gallery, included, excluded FROM packages')->fetchAll();
$jsonErrors = 0;
foreach ($packages as $pkg) {
    foreach (['gallery', 'included', 'excluded'] as $jsonCol) {
        $val = $pkg[$jsonCol];
        if ($val !== null) {
            json_decode($val);
            if (json_last_error() !== JSON_ERROR_NONE) {
                echo "  [FAIL] Invalid JSON in package {$pkg['slug']} col {$jsonCol}\n";
                $jsonErrors++;
            }
        }
    }
}
if ($jsonErrors === 0) {
    echo "[PASS] All JSON columns in packages are valid JSON strings.\n";
} else {
    $allPassed = false;
}

echo "\n============================================\n";
if ($allPassed) {
    echo "FINAL VERDICT: APPROVE\n";
    echo "All 12 tables exist, all row counts meet or exceed requirements, FK integrity verified, RBAC roles present.\n";
    exit(0);
} else {
    echo "FINAL VERDICT: FAIL\n";
    echo "One or more assertions failed!\n";
    exit(1);
}
