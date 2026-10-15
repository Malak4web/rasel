import http from 'node:http';
import { spawn } from 'node:child_process';

const BASE_URL = 'http://127.0.0.1:8000';

async function fetchJson(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const res = await fetch(url, {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(options.token ? { 'Authorization': `Bearer ${options.token}` } : {}),
      ...options.headers,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  let data;
  try {
    data = await res.json();
  } catch (e) {
    data = null;
  }

  return { status: res.status, ok: res.ok, data };
}

async function main() {
  console.log('Testing live HTTP requests against Laravel Sanctum API...');

  // Ensure server is responding
  let serverUp = false;
  try {
    const ping = await fetchJson('/api/v1/destinations');
    if (ping.status === 200) serverUp = true;
  } catch (e) {}

  let serverProcess = null;
  if (!serverUp) {
    console.log('Starting background artisan serve...');
    serverProcess = spawn('php', ['artisan', 'serve', '--host=127.0.0.1', '--port=8000'], {
      cwd: process.cwd(),
      stdio: 'ignore',
    });
    // Wait for server to be ready
    for (let i = 0; i < 30; i++) {
      await new Promise(r => setTimeout(r, 500));
      try {
        const ping = await fetchJson('/api/v1/destinations');
        if (ping.status === 200) {
          serverUp = true;
          break;
        }
      } catch (e) {}
    }
  }

  if (!serverUp) {
    console.error('Failed to connect to artisan serve');
    process.exit(1);
  }

  const demoAccounts = [
    { email: 'super_admin@raseel.com', role: 'super_admin' },
    { email: 'operations@raseel.com', role: 'operations_manager' },
    { email: 'agent@raseel.com', role: 'booking_agent' },
    { email: 'editor@raseel.com', role: 'content_editor' },
    { email: 'seo@raseel.com', role: 'seo_specialist' },
    { email: 'customer@raseel.com', role: 'customer' },
  ];

  let passed = 0;
  let total = 0;

  function assert(condition, message) {
    total++;
    if (condition) {
      console.log(`[PASS] ${message}`);
      passed++;
    } else {
      console.error(`[FAIL] ${message}`);
      process.exitCode = 1;
    }
  }

  for (const acc of demoAccounts) {
    console.log(`\n--- Testing ${acc.email} (${acc.role}) ---`);
    
    // 1. Login
    const login = await fetchJson('/api/v1/auth/login', {
      method: 'POST',
      body: { email: acc.email, password: 'password123' },
    });
    assert(login.status === 200, `Login status 200 for ${acc.email} (got ${login.status})`);
    assert(login.data?.success === true, `Login success boolean for ${acc.email}`);
    const token = login.data?.token || login.data?.data?.token;
    assert(typeof token === 'string' && token.length > 20, `Token issued for ${acc.email}`);
    assert(login.data?.user?.role === acc.role, `Login user role is ${acc.role}`);

    // 2. GET /me
    const me = await fetchJson('/api/v1/auth/me', { token });
    assert(me.status === 200, `GET /auth/me returns 200 for ${acc.email}`);
    assert(me.data?.user?.email === acc.email, `GET /auth/me email matches ${acc.email}`);
    assert(me.data?.user?.role === acc.role, `GET /auth/me role matches ${acc.role}`);

    if (acc.role === 'customer') {
      const agent = me.data?.user?.agent || me.data?.data?.agent;
      assert(Boolean(agent && agent.agent_code === 'AGT-901'), `Customer profile includes agent AGT-901`);
    }

    // 3. Logout
    const logout = await fetchJson('/api/v1/auth/logout', { method: 'POST', token });
    assert(logout.status === 200, `Logout returns 200 for ${acc.email}`);
    assert(logout.data?.success === true, `Logout reports success: true`);

    // 4. Subsequent /me with revoked token returns 401
    const postLogoutMe = await fetchJson('/api/v1/auth/me', { token });
    assert(postLogoutMe.status === 401, `Revoked token returns 401 on GET /auth/me (got ${postLogoutMe.status})`);

    // 5. Subsequent logout with revoked token returns 401
    const postLogoutAgain = await fetchJson('/api/v1/auth/logout', { method: 'POST', token });
    assert(postLogoutAgain.status === 401, `Revoked token returns 401 on POST /auth/logout (got ${postLogoutAgain.status})`);
  }

  console.log(`\n========================================`);
  console.log(`Live HTTP Verification Summary: ${passed}/${total} assertions passed`);
  console.log(`========================================\n`);

  if (serverProcess) {
    serverProcess.kill();
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
