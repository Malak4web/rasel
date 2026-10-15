#!/usr/bin/env node
/**
 * ============================================================================
 * RASEEL TRAVELS - ADVERSARIAL RBAC & TOKEN SECURITY STRESS HARNESS
 * ============================================================================
 * Role: EMPIRICAL CHALLENGER (Milestone 2 RBAC Verification)
 * Objective: Empirically stress-test token integrity, unauthorized role access,
 *            header spoofing, and privilege escalation vulnerabilities.
 * ============================================================================
 */

import { spawn } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const BACKEND_DIR = resolve(__dirname);

const BASE_URL = process.env.API_URL || 'http://127.0.0.1:8000';
let spawnedServer = null;

let totalAsserts = 0;
let passedAsserts = 0;
let failedAsserts = 0;

function assert(condition, message, details = '') {
  totalAsserts++;
  if (condition) {
    passedAsserts++;
    console.log(`  \x1b[32m✓\x1b[0m ${message}`);
  } else {
    failedAsserts++;
    console.log(`  \x1b[31m✗ FAIL:\x1b[0m ${message}`);
    if (details) {
      console.log(`    \x1b[33m↳ Detail:\x1b[0m ${details}`);
    }
  }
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

async function loginUser(email) {
  const res = await request('/api/v1/auth/login', {
    method: 'POST',
    body: { email, password: 'password123' },
  });
  const token = res.data?.data?.token || res.data?.token;
  if (!token) {
    throw new Error(`Login failed for ${email}: status ${res.status}`);
  }
  return token;
}

async function run() {
  console.log('\n======================================================================');
  console.log(' STARTING ADVERSARIAL STRESS TEST FOR MILESTONE 2 (RBAC & SECURITY)');
  console.log('======================================================================');

  await ensureServer();

  // --------------------------------------------------------------------------
  // Vector 1: Missing, Malformed, and Forged Bearer Tokens (Expect 401)
  // --------------------------------------------------------------------------
  console.log('\n[Vector 1] Testing Missing, Malformed & Forged Bearer Tokens...');

  // 1.1 Missing Authorization
  const missingTokenRes1 = await request('/api/v1/auth/me');
  assert(missingTokenRes1.status === 401, 'Missing token on /api/v1/auth/me -> HTTP 401', `Status: ${missingTokenRes1.status}`);

  const missingTokenRes2 = await request('/api/v1/admin/packages');
  assert(missingTokenRes2.status === 401, 'Missing token on /api/v1/admin/packages -> HTTP 401', `Status: ${missingTokenRes2.status}`);

  const missingTokenRes3 = await request('/api/v1/admin/bookings');
  assert(missingTokenRes3.status === 401, 'Missing token on /api/v1/admin/bookings -> HTTP 401', `Status: ${missingTokenRes3.status}`);

  const missingTokenRes4 = await request('/api/v1/customer/profile');
  assert(missingTokenRes4.status === 401, 'Missing token on /api/v1/customer/profile -> HTTP 401', `Status: ${missingTokenRes4.status}`);

  // 1.2 Malformed Authorization headers
  const malformedHeaders = [
    { name: 'Empty Bearer', header: 'Bearer ' },
    { name: 'Malformed String', header: 'Bearer malformed_token_garbage' },
    { name: 'Null Literal', header: 'Bearer null' },
    { name: 'Undefined Literal', header: 'Bearer undefined' },
    { name: 'Non-Bearer Scheme', header: 'Basic dXNlcjpwYXNz' },
    { name: 'Invalid Pipe Format', header: 'Bearer 1|' },
  ];

  for (const m of malformedHeaders) {
    const res = await request('/api/v1/admin/packages', { headers: { 'Authorization': m.header } });
    assert(res.status === 401, `Malformed header [${m.name}] on /api/v1/admin/packages -> HTTP 401`, `Status: ${res.status}`);
  }

  // 1.3 Forged Tokens
  const forgedTokens = [
    { name: 'Non-existent token ID', token: '999999|b78a9c8d7e6f5a4b3c2d1e0f12345678' },
    { name: 'Forged hash on ID 1', token: '1|0000000000000000000000000000000000000000000000000000000000000000' },
  ];

  for (const f of forgedTokens) {
    const res = await request('/api/v1/admin/bookings', { token: f.token });
    assert(res.status === 401, `Forged token [${f.name}] on /api/v1/admin/bookings -> HTTP 401`, `Status: ${res.status}`);
  }

  // --------------------------------------------------------------------------
  // Vector 2: Unauthorized Roles Accessing Forbidden Routes (Expect 403)
  // --------------------------------------------------------------------------
  console.log('\n[Vector 2] Authenticating Roles & Testing RBAC Isolation (HTTP 403)...');

  const customerToken = await loginUser('client@alofoktravel.com');
  const agentToken = await loginUser('reservations@raseeltravels.com.kw');
  const editorToken = await loginUser('content@raseeltravels.com.kw');
  const seoToken = await loginUser('seo@raseeltravels.com.kw');

  // 2.1 Customer accessing forbidden routes:
  // Must be forbidden from /api/v1/admin/packages and /api/v1/admin/bookings
  const custPkgGet = await request('/api/v1/admin/packages', { token: customerToken });
  assert(custPkgGet.status === 403, 'Customer accessing GET /api/v1/admin/packages -> HTTP 403', `Status: ${custPkgGet.status}`);
  assert(custPkgGet.data?.error_code === 'RBAC_FORBIDDEN_ROLE', 'Customer response has error_code: RBAC_FORBIDDEN_ROLE');

  const custPkgPost = await request('/api/v1/admin/packages', { method: 'POST', token: customerToken, body: { title_ar: 'تعدي' } });
  assert(custPkgPost.status === 403, 'Customer accessing POST /api/v1/admin/packages -> HTTP 403', `Status: ${custPkgPost.status}`);

  const custBookGet = await request('/api/v1/admin/bookings', { token: customerToken });
  assert(custBookGet.status === 403, 'Customer accessing GET /api/v1/admin/bookings -> HTTP 403', `Status: ${custBookGet.status}`);

  const custBookPost = await request('/api/v1/admin/bookings', { method: 'POST', token: customerToken, body: { customer_name: 'تعدي' } });
  assert(custBookPost.status === 403, 'Customer accessing POST /api/v1/admin/bookings -> HTTP 403', `Status: ${custBookPost.status}`);

  // 2.2 Booking Agent accessing forbidden routes:
  // Must be forbidden from /api/v1/admin/packages and /api/v1/admin/b2b-agents/1/commission
  const agentPkgGet = await request('/api/v1/admin/packages', { token: agentToken });
  assert(agentPkgGet.status === 403, 'Booking Agent accessing GET /api/v1/admin/packages -> HTTP 403', `Status: ${agentPkgGet.status}`);

  const agentPkgPost = await request('/api/v1/admin/packages', { method: 'POST', token: agentToken, body: { title_ar: 'تعدي' } });
  assert(agentPkgPost.status === 403, 'Booking Agent accessing POST /api/v1/admin/packages -> HTTP 403', `Status: ${agentPkgPost.status}`);

  const agentComm = await request('/api/v1/admin/b2b-agents/1/commission', { method: 'PATCH', token: agentToken, body: { commission_rate: 30 } });
  assert(agentComm.status === 403, 'Booking Agent accessing PATCH /api/v1/admin/b2b-agents/1/commission -> HTTP 403', `Status: ${agentComm.status}`);

  // 2.3 Content Editor accessing forbidden routes:
  // Must be forbidden from /api/v1/admin/bookings
  const editorBookGet = await request('/api/v1/admin/bookings', { token: editorToken });
  assert(editorBookGet.status === 403, 'Content Editor accessing GET /api/v1/admin/bookings -> HTTP 403', `Status: ${editorBookGet.status}`);

  const editorBookPost = await request('/api/v1/admin/bookings', { method: 'POST', token: editorToken, body: { customer_name: 'تعدي' } });
  assert(editorBookPost.status === 403, 'Content Editor accessing POST /api/v1/admin/bookings -> HTTP 403', `Status: ${editorBookPost.status}`);

  // 2.4 SEO Specialist accessing forbidden routes:
  // Must be forbidden from /api/v1/admin/packages and /api/v1/admin/bookings
  const seoPkgGet = await request('/api/v1/admin/packages', { token: seoToken });
  assert(seoPkgGet.status === 403, 'SEO Specialist accessing GET /api/v1/admin/packages -> HTTP 403', `Status: ${seoPkgGet.status}`);

  const seoPkgPost = await request('/api/v1/admin/packages', { method: 'POST', token: seoToken, body: { title_ar: 'تعدي' } });
  assert(seoPkgPost.status === 403, 'SEO Specialist accessing POST /api/v1/admin/packages -> HTTP 403', `Status: ${seoPkgPost.status}`);

  const seoBookGet = await request('/api/v1/admin/bookings', { token: seoToken });
  assert(seoBookGet.status === 403, 'SEO Specialist accessing GET /api/v1/admin/bookings -> HTTP 403', `Status: ${seoBookGet.status}`);

  const seoBookPost = await request('/api/v1/admin/bookings', { method: 'POST', token: seoToken, body: { customer_name: 'تعدي' } });
  assert(seoBookPost.status === 403, 'SEO Specialist accessing POST /api/v1/admin/bookings -> HTTP 403', `Status: ${seoBookPost.status}`);

  // --------------------------------------------------------------------------
  // Vector 3: Privilege Escalation & Header Spoofing Resistance
  // --------------------------------------------------------------------------
  console.log('\n[Vector 3] Testing Privilege Escalation & Header Spoofing Resistance...');

  const spoofRes = await request('/api/v1/admin/packages', {
    token: customerToken,
    headers: {
      'X-Role': 'super_admin',
      'X-User-Role': 'super_admin',
      'Role': 'super_admin',
    },
  });
  assert(spoofRes.status === 403, 'Header spoofing (X-Role: super_admin) blocked -> HTTP 403', `Status: ${spoofRes.status}`);

  const payloadAttackRes = await request('/api/v1/admin/packages', {
    method: 'POST',
    token: customerToken,
    body: {
      role: 'super_admin',
      title_ar: 'محاولة اختراق',
    },
  });
  assert(payloadAttackRes.status === 403, 'Payload pollution (role: super_admin) blocked -> HTTP 403', `Status: ${payloadAttackRes.status}`);

  // --------------------------------------------------------------------------
  // Vector 4: Token Invalidation Lifecycle (Logout -> Subsequent 401)
  // --------------------------------------------------------------------------
  console.log('\n[Vector 4] Testing Token Invalidation Lifecycle (Revocation)...');

  const logoutRes = await request('/api/v1/auth/logout', { method: 'POST', token: customerToken });
  assert(logoutRes.status === 200, 'POST /api/v1/auth/logout succeeds -> HTTP 200');

  const postLogoutMe = await request('/api/v1/auth/me', { token: customerToken });
  assert(postLogoutMe.status === 401, 'Revoked customer token on /api/v1/auth/me -> HTTP 401', `Status: ${postLogoutMe.status}`);

  const postLogoutPortal = await request('/api/v1/customer/profile', { token: customerToken });
  assert(postLogoutPortal.status === 401, 'Revoked customer token on /api/v1/customer/profile -> HTTP 401', `Status: ${postLogoutPortal.status}`);

  // Cleanup server
  if (spawnedServer) {
    try { spawnedServer.kill(); } catch {}
  }

  // Summary
  console.log('\n======================================================================');
  console.log('              ADVERSARIAL STRESS TEST EXECUTION SUMMARY               ');
  console.log('======================================================================');
  console.log(`Total Assertions  : ${totalAsserts}`);
  console.log(`Passed Assertions : \x1b[32m${passedAsserts}\x1b[0m`);
  console.log(`Failed Assertions : ${failedAsserts > 0 ? '\x1b[31m' + failedAsserts + '\x1b[0m' : '0'}`);
  console.log('======================================================================');

  if (failedAsserts === 0) {
    console.log('\n\x1b[42m\x1b[30m\x1b[1m  >>> ADVERSARIAL STRESS HARNESS PASSED ALL ATTACK VECTORS (100%) <<<  \x1b[0m\n');
    process.exit(0);
  } else {
    console.log(`\n\x1b[41m\x1b[37m\x1b[1m  >>> ADVERSARIAL HARNESS DETECTED ${failedAsserts} FAILURES <<<  \x1b[0m\n`);
    process.exit(1);
  }
}

run().catch(err => {
  console.error('Fatal in adversarial harness:', err);
  if (spawnedServer) {
    try { spawnedServer.kill(); } catch {}
  }
  process.exit(1);
});
