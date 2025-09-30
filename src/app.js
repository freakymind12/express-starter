const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');

// Load config first to ensure environment variables are available
const config = require('./config');
const winston = require('./config/winston');
const cors = require('./config/cors');
const apiLimiter = require('./config/rateLimiter');
const routes = require('./routes');
const { swaggerUi, specs } = require('./config/swagger');

const app = express();

// Middleware
app.use(cors);
app.use(helmet());
app.use(morgan('combined', { stream: winston.stream }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

// Passport initialization - load passport only after config is loaded
const passport = require('./config/passport');
app.use(passport.initialize());

// Routes
app.use('/api', apiLimiter);
app.use('/api', routes);

// 404 handler
app.use((req, res) => {
  return res.status(404).json({
    error: 'Not Found',
    message: 'Route not found'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  winston.error(err.stack);
  
  // Handle JSON parsing errors
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Invalid JSON in request body'
    });
  }
  
  return res.status(500).json({
    error: 'Internal Server Error',
    message: 'Something went wrong!'
  });
});

module.exports = app;