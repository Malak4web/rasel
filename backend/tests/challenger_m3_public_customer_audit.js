import { spawn } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const BACKEND_DIR = resolve(__dirname, '..');
const BASE_URL = process.env.API_URL || 'http://127.0.0.1:8000';

let spawnedServer = null;
const results = {
  total: 0,
  passed: 0,
  failed: 0,
  records: [],
};

function record(name, pass, detail = '') {
  results.total++;
  if (pass) {
    results.passed++;
    console.log(`  \x1b[32m✓\x1b[0m ${name}`);
  } else {
    results.failed++;
    console.log(`  \x1b[31m✗ FAIL:\x1b[0m ${name}`);
    if (detail) {
      console.log(`    \x1b[33m↳ ${detail}\x1b[0m`);
    }
  }
  results.records.push({ name, pass, detail });
}

async function request(endpoint, { method = 'GET', token = null, headers = {}, body = null } = {}) {
  const url = `${BASE_URL}${endpoint.startsWith('/') ? endpoint : '/' + endpoint}`;
  const reqHeaders = {
    'Accept': 'application/json',
    ...headers,
  };
  if (body) {
    reqHeaders['Content-Type'] = 'application/json';
  }
  if (token) {
    reqHeaders['Authorization'] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(url, {
      method,
      headers: reqHeaders,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(6000),
    });

    let json = null;
    const text = await res.text();
    try {
      json = JSON.parse(text);
    } catch {
      json = { rawText: text };
    }

    return { status: res.status, ok: res.ok, data: json };
  } catch (err) {
    return { status: 0, ok: false, error: err.message };
  }
}

async function ensureServer() {
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(`${BASE_URL}/api/v1/destinations`, { signal: AbortSignal.timeout(1500) });
      if (res.status !== undefined) return true;
    } catch {}
  }

  console.log('Spawning artisan serve on port 8000...');
  spawnedServer = spawn('php', ['artisan', 'serve', '--port=8000'], {
    cwd: BACKEND_DIR,
    stdio: 'ignore',
  });

  for (let i = 0; i < 20; i++) {
    await new Promise(r => setTimeout(r, 500));
    try {
      const res = await fetch(`${BASE_URL}/api/v1/destinations`, { signal: AbortSignal.timeout(1000) });
      if (res.status !== undefined) return true;
    } catch {}
  }
  return false;
}

async function loginUser(email, password = 'password123') {
  const res = await request('/api/v1/auth/login', {
    method: 'POST',
    body: { email, password },
  });
  const token = res.data?.data?.token || res.data?.token;
  if (!token) {
    throw new Error(`Login failed for ${email}: status ${res.status}`);
  }
  return token;
}

