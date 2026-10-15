#!/usr/bin/env node
/**
 * ============================================================================
 * RASEEL TRAVELS - MASTER AUTOMATED E2E VERIFICATION HARNESS
 * ============================================================================
 * Runtime: Node.js v24 (Native Fetch + Child Process PHP/MySQL Bridge)
 * Target:  Laravel 12 REST API & MariaDB/MySQL System Audit
 * 
 * Test Suites:
 *   Suite 1: MySQL Database Connection, 12 Tables & Migration Status
 *   Suite 2: Database Record Count & Seed Data Verification
 *   Suite 3: Laravel Sanctum Authentication across all 6 Roles
 *   Suite 4: Comprehensive RBAC Authorization & Rejection Matrix (403 Isolation)
 *   Suite 5: End-to-End CRUD Operations (Packages, Bookings, Agent Commission & Wallet)
 * 
 * Usage:
 *   node verify_system.js [--serve] [--api-url=http://127.0.0.1:8000]
 * ============================================================================
 */

import { execSync, spawn, spawnSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Colors & Formats
const C = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  bgRed: '\x1b[41m',
  bgGreen: '\x1b[42m',
  bgYellow: '\x1b[43m',
  bgBlue: '\x1b[44m',
};

// Configuration defaults
const BACKEND_DIR = resolve(__dirname);
const ENV_FILE = resolve(BACKEND_DIR, '.env');

let API_BASE_URL = process.env.API_URL || 'http://127.0.0.1:8000';
let spawnedServer = null;

// Parse CLI flags
const args = process.argv.slice(2);
for (const arg of args) {
  if (arg.startsWith('--api-url=')) {
    API_BASE_URL = arg.split('=')[1];
  }
}

// Read database config from backend/.env
let dbConfig = {
  host: '127.0.0.1',
  port: '3306',
  database: 'raseel_travels',
  username: 'root',
  password: '',
};

if (existsSync(ENV_FILE)) {
  try {
    const envContent = readFileSync(ENV_FILE, 'utf8');
    const lines = envContent.split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const match = trimmed.match(/^([^=]+)=(.*)$/);
      if (match) {
        const key = match[1].trim();
        let val = match[2].trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        if (key === 'DB_HOST') dbConfig.host = val;
        if (key === 'DB_PORT') dbConfig.port = val;
        if (key === 'DB_DATABASE') dbConfig.database = val;
        if (key === 'DB_USERNAME') dbConfig.username = val;
        if (key === 'DB_PASSWORD') dbConfig.password = val;
      }
    }
  } catch (err) {
    // Ignore, use defaults
  }
}

// Global stats tracker
const stats = {
  total: 0,
  passed: 0,
  failed: 0,
  suites: [],
};

let currentSuite = null;

function startSuite(name) {
  currentSuite = { name, passed: 0, failed: 0, tests: [] };
  stats.suites.push(currentSuite);
  console.log(`\n${C.bold}${C.cyan}======================================================================${C.reset}`);
  console.log(`${C.bold}${C.cyan} RUNNING SUITE: ${name}${C.reset}`);
  console.log(`${C.bold}${C.cyan}======================================================================${C.reset}`);
}

function recordAssert(testName, passed, detail = '') {
  stats.total++;
  if (passed) {
    stats.passed++;
    if (currentSuite) currentSuite.passed++;
    console.log(`  ${C.green}✓${C.reset} ${testName}`);
  } else {
    stats.failed++;
    if (currentSuite) currentSuite.failed++;
    console.log(`  ${C.red}✗ FAIL:${C.reset} ${testName}`);
    if (detail) {
      console.log(`    ${C.yellow}↳ Detail:${C.reset} ${detail}`);
    }
  }
}

/**
 * Execute a SQL query directly via PHP CLI PDO (guaranteed native driver support)
 */
