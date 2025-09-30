const http = require('http');
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables based on NODE_ENV or default to development
const nodeEnv = process.env.NODE_ENV || 'development';
const envFile = nodeEnv === 'production' ? '.env.production' : '.env.development';
const envPath = path.resolve(__dirname, '..', envFile);

console.log(`Loading environment from: ${envFile}`);
const result = dotenv.config({ path: envPath });

// Fallback to default .env if specific env file not found
if (result.error) {
  console.warn(`Could not find ${envFile}, falling back to .env`);
  dotenv.config();
}

const TOTAL_REQUESTS = 205;
const HOST = process.env.HOST || 'localhost';
const PORT = process.env.PORT || 3000;
const PATH = '/api/v1/health';

console.log(`Starting rate limit test for ${nodeEnv.toUpperCase()} environment...`);
console.log(`Environment loaded from: ${result.error ? '.env' : envFile}`);
console.log(`Attempting to make ${TOTAL_REQUESTS} requests to http://${HOST}:${PORT}${PATH}`);
console.log('--------------------------------------------------');
console.log('Rate Limiter Configuration:');
console.log('- Window: 10 minutes');
console.log('- Max requests per window: 200');
console.log('- Expected outcome:');
console.log('  * First 200 requests should have status 200 OK');
console.log('  * Subsequent requests should have status 429 Too Many Requests');
console.log('--------------------------------------------------');

const makeRequest = (i) => {
  return new Promise((resolve) => {
    const options = {
      host: HOST,
      port: PORT,
      path: PATH,
      timeout: 5000, // 5 second timeout for development
      headers: {
        'User-Agent': 'Rate-Limit-Test-Development/1.0'
      }
    };

    const req = http.get(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        const status = res.statusCode;
        const remaining = res.headers['ratelimit-remaining'] || 'N/A';
        const reset = res.headers['ratelimit-reset'] || 'N/A';
        const limit = res.headers['ratelimit-limit'] || 'N/A';
        
        // Color coding for development
        const statusColor = status === 200 ? '\x1b[32m' : status === 429 ? '\x1b[31m' : '\x1b[33m';
        const resetColor = '\x1b[0m';
        
        console.log(
          `${statusColor}Request #${String(i).padStart(3, ' ')}: Status: ${status}, Remaining: ${remaining}, Limit: ${limit}, Reset: ${reset}${resetColor}`
        );
        resolve({ status, remaining, limit, reset });
      });
    });

    req.on('error', (e) => {
      console.error(`\x1b[31mRequest #${String(i).padStart(3, ' ')}: Error: ${e.message}\x1b[0m`);
      resolve({ error: e.message });
    });

    req.on('timeout', () => {
      console.error(`\x1b[31mRequest #${String(i).padStart(3, ' ')}: Timeout\x1b[0m`);
      req.destroy();
      resolve({ error: 'Timeout' });
    });
  });
};

const runTest = async () => {
  const requests = [];
  for (let i = 1; i <= TOTAL_REQUESTS; i++) {
    requests.push(makeRequest(i));
  }

  try {
    const results = await Promise.all(requests);
    
    // Analyze results for development
    const successfulRequests = results.filter(r => r.status === 200).length;
    const rateLimitedRequests = results.filter(r => r.status === 429).length;
    const errorRequests = results.filter(r => r.error).length;
    const otherStatusRequests = results.filter(r => r.status && r.status !== 200 && r.status !== 429).length;
    
    console.log('--------------------------------------------------');
    console.log(`\x1b[36m=== ${nodeEnv.toUpperCase()} TEST RESULTS ===\x1b[0m`);
    console.log(`\x1b[32mSuccessful requests (200): ${successfulRequests}\x1b[0m`);
    console.log(`\x1b[31mRate limited requests (429): ${rateLimitedRequests}\x1b[0m`);
    console.log(`\x1b[33mOther status requests: ${otherStatusRequests}\x1b[0m`);
    console.log(`\x1b[31mError requests: ${errorRequests}\x1b[0m`);
    console.log(`Total requests: ${results.length}`);
    
    // Environment-specific analysis
    if (successfulRequests <= 200 && rateLimitedRequests > 0) {
      console.log('\x1b[32m✅ Rate limiting is working correctly!\x1b[0m');
    } else if (successfulRequests > 200) {
      console.log('\x1b[33m⚠️  Warning: More than 200 successful requests detected. Rate limiting may not be working.\x1b[0m');
    } else if (rateLimitedRequests === 0) {
      console.log('\x1b[33m⚠️  Warning: No rate limited requests detected. Check if server is running and rate limiter is configured.\x1b[0m');
    }
    
    console.log('--------------------------------------------------');
    console.log(`${nodeEnv} test completed. Check the logs above for detailed results.`);
  } catch (error) {
    console.error('\x1b[31mAn error occurred during the test:\x1b[0m', error);
  }
};

// Environment-specific delay and configuration
const DELAY = process.env.TEST_DELAY || (nodeEnv === 'production' ? 5000 : 2000); // 5 seconds for production, 2 seconds for development
const BATCH_SIZE = process.env.TEST_BATCH_SIZE || (nodeEnv === 'production' ? 100 : 50); // Larger batches for production

console.log(`\x1b[36m${nodeEnv.toUpperCase()} Configuration:\x1b[0m`);
console.log(`- Test delay: ${DELAY}ms`);
console.log(`- Batch size: ${BATCH_SIZE}`);
console.log(`- Environment: ${nodeEnv}`);
console.log('--------------------------------------------------');

// Delay to ensure the server is ready
setTimeout(runTest, DELAY);