async function run() {
  console.log('\n======================================================================');
  console.log(' MASTER EMPIRICAL AUDIT: PUBLIC & CUSTOMER ENDPOINTS (CHALLENGER M3.2)');
  console.log('======================================================================');

  await ensureServer();

  // --------------------------------------------------------------------------
  // TEST SUITE 1: Public Catalog & Inquiries Endpoints
  // --------------------------------------------------------------------------
  console.log('\n--- 1. Public Catalog & Inquiries Endpoints ---');

  // 1.1 GET /api/v1/packages
  const resPackages = await request('/api/v1/packages');
  record(
    'GET /api/v1/packages -> HTTP 200 with JSON payload',
    resPackages.status === 200 && resPackages.data?.success === true,
    `Status: ${resPackages.status}`
  );
  const packagesList = resPackages.data?.data || [];
  record(
    'GET /api/v1/packages returns seeded packages array (>= 6)',
    Array.isArray(packagesList) && packagesList.length >= 6,
    `Count: ${packagesList.length}`
  );
  if (packagesList.length > 0) {
    const p = packagesList[0];
    record(
      'Packages transform bilingual titles { ar, en } and currency prices { kwd, usd, egp }',
      p.title && p.title.ar && p.title.en && p.price && typeof p.price.kwd === 'number',
      `title.ar: "${p.title?.ar}", price.kwd: ${p.price?.kwd}`
    );
  }

  // 1.2 GET /api/v1/destinations
  const resDest = await request('/api/v1/destinations');
  record(
    'GET /api/v1/destinations -> HTTP 200 with destinations array (>= 4)',
    resDest.status === 200 && Array.isArray(resDest.data?.data) && resDest.data.data.length >= 4,
    `Status: ${resDest.status}, Count: ${resDest.data?.data?.length}`
  );

  // 1.3 GET /api/v1/offers
  const resOffers = await request('/api/v1/offers');
  record(
    'GET /api/v1/offers -> HTTP 200 with offers array (>= 2)',
    resOffers.status === 200 && Array.isArray(resOffers.data?.data) && resOffers.data.data.length >= 2,
    `Status: ${resOffers.status}, Count: ${resOffers.data?.data?.length}`
  );

  // 1.4 GET /api/v1/blog-posts
  const resBlog = await request('/api/v1/blog-posts');
  record(
    'GET /api/v1/blog-posts -> HTTP 200 with posts array (>= 2)',
    resBlog.status === 200 && Array.isArray(resBlog.data?.data) && resBlog.data.data.length >= 2,
    `Status: ${resBlog.status}, Count: ${resBlog.data?.data?.length}`
  );

  // 1.5 GET /api/v1/reviews
  const resReviews = await request('/api/v1/reviews');
  record(
    'GET /api/v1/reviews -> HTTP 200 with approved reviews array (>= 3)',
    resReviews.status === 200 && Array.isArray(resReviews.data?.data) && resReviews.data.data.length >= 3,
    `Status: ${resReviews.status}, Count: ${resReviews.data?.data?.length}`
  );

  // 1.6 GET /api/v1/faqs
  const resFaqs = await request('/api/v1/faqs');
  record(
    'GET /api/v1/faqs -> HTTP 200 with FAQ array (>= 5)',
    resFaqs.status === 200 && Array.isArray(resFaqs.data?.data) && resFaqs.data.data.length >= 5,
    `Status: ${resFaqs.status}, Count: ${resFaqs.data?.data?.length}`
  );

  // 1.7 GET /api/v1/seo-settings (Testing exact route requested in dispatch)
  const resSeoSettings = await request('/api/v1/seo-settings');
  record(
    'GET /api/v1/seo-settings route availability',
    resSeoSettings.status === 200,
    `Status: ${resSeoSettings.status} (Route missing in api.php; returns 404)`
  );

  // 1.8 Check alternate implemented SEO route: GET /api/v1/seo/{identifier}
  const resSeoHome = await request('/api/v1/seo/home');
  record(
    'GET /api/v1/seo/home (implemented alternative page SEO) -> HTTP 200',
    resSeoHome.status === 200 && resSeoHome.data?.data?.page_identifier === 'home',
    `Status: ${resSeoHome.status}, identifier: ${resSeoHome.data?.data?.page_identifier}`
  );

  // --------------------------------------------------------------------------
  // TEST SUITE 2: Customer B2B Profile & Live Dynamic Balance
  // --------------------------------------------------------------------------
  console.log('\n--- 2. Customer B2B Profile & Live Balance / Commission ---');

  const customerToken = await loginUser('client@alofoktravel.com');
  const adminToken = await loginUser('admin@raseeltravels.com.kw');

  const resB2bProfile = await request('/api/v1/customer/b2b-profile', { token: customerToken });
  record(
    'GET /api/v1/customer/b2b-profile -> HTTP 200 with authenticated customer',
    resB2bProfile.status === 200 && resB2bProfile.data?.success === true,
    `Status: ${resB2bProfile.status}`
  );

  const pData = resB2bProfile.data?.data;
  record(
    'Customer B2B Profile contains linked agent AGT-901 and company name',
    pData?.agent?.agent_code === 'AGT-901' && pData?.agent?.company_name === 'وكالة الأفق للسياحة والسفر',
    `Agent Code: ${pData?.agent?.agent_code}, Company: ${pData?.agent?.company_name}`
  );

  const initialBalance = pData?.wallet_balance_kwd;
  const initialCommission = pData?.commission_rate;
  record(
    'Customer B2B Profile provides numeric wallet_balance_kwd and commission_rate',
    typeof initialBalance === 'number' && typeof initialCommission === 'number',
    `Initial Balance: ${initialBalance} KWD, Initial Commission: ${initialCommission}%`
  );

  // Dynamic live verification: Admin credits wallet -> verify customer profile updates immediately
  const creditRes = await request('/api/v1/admin/b2b-agents/1/wallet', {
    method: 'POST',
    token: adminToken,
    body: {
      amount: 100.000,
      type: 'credit',
      description: 'Challenger live wallet balance test credit',
    },
  });
  record(
    'Admin credits Agent 1 wallet by 100.000 KWD -> HTTP 200',
    creditRes.status === 200 && creditRes.data?.success === true,
    `Status: ${creditRes.status}`
  );

  const resProfileAfterCredit = await request('/api/v1/customer/b2b-profile', { token: customerToken });
  const newBalance = resProfileAfterCredit.data?.data?.wallet_balance_kwd;
  record(
    'Customer GET /api/v1/customer/b2b-profile immediately reflects credited live balance (+100.000 KWD)',
    Math.abs(newBalance - (initialBalance + 100)) < 0.001,
    `Expected: ${initialBalance + 100}, Actual: ${newBalance}`
  );

  // Dynamic live verification: Admin adjusts commission rate -> verify customer profile updates immediately
  const commRes = await request('/api/v1/admin/b2b-agents/1/commission', {
    method: 'PUT',
    token: adminToken,
    body: { commission_rate: 18.00 },
  });
  record(
    'Admin updates Agent 1 commission rate to 18.00% -> HTTP 200',
    commRes.status === 200 && commRes.data?.success === true,
    `Status: ${commRes.status}`
  );

  const resProfileAfterComm = await request('/api/v1/customer/b2b-profile', { token: customerToken });
  const newComm = resProfileAfterComm.data?.data?.commission_rate;
  record(
    'Customer GET /api/v1/customer/b2b-profile immediately reflects updated commission (18.00%)',
    newComm === 18.00,
    `Actual: ${newComm}%`
  );

  // Cleanup: Revert balance and commission
  await request('/api/v1/admin/b2b-agents/1/wallet', {
    method: 'POST',
    token: adminToken,
    body: {
      amount: 100.000,
      type: 'debit',
      description: 'Challenger cleanup debit',
    },
  });
  await request('/api/v1/admin/b2b-agents/1/commission', {
    method: 'PUT',
    token: adminToken,
    body: { commission_rate: 15.00 },
  });

  // --------------------------------------------------------------------------
  // TEST SUITE 3: Customer Bookings Multi-Tenant Isolation
  // --------------------------------------------------------------------------
  console.log('\n--- 3. Customer Bookings Isolation & Multi-Tenancy ---');

  const resCustBookings = await request('/api/v1/customer/bookings', { token: customerToken });
  record(
    'GET /api/v1/customer/bookings -> HTTP 200 with bookings list',
    resCustBookings.status === 200 && Array.isArray(resCustBookings.data?.data),
    `Status: ${resCustBookings.status}, Count: ${resCustBookings.data?.data?.length}`
  );

  const bookingsList = resCustBookings.data?.data || [];
  let allMatchAgent1 = true;
  for (const b of bookingsList) {
    if (b.b2b_agent_id !== 1) {
      allMatchAgent1 = false;
      break;
    }
  }
  record(
    'Agent 1 Customer sees ONLY Agent 1 bookings (no foreign agent or public inquiries leaked)',
    allMatchAgent1 && bookingsList.length > 0,
    `Total seen: ${bookingsList.length}, All match agent_id=1: ${allMatchAgent1}`
  );

  // Verify Booking Agent 2 isolation (B2B-8804 belongs to Agent 2)
  let leakedAgent2Booking = false;
  for (const b of bookingsList) {
    if (b.booking_code === 'B2B-8804' || b.b2b_agent_id === 2) {
      leakedAgent2Booking = true;
      break;
    }
  }
  record(
    'Strict Isolation: Booking B2B-8804 (Agent 2) is NOT visible to Agent 1 Customer',
    !leakedAgent2Booking,
    `B2B-8804 leaked: ${leakedAgent2Booking}`
  );

  // Verify Public Inquiries isolation (INQ-1082, INQ-1083, INQ-1084)
  let leakedInquiry = false;
  for (const b of bookingsList) {
    if (b.booking_code?.startsWith('INQ-')) {
      leakedInquiry = true;
      break;
    }
  }
  record(
    'Strict Isolation: Public inquiries (INQ-*) are NOT visible to B2B Customer',
    !leakedInquiry,
    `Public inquiries leaked: ${leakedInquiry}`
  );

  // --------------------------------------------------------------------------
  // TEST SUITE 4: Security & Access Boundary Checks
  // --------------------------------------------------------------------------
  console.log('\n--- 4. Security & Access Boundary Checks ---');

  // Unauthenticated requests
  const noTokenProfile = await request('/api/v1/customer/b2b-profile');
  record('Unauthenticated GET /api/v1/customer/b2b-profile -> HTTP 401', noTokenProfile.status === 401);

  const noTokenBookings = await request('/api/v1/customer/bookings');
  record('Unauthenticated GET /api/v1/customer/bookings -> HTTP 401', noTokenBookings.status === 401);

  // Non-customer roles attempting customer portal
  const editorToken = await loginUser('content@raseeltravels.com.kw');
  const editorProfile = await request('/api/v1/customer/b2b-profile', { token: editorToken });
  record('Content Editor attempting GET /api/v1/customer/b2b-profile -> HTTP 403', editorProfile.status === 403);

  const editorBookings = await request('/api/v1/customer/bookings', { token: editorToken });
  record('Content Editor attempting GET /api/v1/customer/bookings -> HTTP 403', editorBookings.status === 403);

  // Customer attempting Admin routes
  const custAdminPkg = await request('/api/v1/admin/packages', { token: customerToken });
  record('Customer attempting GET /api/v1/admin/packages -> HTTP 403', custAdminPkg.status === 403);

  const custAdminBook = await request('/api/v1/admin/bookings', { token: customerToken });
  record('Customer attempting GET /api/v1/admin/bookings -> HTTP 403', custAdminBook.status === 403);

  // Cleanup
  if (spawnedServer) {
    try { spawnedServer.kill(); } catch {}
  }

  // Summary
  console.log('\n======================================================================');
  console.log('                   AUDIT EXECUTION SUMMARY                            ');
  console.log('======================================================================');
  console.log(`Total Checks  : ${results.total}`);
  console.log(`Passed Checks : \x1b[32m${results.passed}\x1b[0m`);
  console.log(`Failed Checks : ${results.failed > 0 ? '\x1b[31m' + results.failed + '\x1b[0m' : '0'}`);
  console.log('======================================================================');

  return results;
}

run().catch(err => {
  console.error('Fatal in test runner:', err);
  if (spawnedServer) {
    try { spawnedServer.kill(); } catch {}
  }
  process.exit(1);
});