function runDbQuery(sql) {
  const phpScript = `<?php
    try {
      $host = '${dbConfig.host}';
      $port = '${dbConfig.port}';
      $db   = '${dbConfig.database}';
      $user = '${dbConfig.username}';
      $pass = '${dbConfig.password}';
      $pdo = new PDO("mysql:host=$host;port=$port;dbname=$db;charset=utf8mb4", $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
      ]);
      $stmt = $pdo->query(${JSON.stringify(sql)});
      $rows = $stmt->fetchAll();
      echo json_encode(['success' => true, 'rows' => $rows]);
    } catch (Throwable $e) {
      echo json_encode(['success' => false, 'error' => $e->getMessage()]);
    }
  `;

  try {
    const res = spawnSync('php', [], {
      input: phpScript,
      cwd: BACKEND_DIR,
      encoding: 'utf8',
      timeout: 10000,
    });
    if (res.error) {
      return { success: false, error: res.error.message };
    }
    const stdout = (res.stdout || '').trim();
    return JSON.parse(stdout);
  } catch (err) {
    return { success: false, error: err.message };
  }
}

/**
 * Check if API server is listening; if not and within local development, spawn php artisan serve
 */
async function ensureServerRunning() {
  console.log(`\n${C.blue}Checking API server availability at ${API_BASE_URL}...${C.reset}`);

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/destinations`, { method: 'GET', signal: AbortSignal.timeout(2500) });
      if (res.status !== undefined) {
        console.log(`${C.green}✓ Server responded with status ${res.status}${C.reset}`);
        return true;
      }
    } catch (e) {
      // Not responding yet
    }
  }

  console.log(`${C.yellow}Server not currently running on ${API_BASE_URL}. Launching background artisan serve process...${C.reset}`);
  try {
    spawnedServer = spawn('php', ['artisan', 'serve', '--port=8000'], {
      cwd: BACKEND_DIR,
      stdio: 'ignore',
      detached: false,
    });

    // Wait up to 10 seconds for server boot
    for (let i = 0; i < 20; i++) {
      await new Promise(r => setTimeout(r, 500));
      try {
        const res = await fetch(`${API_BASE_URL}/api/v1/destinations`, { method: 'GET', signal: AbortSignal.timeout(1500) });
        if (res.status !== undefined) {
          console.log(`${C.green}✓ Artisan server spawned and responding successfully!${C.reset}`);
          return true;
        }
      } catch (e) {
        // continue polling
      }
    }
  } catch (err) {
    console.log(`${C.red}Failed to auto-spawn artisan server: ${err.message}${C.reset}`);
  }

  console.log(`${C.yellow}Proceeding with verification (HTTP requests might fail if server is not up).${C.reset}`);
  return false;
}

/**
 * Helper to perform API HTTP request
 */
async function apiRequest(endpoint, { method = 'GET', token = null, body = null } = {}) {
  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : '/' + endpoint}`;
  const headers = {
    'Accept': 'application/json',
  };

  if (body) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(8000),
    });

    let json = null;
    const text = await res.text();
    try {
      json = JSON.parse(text);
    } catch (e) {
      json = { rawText: text };
    }

    return {
      status: res.status,
      ok: res.ok,
      data: json,
    };
  } catch (err) {
    return {
      status: 0,
      ok: false,
      error: err.message,
    };
  }
}

// ============================================================================
// SUITE 1: DATABASE & MIGRATIONS INTEGRITY
// ============================================================================
async function runSuite1_DatabaseAndMigrations() {
  startSuite('Test 1: MySQL Database Connection, 12 Tables & Migrations Status');

  // Test 1.1: Database Connection
  const connCheck = runDbQuery('SELECT DATABASE() as db_name, VERSION() as db_version');
  const connected = connCheck.success && connCheck.rows && connCheck.rows.length > 0;
  recordAssert(
    `Direct MySQL connection established to ${dbConfig.database}@${dbConfig.host}:${dbConfig.port}`,
    connected,
    connCheck.error || ''
  );

  if (!connected) {
    console.log(`${C.red}Cannot proceed with Suite 1 & 2 without database connection.${C.reset}`);
    return;
  }

  // Test 1.2: 12 Normalized Relational Tables
  const requiredTables = [
    'users',
    'destinations',
    'packages',
    'package_itinerary_days',
    'b2b_agents',
    'wallet_transactions',
    'bookings',
    'offers',
    'blog_posts',
    'reviews',
    'faqs',
    'page_seo_settings',
  ];

  const tablesQuery = runDbQuery(`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = '${dbConfig.database}'
  `);

  const existingTables = (tablesQuery.rows || []).map(r => r.table_name || r.TABLE_NAME);
  
  for (const tbl of requiredTables) {
    const exists = existingTables.includes(tbl);
    recordAssert(`Table exists: \`${tbl}\``, exists, exists ? '' : `Table \`${tbl}\` missing from database`);
  }

  // Test 1.3: Migration Status
  let migrationsPassed = false;
  let migrationDetail = '';
  try {
    const migCheck = runDbQuery('SELECT COUNT(*) as total_migrations FROM migrations');
    if (migCheck.success && migCheck.rows && migCheck.rows[0].total_migrations > 0) {
      migrationsPassed = true;
      migrationDetail = `Total applied migrations: ${migCheck.rows[0].total_migrations}`;
    } else {
      migrationDetail = migCheck.error || 'No migrations found in `migrations` table';
    }
  } catch (err) {
    migrationDetail = err.message;
  }
  recordAssert('Laravel migrations executed and recorded in `migrations` table', migrationsPassed, migrationDetail);
}

