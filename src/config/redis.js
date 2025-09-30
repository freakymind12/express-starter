const { createClient } = require('redis');
const config = require('./index');

let redisClient;

function buildRedisUrl() {
  const { host, port, password } = config.cache;
  if (password) {
    return `redis://:${encodeURIComponent(password)}@${host}:${port}`;
  }
  return `redis://${host}:${port}`;
}

async function getRedisClient() {
  if (redisClient && redisClient.isOpen) {
    return redisClient;
  }

  const url = buildRedisUrl();
  redisClient = createClient({ url });

  redisClient.on('error', (err) => {
    console.error('Redis Client Error', err);
  });

  if (!redisClient.isOpen) {
    await redisClient.connect();
  }

  return redisClient;
}

module.exports = {
  getRedisClient,
};


