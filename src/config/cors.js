const cors = require('cors');
const config = require('./index');

// CORS configuration using centralized config
const corsOptions = {
  origin: config.cors.origin,
  credentials: config.cors.credentials,
  optionsSuccessStatus: config.cors.optionsSuccessStatus
};

module.exports = cors(corsOptions);