// ============================================================================
// SUITE 2: DATABASE RECORD COUNT & SEED DATA VERIFICATION
// ============================================================================
async function runSuite2_RecordCounts() {
  startSuite('Test 2: Database Record Count & Seed Data Thresholds');

  const thresholds = [
    { table: 'users', min: 6, desc: '6 role accounts seeded' },
    { table: 'destinations', min: 4, desc: 'Egypt, Turkey, UAE, Georgia' },
    { table: 'packages', min: 5, desc: 'Catalog travel programs' },
    { table: 'package_itinerary_days', min: 20, desc: 'Detailed multi-day itineraries' },
    { table: 'b2b_agents', min: 5, desc: 'B2B partner agencies (AGT-901..905)' },
    { table: 'bookings', min: 6, desc: 'Initial direct and B2B bookings' },
    { table: 'wallet_transactions', min: 4, desc: 'Initial ledger credit records' },
    { table: 'offers', min: 2, desc: 'Promotional seasonal deals' },
    { table: 'blog_posts', min: 2, desc: 'Travel guides and articles' },
    { table: 'reviews', min: 3, desc: 'Client verified reviews' },
    { table: 'faqs', min: 5, desc: 'Categorized FAQs' },
    { table: 'page_seo_settings', min: 9, desc: 'Granular page SEO metadata' },
  ];

  for (const item of thresholds) {
    const countRes = runDbQuery(`SELECT COUNT(*) as cnt FROM \`${item.table}\``);
    if (!countRes.success) {
      recordAssert(`Seed threshold for \`${item.table}\` (>= ${item.min})`, false, countRes.error);
      continue;
    }
    const actualCount = parseInt(countRes.rows[0].cnt, 10);
    const passed = actualCount >= item.min;
    recordAssert(
      `Seed count for \`${item.table}\` >= ${item.min} (found ${actualCount}) [${item.desc}]`,
      passed,
      passed ? '' : `Found ${actualCount} records, required at least ${item.min}`
    );
  }
}

// ============================================================================
// SUITE 3: SANCTUM API AUTHENTICATION ACROSS ALL 6 ROLES
// ============================================================================
const demoTokens = {};

