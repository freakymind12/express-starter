const http = require('http');
const https = require('https');
const path = require('path');
const dotenv = require('dotenv');

const nodeEnv = process.env.NODE_ENV || 'development';
const envFile = nodeEnv === 'production' ? '.env.production' : '.env.development';
const envPath = path.resolve(__dirname, '..', envFile);

console.log(`Loading environment from: ${envFile}`);
const result = dotenv.config({ path: envPath });
if (result.error) {
  console.warn(`Could not find ${envFile}, falling back to .env`);
  dotenv.config();
}

const HOST = process.env.HOST || 'localhost';
const PORT = process.env.PORT || 3000;
const BASE = `http://${HOST}:${PORT}`;

const TEST_EMAIL = process.env.TEST_EMAIL;
const TEST_PASSWORD = process.env.TEST_PASSWORD;
const TEST_TOKEN = process.env.TEST_TOKEN; // optional pre-generated token

function httpRequest(method, url, headers, body) {
  return new Promise((resolve, reject) => {
    const isHttps = url.startsWith('https://');
    const lib = isHttps ? https : http;
    const u = new URL(url);
    const options = {
      method,
      hostname: u.hostname,
      port: u.port,
      path: u.pathname + u.search,
      headers: headers || {},
      timeout: 10000,
    };

    const req = lib.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          headers: res.headers,
          body: data,
        });
      });
    });

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy(new Error('Request timeout'));
    });

    if (body) {
      req.write(typeof body === 'string' ? body : JSON.stringify(body));
    }
    req.end();
  });
}

async function loginIfNeeded() {
  if (TEST_TOKEN) {
    return TEST_TOKEN;
  }
  if (!TEST_EMAIL || !TEST_PASSWORD) {
    console.log('No TEST_TOKEN provided and TEST_EMAIL/TEST_PASSWORD missing. Skipping login and proceeding without auth header.');
    return null;
  }
  const url = `${BASE}/api/v1/auth/login`;
  const res = await httpRequest('POST', url, {
    'Content-Type': 'application/json',
  }, JSON.stringify({ email: TEST_EMAIL, password: TEST_PASSWORD }));

  if (res.status !== 200) {
    throw new Error(`Login failed: ${res.status} ${res.body}`);
  }
  const parsed = JSON.parse(res.body || '{}');
  const token = parsed && (parsed.token || parsed.accessToken || parsed.data && parsed.data.token);
  if (!token) {
    throw new Error('Login succeeded but token field not found in response');
  }
  return token;
}

async function run() {
  try {
    const token = await loginIfNeeded();
    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    const url = `${BASE}/api/v1/resources`;

    console.log('Request #1 ...');
    const t1 = Date.now();
    const r1 = await httpRequest('GET', url, headers);
    const d1 = Date.now() - t1;
    console.log(`Status: ${r1.status}, X-Cache: ${r1.headers['x-cache'] || '-'}, Time: ${d1}ms`);

    console.log('Request #2 ...');
    const t2 = Date.now();
    const r2 = await httpRequest('GET', url, headers);
    const d2 = Date.now() - t2;
    console.log(`Status: ${r2.status}, X-Cache: ${r2.headers['x-cache'] || '-'}, Time: ${d2}ms`);

    // Optional bypass check
    console.log('Request #3 (bypass with Cache-Control: no-cache) ...');
    const t3 = Date.now();
    const r3 = await httpRequest('GET', url, { ...headers, 'Cache-Control': 'no-cache' });
    const d3 = Date.now() - t3;
    console.log(`Status: ${r3.status}, X-Cache: ${r3.headers['x-cache'] || '-'}, Time: ${d3}ms`);

    // Basic assertions
    if (r1.status !== 200 || r2.status !== 200) {
      console.error('❌ Expected 200 on both requests');
      process.exit(1);
    }
    const x1 = r1.headers['x-cache'] || 'MISS';
    const x2 = r2.headers['x-cache'] || 'MISS';
    if (x2 !== 'HIT') {
      console.warn('⚠️ Second request did not return X-Cache: HIT. Check Redis connectivity, headers, or query differences.');
    } else {
      console.log('✅ Caching appears to be working (second request HIT)');
    }
    process.exit(0);
  } catch (err) {
    console.error('Test failed:', err.message);
    process.exit(1);
  }
}

run();


