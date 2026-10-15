#!/usr/bin/env node
/**
 * ============================================================================
 * RASEEL TRAVELS - EMPIRICAL CHALLENGER STRESS HARNESS (MILESTONE 3)
 * ============================================================================
 * Role: EMPIRICAL CHALLENGER (critic, specialist)
 * Agent: challenger_m3_1
 * 
 * Verifies:
 * 1. Package creation with nested itinerary days via API and DB persistence
 * 2. B2B Agent commission update and wallet adjustment (with edge cases)
 * 3. Validation errors on malformed payloads (HTTP 422 Unprocessable Entity)
 * 4. RBAC isolation on administrative mutation endpoints (HTTP 403 Forbidden)
 * 5. Direct MySQL/PDO database consistency assertions (oracle check)
 * ============================================================================
 */

import { spawn, spawnSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const BACKEND_DIR = resolve(__dirname, '..');
const ENV_FILE = resolve(BACKEND_DIR, '.env');

const API_BASE_URL = process.env.API_URL || 'http://127.0.0.1:8000';
let spawnedServer = null;

// Read database configuration
const dbConfig = {
  host: '127.0.0.1',
  port: '3306',
  database: 'raseel_travels',
  username: 'root',
  password: '',
};

if (existsSync(ENV_FILE)) {
  try {
    const envContent = readFileSync(ENV_FILE, 'utf8');
    for (const line of envContent.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const m = trimmed.match(/^([^=]+)=(.*)$/);
      if (m) {
        const key = m[1].trim();
        let val = m[2].trim().replace(/^['"]|['"]$/g, '');
        if (key === 'DB_HOST') dbConfig.host = val;
        if (key === 'DB_PORT') dbConfig.port = val;
        if (key === 'DB_DATABASE') dbConfig.database = val;
        if (key === 'DB_USERNAME') dbConfig.username = val;
        if (key === 'DB_PASSWORD') dbConfig.password = val;
      }
    }
  } catch (err) {}
}

/**
 * Execute native PDO SQL query
 */
function queryDb(sql) {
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
    const stdout = (res.stdout || '').trim();
    return JSON.parse(stdout);
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// Stats tracker
let totalAsserts = 0;
let passedAsserts = 0;
let failedAsserts = 0;

function assert(condition, testName, detail = '') {
  totalAsserts++;
  if (condition) {
    passedAsserts++;
    console.log(`  \x1b[32m✓\x1b[0m ${testName}`);
  } else {
    failedAsserts++;
    console.log(`  \x1b[31m✗ FAIL:\x1b[0m ${testName}`);
    if (detail) {
      console.log(`    \x1b[33m↳ Detail:\x1b[0m ${detail}`);
    }
  }
}

async function request(endpoint, { method = 'GET', token = null, headers = {}, body = null } = {}) {
  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : '/' + endpoint}`;
  const reqHeaders = {
    'Accept': 'application/json',
    ...headers,
  };
  if (body) reqHeaders['Content-Type'] = 'application/json';
  if (token) reqHeaders['Authorization'] = `Bearer ${token}`;

  try {
    const res = await fetch(url, {
      method,
      headers: reqHeaders,
      body: body ? JSON.stringify(body) : undefined,
    });
    let data = null;
    const text = await res.text();
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }
    return { status: res.status, headers: res.headers, data };
  } catch (err) {
    return { status: 0, error: err.message, data: null };
  }
}

async function loginUser(email, password = 'password123') {
  const res = await request('/api/v1/auth/login', {
    method: 'POST',
    body: { email, password },
  });
  if (res.status === 200 && res.data?.token) {
    return res.data.token;
  }
  throw new Error(`Failed to log in as ${email}: ${JSON.stringify(res.data)}`);
}

async function ensureServer() {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/destinations`, { method: 'GET', signal: AbortSignal.timeout(2000) });
      if (res.status !== undefined) return true;
    } catch {}
  }

  console.log(`Starting background Laravel server on ${API_BASE_URL}...`);
  spawnedServer = spawn('php', ['artisan', 'serve', '--port=8000'], {
    cwd: BACKEND_DIR,
    stdio: 'ignore',
  });

  for (let i = 0; i < 20; i++) {
    await new Promise(r => setTimeout(r, 500));
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/destinations`, { method: 'GET', signal: AbortSignal.timeout(2000) });
      if (res.status !== undefined) {
        console.log(`Server started successfully.`);
        return true;
      }
    } catch {}
  }
  throw new Error('Failed to start artisan serve');
}

function cleanup() {
  if (spawnedServer) {
    try { spawnedServer.kill(); } catch {}
  }
}
process.on('exit', cleanup);
process.on('SIGINT', () => { cleanup(); process.exit(1); });
process.on('SIGTERM', () => { cleanup(); process.exit(1); });

async function runEmpiricalHarness() {
  console.log('\n\x1b[1m\x1b[36m======================================================================\x1b[0m');
  console.log('\x1b[1m\x1b[36m RASEEL TRAVELS - EMPIRICAL CHALLENGER VERIFICATION HARNESS (M3) \x1b[0m');
  console.log('\x1b[1m\x1b[36m======================================================================\x1b[0m\n');

  await ensureServer();

  // Obtain authentication tokens for test roles
  console.log('\x1b[1m[Phase 0: Authenticating Test Roles]\x1b[0m');
  const adminToken = await loginUser('admin@raseeltravels.com.kw');
  const opsToken = await loginUser('operations@raseeltravels.com.kw');
  const bookingToken = await loginUser('reservations@raseeltravels.com.kw');
  const contentToken = await loginUser('content@raseeltravels.com.kw');
  const customerToken = await loginUser('client@alofoktravel.com');
  console.log('  \x1b[32m✓\x1b[0m Authenticated Super Admin, Operations, Booking Agent, Content Editor, and Customer\n');

  // ============================================================================
  // TEST SUITE 1: PACKAGE CREATION WITH NESTED ITINERARY & DB PERSISTENCE
  // ============================================================================
  console.log('\x1b[1m\x1b[35m--- Suite 1: Package Creation, Nested Itinerary & Database Persistence ---\x1b[0m');
  const testSlug = `expedition-challenger-${Date.now()}`;
  let createdPackageId = null;

  // 1.1 RBAC rejection: Unauthorized role cannot create packages
  const custPkgRes = await request('/api/v1/admin/packages', {
    method: 'POST',
    token: customerToken,
    body: { title_ar: 'اختبار', title_en: 'Test' },
  });
  assert(custPkgRes.status === 403, 'RBAC Rejection: Customer role blocked from package creation (HTTP 403)', `Got ${custPkgRes.status}`);

  const bookingPkgRes = await request('/api/v1/admin/packages', {
    method: 'POST',
    token: bookingToken,
    body: { title_ar: 'اختبار', title_en: 'Test' },
  });
  assert(bookingPkgRes.status === 403, 'RBAC Rejection: Booking Agent blocked from package creation (HTTP 403)', `Got ${bookingPkgRes.status}`);

  // 1.2 Valid Package Creation with 4 Itinerary Days
  const pkgPayload = {
    title_ar: 'رحلة المغامرة الساحرة عبر البوسفور',
    title_en: 'Enchanting Bosphorus Adventure',
    slug: testSlug,
    destination_id: 1,
    duration_days: 4,
    duration_nights: 3,
    price_kwd: 320.000,
    price_usd: 1050.00,
    price_egp: 49600.00,
    b2b_discount_percent: 12.50,
    rating: 4.90,
    reviews_count: 14,
    badge_ar: 'الأكثر طلباً',
    badge_en: 'Most Popular',
    featured: true,
    cover_image: '/images/packages/bosphorus-adventure.jpg',
    gallery: [
      '/images/packages/bosphorus-1.jpg',
      '/images/packages/bosphorus-2.jpg'
    ],
    overview_ar: 'رحلة سياحية متكاملة في قلب إسطنبول مع إقامة فاخرة وجولات سياحية خاصة.',
    overview_en: 'Comprehensive tour in Istanbul featuring 5-star hotel and private cruises.',
    included: ['تذاكر الطيران', 'فندق 5 نجوم', 'إفطار يومي'],
    excluded: ['المصاريف الشخصية', 'التأشيرة'],
    itinerary: [
      {
        day: 1,
        title_ar: 'الاستقبال والوصول الفاخر',
        title_en: 'VIP Arrival & Check-in',
        description_ar: 'الاستقبال في المطار والتوصيل لمنتجع البوسفور.',
        description_en: 'Airport reception and private transfer to Bosphorus resort.'
      },
      {
        day: 2,
        title_ar: 'جولة المعالم التاريخية',
        title_en: 'Historic Sultanahmet Tour',
        description_ar: 'زيارة آيا صوفيا والمسجد الأزرق وقصر توبكابي.',
        description_en: 'Guided walking tour of Hagia Sophia and Topkapi Palace.'
      },
      {
        day: 3,
        title_ar: 'رحلة اليخت الخاصة في البوسفور',
        title_en: 'Private Bosphorus Yacht Cruise',
        description_ar: 'إبحار خاص عند الغروب مع وجبة عشاء فاخرة.',
        description_en: 'Sunset yacht charter with traditional dinner on board.'
      },
      {
        day: 4,
        title_ar: 'التسوق والتوديع',
        title_en: 'Grand Bazaar & Airport Departure',
        description_ar: 'وقت حر في البازار الكبير والتوصيل للمطار.',
        description_en: 'Leisure at Grand Bazaar followed by private transfer.'
      }
    ]
  };

  const createPkgRes = await request('/api/v1/admin/packages', {
    method: 'POST',
    token: adminToken,
    body: pkgPayload,
  });

  assert(createPkgRes.status === 201, 'POST /api/v1/admin/packages returns HTTP 201 Created', `Got ${createPkgRes.status}: ${JSON.stringify(createPkgRes.data)}`);
  assert(createPkgRes.data?.success === true, 'Response JSON contains success: true');
  createdPackageId = createPkgRes.data?.data?.id || createPkgRes.data?.id;
  assert(Boolean(createdPackageId), `Package ID returned (${createdPackageId})`);

  // Verify response Resource mapping
  const returnedData = createPkgRes.data?.data || {};
  assert(returnedData.title?.ar === pkgPayload.title_ar, 'Localized title.ar matches payload');
  assert(returnedData.title?.en === pkgPayload.title_en, 'Localized title.en matches payload');
  assert(Array.isArray(returnedData.itinerary) && returnedData.itinerary.length === 4, 'Resource includes itinerary array of 4 items');
  assert(returnedData.itinerary?.[0]?.day === 1 && returnedData.itinerary?.[0]?.title?.en === 'VIP Arrival & Check-in', 'Itinerary day 1 fields correctly mapped in resource');

  // 1.3 Direct MySQL Database Oracle Verification
  const dbPkgCheck = queryDb(`SELECT * FROM packages WHERE id = ${createdPackageId}`);
  assert(dbPkgCheck.success && dbPkgCheck.rows?.length === 1, 'Database Oracle: Row exists in `packages` table');
  const dbPkg = dbPkgCheck.rows[0];
  assert(dbPkg.slug === testSlug, `DB packages.slug matches '${testSlug}'`);
  assert(parseFloat(dbPkg.price_kwd) === 320.0, `DB packages.price_kwd is 320.000 (Got ${dbPkg.price_kwd})`);
  assert(parseInt(dbPkg.duration_days) === 4, `DB packages.duration_days is 4`);

  const dbItineraryCheck = queryDb(`SELECT * FROM package_itinerary_days WHERE package_id = ${createdPackageId} ORDER BY day ASC`);
  assert(dbItineraryCheck.success && dbItineraryCheck.rows?.length === 4, 'Database Oracle: Exactly 4 rows persisted in `package_itinerary_days`');
  const days = dbItineraryCheck.rows || [];
  assert(days[0]?.day == 1 && days[0]?.title_en === 'VIP Arrival & Check-in', 'DB itinerary day 1 title_en matches exactly');
  assert(days[3]?.day == 4 && days[3]?.title_en === 'Grand Bazaar & Airport Departure', 'DB itinerary day 4 title_en matches exactly');

  // 1.4 Public Catalog API Verification
  const publicPkgRes = await request(`/api/v1/packages/${testSlug}`);
  assert(publicPkgRes.status === 200, `Public GET /api/v1/packages/${testSlug} returns HTTP 200`);
  assert(publicPkgRes.data?.data?.itinerary?.length === 4, 'Public resource includes complete 4-day itinerary');

  // 1.5 Package Update & Itinerary Synchronization
  const updatePayload = {
    ...pkgPayload,
    price_kwd: 350.000,
    duration_days: 2,
    duration_nights: 1,
    itinerary: [
      {
        day: 1,
        title_ar: 'اليوم الأول المحدث',
        title_en: 'Updated Day One',
        description_ar: 'وصف اليوم الأول المحدث',
        description_en: 'Updated description day 1'
      },
      {
        day: 2,
        title_ar: 'اليوم الثاني المحدث',
        title_en: 'Updated Day Two',
        description_ar: 'وصف اليوم الثاني المحدث',
        description_en: 'Updated description day 2'
      }
    ]
  };

  const updatePkgRes = await request(`/api/v1/admin/packages/${createdPackageId}`, {
    method: 'PUT',
    token: contentToken, // Verify Content Editor can update packages
    body: updatePayload,
  });
  assert(updatePkgRes.status === 200, 'Content Editor PUT /api/v1/admin/packages/{id} returns HTTP 200', `Got ${updatePkgRes.status}`);

  // Direct MySQL verify update & itinerary replacement
  const dbUpdatedItinerary = queryDb(`SELECT * FROM package_itinerary_days WHERE package_id = ${createdPackageId} ORDER BY day ASC`);
  assert(dbUpdatedItinerary.rows?.length === 2, `DB itinerary days synchronized to 2 rows (old 4 pruned, got ${dbUpdatedItinerary.rows?.length})`);
  assert(dbUpdatedItinerary.rows?.[0]?.title_en === 'Updated Day One', 'DB itinerary day 1 title updated');

  // 1.6 Package Deletion & Cascading Foreign Key Integrity
  const delPkgRes = await request(`/api/v1/admin/packages/${createdPackageId}`, {
    method: 'DELETE',
    token: adminToken,
  });
  assert(delPkgRes.status === 200 || delPkgRes.status === 204, 'DELETE /api/v1/admin/packages/{id} returns 200/204');

  const dbDelPkg = queryDb(`SELECT * FROM packages WHERE id = ${createdPackageId}`);
  assert(dbDelPkg.rows?.length === 0, 'DB Oracle: Package row removed from `packages` table');
  const dbDelItinerary = queryDb(`SELECT * FROM package_itinerary_days WHERE package_id = ${createdPackageId}`);
  assert(dbDelItinerary.rows?.length === 0, 'DB Oracle: Cascading delete verified, 0 orphaned itinerary rows');

  // ============================================================================
  // TEST SUITE 2: B2B AGENT COMMISSION UPDATE & WALLET ADJUSTMENT
  // ============================================================================
  console.log('\n\x1b[1m\x1b[35m--- Suite 2: B2B Agent Commission & Wallet Adjustment Stress Tests ---\x1b[0m');
  
  // Register temporary test B2B agent
  const agentPayload = {
    company_name: 'Adversarial Tour Operators Ltd',
    contact_person: 'Mr. Stress Tester',
    email: `tester_${Date.now()}@adversarialtours.kw`,
    phone: '+96598765432',
    country: 'الكويت',
    city: 'مدينة الكويت',
    license_number: `LIC-ADV-${Date.now()}`,
    tier: 'ذهبي',
    commission_rate: 15.00,
    wallet_balance_kwd: 400.000,
    status: 'معتمد'
  };

  const createAgentRes = await request('/api/v1/admin/b2b-agents', {
    method: 'POST',
    token: adminToken,
    body: agentPayload,
  });
  assert(createAgentRes.status === 201, 'POST /api/v1/admin/b2b-agents creates agent (HTTP 201)', `Got ${createAgentRes.status}`);
  const testAgentId = createAgentRes.data?.data?.id;
  assert(Boolean(testAgentId), `Test agent ID created (${testAgentId})`);

  // 2.1 RBAC Rejections on Financial/Commission Endpoints
  const contentCommRes = await request(`/api/v1/admin/b2b-agents/${testAgentId}/commission`, {
    method: 'PUT',
    token: contentToken,
    body: { commission_rate: 20.0 },
  });
  assert(contentCommRes.status === 403, 'RBAC Rejection: Content Editor blocked from commission update (HTTP 403)');

  const bookingWalletRes = await request(`/api/v1/admin/b2b-agents/${testAgentId}/wallet`, {
    method: 'POST',
    token: bookingToken,
    body: { amount: 100, type: 'credit' },
  });
  assert(bookingWalletRes.status === 403, 'RBAC Rejection: Booking Agent blocked from wallet adjustment (HTTP 403)');

  // 2.2 Operations Manager & Super Admin commission updates
  const opsCommRes = await request(`/api/v1/admin/b2b-agents/${testAgentId}/commission`, {
    method: 'PUT',
    token: opsToken,
    body: { commission_rate: 22.50 },
  });
  assert(opsCommRes.status === 200, 'Operations Manager PUT commission returns HTTP 200', `Status: ${opsCommRes.status}, Body: ${JSON.stringify(opsCommRes.data)}`);
  assert(opsCommRes.data?.commission_rate === 22.5 || opsCommRes.data?.data?.commission_rate === 22.5, 'Response confirms commission_rate: 22.5', `Body: ${JSON.stringify(opsCommRes.data)}`);

  const dbCommCheck = queryDb(`SELECT commission_rate FROM b2b_agents WHERE id = ${testAgentId}`);
  assert(parseFloat(dbCommCheck.rows?.[0]?.commission_rate) === 22.5, `DB Oracle: b2b_agents.commission_rate is 22.50 in database`, `DB: ${JSON.stringify(dbCommCheck)}`);

  // 2.3 Boundary Commission Rates (1% min, 60% max)
  const minCommRes = await request(`/api/v1/admin/b2b-agents/${testAgentId}/commission`, {
    method: 'PUT',
    token: adminToken,
    body: { commission_rate: 1.0 },
  });
  assert(minCommRes.status === 200, 'Min boundary commission rate (1.00%) accepted (HTTP 200)');

  const maxCommRes = await request(`/api/v1/admin/b2b-agents/${testAgentId}/commission`, {
    method: 'PUT',
    token: adminToken,
    body: { commission_rate: 60.0 },
  });
  assert(maxCommRes.status === 200, 'Max boundary commission rate (60.00%) accepted (HTTP 200)');

  // 2.4 Adversarial Commission Payloads (Must return 422)
  const zeroCommRes = await request(`/api/v1/admin/b2b-agents/${testAgentId}/commission`, {
    method: 'PUT',
    token: adminToken,
    body: { commission_rate: 0.0 },
  });
  assert(zeroCommRes.status === 422, 'Adversarial: commission_rate 0% rejected with HTTP 422');

  const negCommRes = await request(`/api/v1/admin/b2b-agents/${testAgentId}/commission`, {
    method: 'PUT',
    token: adminToken,
    body: { commission_rate: -10.0 },
  });
  assert(negCommRes.status === 422, 'Adversarial: negative commission (-10%) rejected with HTTP 422');

  const overCommRes = await request(`/api/v1/admin/b2b-agents/${testAgentId}/commission`, {
    method: 'PUT',
    token: adminToken,
    body: { commission_rate: 75.0 },
  });
  assert(overCommRes.status === 422, 'Adversarial: excessive commission (75%) rejected with HTTP 422');

  const strCommRes = await request(`/api/v1/admin/b2b-agents/${testAgentId}/commission`, {
    method: 'PUT',
    token: adminToken,
    body: { commission_rate: 'invalid_rate' },
  });
  assert(strCommRes.status === 422, 'Adversarial: string commission_rate rejected with HTTP 422');

  // 2.5 Wallet Credit Adjustment
  const creditRes = await request(`/api/v1/admin/b2b-agents/${testAgentId}/wallet`, {
    method: 'POST',
    token: opsToken,
    body: {
      amount: 150.000,
      type: 'credit',
      description: 'Challenger test deposit',
    },
  });
  assert(creditRes.status === 200, 'POST /api/v1/admin/b2b-agents/{id}/wallet credit returns HTTP 200', `Got ${creditRes.status}`);
  assert(parseFloat(creditRes.data?.wallet_balance_kwd) === 550.0, `Response shows updated balance: 550.000 KWD (initial 400 + 150)`);

  const dbWalletCredit = queryDb(`SELECT wallet_balance_kwd FROM b2b_agents WHERE id = ${testAgentId}`);
  assert(parseFloat(dbWalletCredit.rows?.[0]?.wallet_balance_kwd) === 550.0, 'DB Oracle: b2b_agents.wallet_balance_kwd is 550.000');

  const dbTxCredit = queryDb(`SELECT * FROM wallet_transactions WHERE b2b_agent_id = ${testAgentId} ORDER BY id DESC LIMIT 1`);
  assert(dbTxCredit.rows?.length === 1 && dbTxCredit.rows[0].type === 'credit' && parseFloat(dbTxCredit.rows[0].amount_kwd) === 150.0,
    'DB Oracle: Auditable wallet_transactions record created for credit');

  // 2.6 Wallet Debit Adjustment
  const debitRes = await request(`/api/v1/admin/b2b-agents/${testAgentId}/wallet`, {
    method: 'POST',
    token: adminToken,
    body: {
      amount: 50.000,
      type: 'debit',
      description: 'Challenger test withdrawal',
    },
  });
  assert(debitRes.status === 200, 'POST /api/v1/admin/b2b-agents/{id}/wallet debit returns HTTP 200');
  assert(parseFloat(debitRes.data?.wallet_balance_kwd) === 500.0, `Response shows updated balance: 500.000 KWD (550 - 50)`);

  const dbWalletDebit = queryDb(`SELECT wallet_balance_kwd FROM b2b_agents WHERE id = ${testAgentId}`);
  assert(parseFloat(dbWalletDebit.rows?.[0]?.wallet_balance_kwd) === 500.0, 'DB Oracle: b2b_agents.wallet_balance_kwd is 500.000 after debit');

  // 2.7 Adversarial Wallet Payloads (Must return 422)
  const negWalletRes = await request(`/api/v1/admin/b2b-agents/${testAgentId}/wallet`, {
    method: 'POST',
    token: adminToken,
    body: { amount: -25.0, type: 'credit' },
  });
  assert(negWalletRes.status === 422, 'Adversarial: negative wallet amount (-25) rejected with HTTP 422');

  const zeroWalletRes = await request(`/api/v1/admin/b2b-agents/${testAgentId}/wallet`, {
    method: 'POST',
    token: adminToken,
    body: { amount: 0.0, type: 'credit' },
  });
  assert(zeroWalletRes.status === 422, 'Adversarial: zero wallet amount rejected with HTTP 422');

  const invalidTypeRes = await request(`/api/v1/admin/b2b-agents/${testAgentId}/wallet`, {
    method: 'POST',
    token: adminToken,
    body: { amount: 50.0, type: 'unknown_type' },
  });
  assert(invalidTypeRes.status === 422, 'Adversarial: invalid type (unknown_type) rejected with HTTP 422');

  const missingAmountRes = await request(`/api/v1/admin/b2b-agents/${testAgentId}/wallet`, {
    method: 'POST',
    token: adminToken,
    body: { type: 'credit' },
  });
  assert(missingAmountRes.status === 422, 'Adversarial: missing amount rejected with HTTP 422');

  // 2.8 Clean teardown of test agent
  const delAgentRes = await request(`/api/v1/admin/b2b-agents/${testAgentId}`, {
    method: 'DELETE',
    token: adminToken,
  });
  assert(delAgentRes.status === 200 || delAgentRes.status === 204, 'Clean teardown: DELETE test agent returns 200/204');

  // ============================================================================
  // TEST SUITE 3: VALIDATION ERRORS ON MALFORMED PAYLOADS (422 AUDIT)
  // ============================================================================
  console.log('\n\x1b[1m\x1b[35m--- Suite 3: Malformed Payload Validation Rejections (HTTP 422) ---\x1b[0m');

  // 3.1 Empty Package Payload
  const emptyPkg = await request('/api/v1/admin/packages', {
    method: 'POST',
    token: adminToken,
    body: {},
  });
  assert(emptyPkg.status === 422, 'POST /packages with empty payload returns HTTP 422 Unprocessable Entity');
  assert(Boolean(emptyPkg.data?.errors?.title_ar), 'Validation error identifies missing title_ar');
  assert(Boolean(emptyPkg.data?.errors?.destination_id), 'Validation error identifies missing destination_id');
  assert(Boolean(emptyPkg.data?.errors?.price_kwd), 'Validation error identifies missing price_kwd');

  // 3.2 Non-existent foreign key in Package
  const badDestPkg = await request('/api/v1/admin/packages', {
    method: 'POST',
    token: adminToken,
    body: {
      title_ar: 'عنوان',
      title_en: 'Title',
      destination_id: 999999, // Foreign key violation
      duration_days: 3,
      duration_nights: 2,
      price_kwd: 100,
      cover_image: '/img.jpg',
    },
  });
  assert(badDestPkg.status === 422, 'POST /packages with non-existent destination_id returns HTTP 422');
  assert(Boolean(badDestPkg.data?.errors?.destination_id), 'Validation errors explicitly flag destination_id');

  // 3.3 Negative price in Package
  const negPricePkg = await request('/api/v1/admin/packages', {
    method: 'POST',
    token: adminToken,
    body: {
      title_ar: 'عنوان',
      title_en: 'Title',
      destination_id: 1,
      duration_days: 3,
      duration_nights: 2,
      price_kwd: -50,
      cover_image: '/img.jpg',
    },
  });
  assert(negPricePkg.status === 422, 'POST /packages with negative price_kwd returns HTTP 422');

  // 3.4 Empty Booking Payload
  const emptyBooking = await request('/api/v1/bookings', {
    method: 'POST',
    body: {},
  });
  assert(emptyBooking.status === 422, 'POST /bookings with empty payload returns HTTP 422 Unprocessable Entity');
  assert(Boolean(emptyBooking.data?.errors?.customer_name), 'Validation errors flag required customer_name');
  assert(Boolean(emptyBooking.data?.errors?.customer_phone), 'Validation errors flag required customer_phone');

  // 3.5 Malformed email in Booking
  const badEmailBooking = await request('/api/v1/bookings', {
    method: 'POST',
    body: {
      customer_name: 'Test Customer',
      customer_email: 'this-is-not-an-email',
      customer_phone: '+96590000000',
      guests_count: 2,
      travel_date: '2026-12-01',
    },
  });
  assert(badEmailBooking.status === 422, 'POST /bookings with invalid email returns HTTP 422');
  assert(Boolean(badEmailBooking.data?.errors?.customer_email), 'Validation error specifically flags customer_email format');

  // 3.6 Invalid guest count in Booking (0 or negative)
  const zeroGuestsBooking = await request('/api/v1/bookings', {
    method: 'POST',
    body: {
      customer_name: 'Test Customer',
      customer_email: 'test@customer.com',
      customer_phone: '+96590000000',
      guests_count: 0,
      travel_date: '2026-12-01',
    },
  });
  assert(zeroGuestsBooking.status === 422, 'POST /bookings with guests_count = 0 returns HTTP 422');

  // 3.7 Empty Destination Payload
  const emptyDest = await request('/api/v1/admin/destinations', {
    method: 'POST',
    token: adminToken,
    body: {},
  });
  assert(emptyDest.status === 422, 'POST /destinations with empty payload returns HTTP 422');
  assert(Boolean(emptyDest.data?.errors?.name_ar), 'Validation error flags name_ar');

  // 3.8 Empty SEO Settings Payload (PUT /api/v1/admin/seo/pages/home)
  const emptySeo = await request('/api/v1/admin/seo/pages/home', {
    method: 'PUT',
    token: adminToken,
    body: {},
  });
  assert(emptySeo.status === 422, 'PUT /seo/pages/home with empty payload returns HTTP 422', `Got ${emptySeo.status}`);
  assert(Boolean(emptySeo.data?.errors?.meta_title), 'Validation error flags required meta_title');
  assert(Boolean(emptySeo.data?.errors?.meta_description), 'Validation error flags required meta_description');

  // ============================================================================
  // SUMMARY REPORT
  // ============================================================================
  console.log('\n\x1b[1m\x1b[36m======================================================================\x1b[0m');
  console.log('\x1b[1m\x1b[36m CHALLENGER STRESS HARNESS EXECUTION SUMMARY \x1b[0m');
  console.log('\x1b[1m\x1b[36m======================================================================\x1b[0m');
  console.log(`Total Assertions Evaluated : ${totalAsserts}`);
  console.log(`Passed Assertions          : \x1b[32m${passedAsserts}\x1b[0m`);
  console.log(`Failed Assertions          : ${failedAsserts > 0 ? `\x1b[31m${failedAsserts}\x1b[0m` : '\x1b[32m0\x1b[0m'}`);
  console.log('----------------------------------------------------------------------');

  cleanup();

  if (failedAsserts === 0) {
    console.log('\n\x1b[1m\x1b[32m>>> ALL EMPIRICAL CHALLENGER ASSERTIONS PASSED (100%) <<<\x1b[0m\n');
    process.exit(0);
  } else {
    console.log('\n\x1b[1m\x1b[31m>>> CHALLENGER STRESS HARNESS DETECTED FAILURES <<<\x1b[0m\n');
    process.exit(1);
  }
}

runEmpiricalHarness().catch(err => {
  cleanup();
  console.error('\x1b[31mFatal error in challenger harness:\x1b[0m', err);
  process.exit(1);
});