async function runSuite3_SanctumAuthentication() {
  startSuite('Test 3: Sanctum API Authentication Across All 6 Roles');

  const demoAccounts = [
    { role: 'super_admin', email: 'admin@raseeltravels.com.kw', label: 'Super Admin' },
    { role: 'operations_manager', email: 'operations@raseeltravels.com.kw', label: 'Operations Manager' },
    { role: 'booking_agent', email: 'reservations@raseeltravels.com.kw', label: 'Booking Agent' },
    { role: 'content_editor', email: 'content@raseeltravels.com.kw', label: 'Content Editor' },
    { role: 'seo_specialist', email: 'seo@raseeltravels.com.kw', label: 'SEO Specialist' },
    { role: 'customer', email: 'client@alofoktravel.com', label: 'Customer (B2B Agent)' },
  ];

  for (const acc of demoAccounts) {
    // 3.1: Login test
    const loginRes = await apiRequest('/api/v1/auth/login', {
      method: 'POST',
      body: {
        email: acc.email,
        password: 'password123',
      },
    });

    const loginSuccess = loginRes.status === 200 && (loginRes.data?.data?.token || loginRes.data?.token);
    const token = loginRes.data?.data?.token || loginRes.data?.token;
    if (token) {
      demoTokens[acc.role] = token;
    }

    recordAssert(
      `Login for ${acc.label} (${acc.email}) -> HTTP 200 and Bearer token returned`,
      loginSuccess,
      `Status: ${loginRes.status}, Response: ${JSON.stringify(loginRes.data)}`
    );

    // 3.2: Verify GET /api/v1/auth/me returns corresponding role
    if (token) {
      const meRes = await apiRequest('/api/v1/auth/me', {
        method: 'GET',
        token,
      });

      const user = meRes.data?.data?.user || meRes.data?.data || meRes.data?.user;
      const roleMatches = meRes.status === 200 && user && user.role === acc.role;

      recordAssert(
        `Verify /api/v1/auth/me for ${acc.label} returns authenticated user role = '${acc.role}'`,
        roleMatches,
        `Status: ${meRes.status}, Role in response: ${user?.role || 'none'}`
      );

      // Extra check for Customer linked agent
      if (acc.role === 'customer') {
        const agent = user?.agent || meRes.data?.data?.agent;
        const hasAgent = Boolean(agent && (agent.commission_rate !== undefined || agent.agent_code));
        recordAssert(
          `Customer account includes linked B2B agent profile (commission_rate: ${agent?.commission_rate || 'N/A'}%)`,
          hasAgent,
          `Agent object: ${JSON.stringify(agent)}`
        );
      }
    } else {
      recordAssert(`Verify /api/v1/auth/me for ${acc.label}`, false, 'Skipped due to failed login');
    }
  }

  // 3.3: Invalid credentials boundary test
  const badLoginRes = await apiRequest('/api/v1/auth/login', {
    method: 'POST',
    body: {
      email: 'admin@raseeltravels.com.kw',
      password: 'wrongpassword',
    },
  });

  const rejected = badLoginRes.status === 401 || badLoginRes.status === 422;
  recordAssert(
    'Invalid credentials rejection (POST /auth/login with wrongpassword -> HTTP 401 or 422)',
    rejected,
    `Status received: ${badLoginRes.status}`
  );
}

