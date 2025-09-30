const passport = require('passport');

const authMiddleware = (req, res, next) => {
  passport.authenticate('jwt', { session: false }, (err, user, info) => {
    if (err) {
      return res.status(500).json({ error: 'Authentication error' });
    }
    
    if (!user) {
      return res.status(401).json({ 
        error: 'Unauthorized',
        message: 'Access token is missing or invalid'
      });
    }
    
    req.user = user;
    next();
  })(req, res, next);
};

module.exports = authMiddleware;