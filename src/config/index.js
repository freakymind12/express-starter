const path = require('path');
const dotenv = require('dotenv');

// Determine which .env file to load
const env = process.env.NODE_ENV || 'development';
const envPath = path.resolve(__dirname, `../../.env.${env}`);

// Load the environment-specific .env file
const result = dotenv.config({ path: envPath });

// Fallback to the default .env file if the specific one isn't found
if (result.error) {
  console.warn(
    `Could not find and load environment file at ${envPath}, falling back to .env`
  );
  dotenv.config();
}

console.log(`Environment variables loaded from: ${result.error ? '.env' : envPath}`);

// Validate required environment variables
const requiredEnvVars = [
  'PORT',
  'DATABASE_URL',
  'JWT_SECRET',
  'JWT_REFRESH_SECRET',
  'JWT_EXPIRES_IN',
  'MYSQL_ROOT_PASSWORD',
  'MYSQL_USER',
  'MYSQL_PASSWORD',
  'REDIS_HOST',
  'REDIS_PORT',
];

const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  console.error('Missing required environment variables:', missingEnvVars);
  process.exit(1);
}

module.exports = {
  port: process.env.PORT || 3000,
  database: {
    url: process.env.DATABASE_URL || 'mysql://user:password@localhost:3306/mydb',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'my_jwt_secret',
    refreshSecret: process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET + 'refresh',
    expiresIn: process.env.JWT_EXPIRES_IN || '15m', // Recommended to have a shorter access token lifespan
  },
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
    optionsSuccessStatus: parseInt(process.env.CORS_SUCCESS_STATUS) || 200,
  },
  email: {
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === 'true',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
  },
  app: {
    url: process.env.APP_URL || 'http://localhost:3000',
    name: process.env.APP_NAME || 'Backend Express Starter',
  },
  cache: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    password: process.env.REDIS_PASSWORD || undefined,
    ttlSeconds: parseInt(process.env.CACHE_TTL_SECONDS || '60'),
    prefix: process.env.CACHE_PREFIX || 'be:cache:'
  },
};