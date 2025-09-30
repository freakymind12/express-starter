const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'user-service' },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' })
  ]
});

// Always add console transport regardless of environment
logger.add(new winston.transports.Console({
  format: winston.format.simple()
}));

logger.stream = {
  write: (message) => {
    logger.info(message.trim());
  }
};

module.exports = logger;