// ============================================================================
// SUITE 4: COMPREHENSIVE RBAC AUTHORIZATION & REJECTION MATRIX
// ============================================================================
async function runSuite4_RbacMatrix() {
  startSuite('Test 4: Comprehensive RBAC Authorization & Rejection Matrix (403 Isolation)');

  // Helper to assert status code
  async function testEndpoint(role, endpoint, method, expectedStatus, testDescription) {
    const token = demoTokens[role];
    if (!token) {
      recordAssert(`${testDescription} [${role}]`, false, `No token available for role ${role}`);
      return;
    }

    const res = await apiRequest(endpoint, { method, token });
    const passed = res.status === expectedStatus;
    recordAssert(
      `${testDescription} [Role: ${role} -> ${method} ${endpoint}] Expected: ${expectedStatus}, Got: ${res.status}`,
      passed,
      `Status: ${res.status}, Message: ${res.data?.message || JSON.stringify(res.data)}`
    );
  }

  console.log(`\n${C.bold}--- 4.1: Super Admin (Unrestricted Access) ---${C.reset}`);
  await testEndpoint('super_admin', '/api/v1/admin/analytics', 'GET', 200, 'Super Admin access analytics');
  await testEndpoint('super_admin', '/api/v1/admin/bookings', 'GET', 200, 'Super Admin access bookings');
  await testEndpoint('super_admin', '/api/v1/admin/b2b-agents', 'GET', 200, 'Super Admin access B2B agents');
  await testEndpoint('super_admin', '/api/v1/admin/packages', 'GET', 200, 'Super Admin access packages');
  await testEndpoint('super_admin', '/api/v1/admin/destinations', 'GET', 200, 'Super Admin access destinations');
  await testEndpoint('super_admin', '/api/v1/admin/seo', 'GET', 200, 'Super Admin access SEO settings');
  await testEndpoint('super_admin', '/api/v1/admin/users', 'GET', 200, 'Super Admin access user management');

  console.log(`\n${C.bold}--- 4.2: Operations Manager (Operations vs System Rejections) ---${C.reset}`);
  await testEndpoint('operations_manager', '/api/v1/admin/bookings', 'GET', 200, 'Operations Manager access bookings');
  await testEndpoint('operations_manager', '/api/v1/admin/b2b-agents', 'GET', 200, 'Operations Manager access B2B agents');
  await testEndpoint('operations_manager', '/api/v1/admin/packages', 'GET', 200, 'Operations Manager access packages');
  await testEndpoint('operations_manager', '/api/v1/admin/users', 'GET', 403, 'Operations Manager rejected from user management');
  await testEndpoint('operations_manager', '/api/v1/admin/seo', 'GET', 403, 'Operations Manager rejected from global SEO');

  console.log(`\n${C.bold}--- 4.3: Booking Agent (Reservations Only vs Package/Finance Rejections) ---${C.reset}`);
  await testEndpoint('booking_agent', '/api/v1/admin/bookings', 'GET', 200, 'Booking Agent access bookings');
  await testEndpoint('booking_agent', '/api/v1/admin/packages', 'POST', 403, 'Booking Agent rejected from creating packages');
  await testEndpoint('booking_agent', '/api/v1/admin/b2b-agents', 'GET', 403, 'Booking Agent rejected from B2B agents');
  await testEndpoint('booking_agent', '/api/v1/admin/users', 'GET', 403, 'Booking Agent rejected from users');
  await testEndpoint('booking_agent', '/api/v1/admin/seo', 'GET', 403, 'Booking Agent rejected from SEO');

  console.log(`\n${C.bold}--- 4.4: Content Editor (Catalog vs Bookings/Finance Rejections) ---${C.reset}`);
  await testEndpoint('content_editor', '/api/v1/admin/packages', 'GET', 200, 'Content Editor access packages');
  await testEndpoint('content_editor', '/api/v1/admin/destinations', 'GET', 200, 'Content Editor access destinations');
  await testEndpoint('content_editor', '/api/v1/admin/blog-posts', 'GET', 200, 'Content Editor access blog posts');
  await testEndpoint('content_editor', '/api/v1/admin/bookings', 'GET', 403, 'Content Editor rejected from bookings');
  await testEndpoint('content_editor', '/api/v1/admin/b2b-agents', 'GET', 403, 'Content Editor rejected from B2B agents');
  await testEndpoint('content_editor', '/api/v1/admin/users', 'GET', 403, 'Content Editor rejected from users');

  console.log(`\n${C.bold}--- 4.5: SEO Specialist (SEO Control vs Catalog/Bookings Rejections) ---${C.reset}`);
  await testEndpoint('seo_specialist', '/api/v1/admin/seo', 'GET', 200, 'SEO Specialist access SEO settings');
  await testEndpoint('seo_specialist', '/api/v1/admin/analytics', 'GET', 200, 'SEO Specialist access analytics');
  await testEndpoint('seo_specialist', '/api/v1/admin/packages', 'POST', 403, 'SEO Specialist rejected from package mutation');
  await testEndpoint('seo_specialist', '/api/v1/admin/bookings', 'GET', 403, 'SEO Specialist rejected from bookings');
  await testEndpoint('seo_specialist', '/api/v1/admin/b2b-agents', 'GET', 403, 'SEO Specialist rejected from B2B agents');

  console.log(`\n${C.bold}--- 4.6: Customer (Complete Admin Isolation & Portal Access) ---${C.reset}`);
  // Customer must be rejected from ALL admin endpoints
  await testEndpoint('customer', '/api/v1/admin/bookings', 'GET', 403, 'Customer rejected from Admin Bookings');
  await testEndpoint('customer', '/api/v1/admin/packages', 'GET', 403, 'Customer rejected from Admin Packages');
  await testEndpoint('customer', '/api/v1/admin/b2b-agents', 'GET', 403, 'Customer rejected from Admin B2B Agents');
  await testEndpoint('customer', '/api/v1/admin/analytics', 'GET', 403, 'Customer rejected from Admin Analytics');
  await testEndpoint('customer', '/api/v1/admin/seo', 'GET', 403, 'Customer rejected from Admin SEO');
  await testEndpoint('customer', '/api/v1/admin/users', 'GET', 403, 'Customer rejected from Admin Users');

  // Customer can access Customer self-service endpoints
  await testEndpoint('customer', '/api/v1/customer/profile', 'GET', 200, 'Customer accesses own profile');
  await testEndpoint('customer', '/api/v1/customer/wallet', 'GET', 200, 'Customer accesses own wallet');
  await testEndpoint('customer', '/api/v1/customer/bookings', 'GET', 200, 'Customer accesses own bookings');
}

