const crypto = require('crypto');
const { getRedisClient } = require('../config/redis');
const config = require('../config');

function buildCacheKey(req, keyPrefix) {
  const url = req.originalUrl || req.url;
  const userIdPart = req.user ? `u:${req.user.id}:` : '';
  const hash = crypto.createHash('sha256').update(url).digest('hex');
  const ns = keyPrefix ? `${keyPrefix}:` : '';
  return `${config.cache.prefix}${ns}${userIdPart}${hash}`;
}

function cacheGet(options) {
  const ttl = typeof options === 'number'
    ? options
    : (options && typeof options.ttlSeconds === 'number' ? options.ttlSeconds : config.cache.ttlSeconds);
  const keyPrefix = options && options.keyPrefix ? options.keyPrefix : undefined;

  return async function cacheMiddleware(req, res, next) {
    try {
      if (req.method !== 'GET') return next();

      if (req.headers['cache-control'] === 'no-cache' || req.query['__nocache'] === '1') {
        return next();
      }

      const client = await getRedisClient();
      const key = buildCacheKey(req, keyPrefix);

      const cached = await client.get(key);
      if (cached) {
        res.set('X-Cache', 'HIT');
        res.set('Cache-Control', `public, max-age=${ttl}`);
        return res.status(200).json(JSON.parse(cached));
      }

      const originalJson = res.json.bind(res);
      res.json = async (body) => {
        try {
          await client.setEx(key, ttl, JSON.stringify(body));
          res.set('X-Cache', 'MISS');
          res.set('Cache-Control', `public, max-age=${ttl}`);
        } catch (e) {
          // swallow cache set errors
        }
        return originalJson(body);
      };

      next();
    } catch (err) {
      next(err);
    }
  };
}

async function cacheInvalidateByPrefix(prefixSuffix) {
  const client = await getRedisClient();
  const pattern = `${config.cache.prefix}${prefixSuffix}*`;
  const iterator = client.scanIterator({ MATCH: pattern, COUNT: 100 });
  const pipeline = client.multi();
  for await (const key of iterator) {
    pipeline.del(key);
  }
  await pipeline.exec();
}

module.exports = {
  cacheGet,
  cacheInvalidateByPrefix,
};