// ============================================================================
// SUITE 5: CRUD OPERATIONS (PACKAGES, BOOKINGS, AGENT COMMISSION & WALLET)
// ============================================================================
async function runSuite5_CrudOperations() {
  startSuite('Test 5: Programmatic CRUD Operations & Financial Ledger Integrity');

  const adminToken = demoTokens['super_admin'];
  const customerToken = demoTokens['customer'];

  if (!adminToken) {
    recordAssert('Suite 5 CRUD Operations', false, 'super_admin token not available');
    return;
  }

  // --------------------------------------------------------------------------
  // 5.1: Package CRUD with Nested Itinerary Days
  // --------------------------------------------------------------------------
  console.log(`\n${C.bold}--- 5.1: Package CRUD with Itinerary ---${C.reset}`);
  const testPackageSlug = `test-tour-${Date.now()}`;
  const newPackagePayload = {
    title_ar: 'رحلة اختبار النظام الشاملة',
    title_en: 'Automated System Audit Tour',
    slug: testPackageSlug,
    destination_id: 1, // Egypt
    duration_days: 3,
    duration_nights: 2,
    price_kwd: 85.000,
    price_usd: 280.00,
    price_egp: 4900.00,
    b2b_discount_percent: 10.00,
    rating: 5.00,
    reviews_count: 0,
    featured: true,
    cover_image: 'https://images.unsplash.com/photo-1539635278303-d4002c07eae3?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80'
    ],
    overview_ar: 'نظرة عامة على رحلة التدقيق الآلي',
    overview_en: 'Automated audit tour overview',
    itinerary: [
      { day: 1, title_ar: 'اليوم الأول: الوصول والاستقبال', title_en: 'Day 1: Arrival & Meet', description_ar: 'استقبال في المطار', description_en: 'Airport arrival' },
      { day: 2, title_ar: 'اليوم الثاني: جولة بحرية', title_en: 'Day 2: Sea Excursion', description_ar: 'رحلة باليخت الخاص', description_en: 'Private yacht trip' },
      { day: 3, title_ar: 'اليوم الثالث: مغادرة', title_en: 'Day 3: Departure', description_ar: 'توديع وتوصيل للمطار', description_en: 'Airport transfer' }
    ]
  };

  const createPkgRes = await apiRequest('/api/v1/admin/packages', {
    method: 'POST',
    token: adminToken,
    body: newPackagePayload,
  });

  const pkgCreated = createPkgRes.status === 201 || (createPkgRes.status === 200 && createPkgRes.data?.success);
  const createdPkgId = createPkgRes.data?.data?.id || createPkgRes.data?.id;

  recordAssert(
    'Create package with nested itinerary (POST /api/v1/admin/packages -> HTTP 201 Created)',
    pkgCreated,
    `Status: ${createPkgRes.status}, ID: ${createdPkgId}, Response: ${JSON.stringify(createPkgRes.data)}`
  );

  if (createdPkgId) {
    // Read Public Package
    const getPkgRes = await apiRequest(`/api/v1/packages/${testPackageSlug}`, { method: 'GET' });
    const pkgFound = getPkgRes.status === 200;
    const pkgData = getPkgRes.data?.data || getPkgRes.data;
    const itineraryCount = Array.isArray(pkgData?.itinerary) ? pkgData.itinerary.length : 0;
    
    recordAssert(
      `Public fetch created package (GET /api/v1/packages/${testPackageSlug}) -> HTTP 200 & itinerary days returned (${itineraryCount} days)`,
      pkgFound && itineraryCount >= 3,
      `Status: ${getPkgRes.status}, Itinerary count: ${itineraryCount}`
    );

    // Update Package
    const updatePkgRes = await apiRequest(`/api/v1/admin/packages/${createdPkgId}`, {
      method: 'PUT',
      token: adminToken,
      body: {
        ...newPackagePayload,
        price_kwd: 95.000,
        title_ar: 'رحلة اختبار النظام الشاملة (محدث)',
      },
    });

    const updateSuccess = updatePkgRes.status === 200 && (updatePkgRes.data?.success || updatePkgRes.ok);
    recordAssert(
      `Update package price to 95.000 KWD (PUT /api/v1/admin/packages/${createdPkgId}) -> HTTP 200`,
      updateSuccess,
      `Status: ${updatePkgRes.status}`
    );

    // Cascade Delete Package
    const delPkgRes = await apiRequest(`/api/v1/admin/packages/${createdPkgId}`, {
      method: 'DELETE',
      token: adminToken,
    });

    const delSuccess = delPkgRes.status === 200 || delPkgRes.status === 204;
    recordAssert(
      `Delete test package and cascade itinerary (DELETE /api/v1/admin/packages/${createdPkgId}) -> HTTP 200/204`,
      delSuccess,
      `Status: ${delPkgRes.status}`
    );
  }

  // --------------------------------------------------------------------------
  // 5.2: Booking Status Update
  // --------------------------------------------------------------------------
  console.log(`\n${C.bold}--- 5.2: Booking Status Management ---${C.reset}`);
  const updateBookingRes = await apiRequest('/api/v1/admin/bookings/1', {
    method: 'PUT',
    token: adminToken,
    body: {
      status: 'مؤكد',
      notes: 'تم التأكيد وتوثيق السداد عبر الفحص الآلي E2E',
    },
  });

  const bookingUpdated = updateBookingRes.status === 200;
  recordAssert(
    'Update booking status (PUT /api/v1/admin/bookings/1 to status: "مؤكد") -> HTTP 200',
    bookingUpdated,
    `Status: ${updateBookingRes.status}, Response: ${JSON.stringify(updateBookingRes.data)}`
  );

  // --------------------------------------------------------------------------
  // 5.3: B2B Agent Commission Rate Adjustment
  // --------------------------------------------------------------------------
  console.log(`\n${C.bold}--- 5.3: B2B Agent Commission & Wallet Adjustment ---${C.reset}`);
  
  // Try PATCH or PUT for commission adjustment
  let commRes = await apiRequest('/api/v1/admin/b2b-agents/1/commission', {
    method: 'PATCH',
    token: adminToken,
    body: { commission_rate: 18.00 },
  });

  if (commRes.status === 405 || commRes.status === 404) {
    commRes = await apiRequest('/api/v1/admin/b2b-agents/1', {
      method: 'PUT',
      token: adminToken,
      body: { commission_rate: 18.00 },
    });
  }

  const commUpdated = commRes.status === 200;
  recordAssert(
    'Adjust B2B Agent AGT-901 commission rate to 18.00% -> HTTP 200',
    commUpdated,
    `Status: ${commRes.status}, Response: ${JSON.stringify(commRes.data)}`
  );

  // --------------------------------------------------------------------------
  // 5.4: B2B Agent Wallet Top-Up & Transaction Ledger Entry
  // --------------------------------------------------------------------------
  const walletTopupRes = await apiRequest('/api/v1/admin/b2b-agents/1/wallet', {
    method: 'POST',
    token: adminToken,
    body: {
      amount: 200.000,
      type: 'credit',
      description: 'E2E Automated Verification Audit Top-Up Deposit',
    },
  });

  const walletSuccess = walletTopupRes.status === 200 || walletTopupRes.status === 201;
  recordAssert(
    'B2B Agent wallet credit adjustment (POST /api/v1/admin/b2b-agents/1/wallet +200.000 KWD) -> HTTP 200/201',
    walletSuccess,
    `Status: ${walletTopupRes.status}, Response: ${JSON.stringify(walletTopupRes.data)}`
  );

  // Verify wallet transaction logged in database
  const txCheck = runDbQuery(`
    SELECT * FROM wallet_transactions 
    WHERE b2b_agent_id = 1 
    ORDER BY id DESC LIMIT 1
  `);

  const txFound = txCheck.success && txCheck.rows && txCheck.rows.length > 0;
  const latestTx = txFound ? txCheck.rows[0] : null;
  const isCredit = latestTx && (parseFloat(latestTx.amount_kwd) === 200 || latestTx.type === 'credit');

  recordAssert(
    'Auditable financial ledger transaction recorded in `wallet_transactions` table',
    txFound && isCredit,
    `Latest Transaction: ${JSON.stringify(latestTx)}`
  );
}

// ============================================================================
// MAIN EXECUTION ORCHESTRATION & REPORT
// ============================================================================
async function main() {
  const startTime = Date.now();
  console.log(`${C.bold}${C.magenta}`);
  console.log(`╔══════════════════════════════════════════════════════════════════════╗`);
  console.log(`║          RASEEL TRAVELS - MASTER SYSTEM AUDIT & E2E HARNESS          ║`);
  console.log(`╚══════════════════════════════════════════════════════════════════════╝${C.reset}`);
  console.log(`${C.dim}Timestamp: ${new Date().toISOString()}${C.reset}`);
  console.log(`${C.dim}Node Version: ${process.version} | API Target: ${API_BASE_URL}${C.reset}`);
  console.log(`${C.dim}Database: ${dbConfig.database}@${dbConfig.host}:${dbConfig.port}${C.reset}\n`);

  try {
    // 1. Run Database schema & migrations check
    await runSuite1_DatabaseAndMigrations();

    // 2. Run Database record counts check
    await runSuite2_RecordCounts();

    // 3. Ensure API server is available before HTTP suites
    await ensureServerRunning();

    // 4. Run Sanctum Authentication across all 6 roles
    await runSuite3_SanctumAuthentication();

    // 5. Run Comprehensive RBAC Matrix across all 6 roles
    await runSuite4_RbacMatrix();

    // 6. Run CRUD operations on Packages, Bookings, Agent Commission & Wallet
    await runSuite5_CrudOperations();

  } catch (err) {
    console.error(`\n${C.bgRed}${C.white} FATAL ERROR IN VERIFICATION HARNESS: ${err.message} ${C.reset}`);
    console.error(err.stack);
  } finally {
    if (spawnedServer) {
      try {
        spawnedServer.kill();
      } catch (e) {
        // ignore
      }
    }
  }

  const durationSec = ((Date.now() - startTime) / 1000).toFixed(2);

  // Print Summary
  console.log(`\n${C.bold}${C.white}======================================================================${C.reset}`);
  console.log(`${C.bold}${C.white}                       FINAL VERIFICATION SUMMARY                     ${C.reset}`);
  console.log(`${C.bold}${C.white}======================================================================${C.reset}`);
  
  for (const s of stats.suites) {
    const icon = s.failed === 0 ? `${C.green}PASS${C.reset}` : `${C.red}FAIL${C.reset}`;
    console.log(`  [${icon}] ${s.name}: ${C.green}${s.passed} passed${C.reset}, ${s.failed > 0 ? C.red : C.dim}${s.failed} failed${C.reset}`);
  }

  console.log(`----------------------------------------------------------------------`);
  console.log(`Total Assertions Evaluated : ${C.bold}${stats.total}${C.reset}`);
  console.log(`Passed Assertions          : ${C.green}${C.bold}${stats.passed}${C.reset}`);
  console.log(`Failed Assertions          : ${stats.failed > 0 ? C.red : C.dim}${C.bold}${stats.failed}${C.reset}`);
  console.log(`Execution Time             : ${durationSec}s`);
  console.log(`======================================================================`);

  if (stats.failed === 0 && stats.total > 0) {
    console.log(`\n${C.bgGreen}${C.bold}${C.white}  >>> ALL SYSTEM VERIFICATION CHECKS PASSED (100%) <<<  ${C.reset}\n`);
    process.exit(0);
  } else {
    console.log(`\n${C.bgRed}${C.bold}${C.white}  >>> SYSTEM AUDIT FAILED WITH ${stats.failed} FAILING ASSERTIONS <<<  ${C.reset}\n`);
    process.exit(1);
  }
}

main();
