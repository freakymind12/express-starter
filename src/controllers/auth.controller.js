const { register, login, refresh, forgotPassword, resetPassword } = require('../services/auth.service');
const { registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema } = require('../validations/auth.validation');

const registerController = async (req, res) => {
  try {
    // Validate request body
    const validationResult = registerSchema.safeParse(req);
    if (!validationResult.success) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Validation error',
        details: validationResult.error.errors
      });
    }

    const userData = req.body;
    const result = await register(userData);
    
    return res.status(201).json({
      message: 'User registered successfully',
      ...result
    });
  } catch (error) {
    if (error.message === 'User already exists') {
      return res.status(409).json({
        error: 'Conflict',
        message: error.message
      });
    }
    
    return res.status(400).json({
      error: 'Bad Request',
      message: error.message
    });
  }
};

const loginController = async (req, res) => {
  try {
    // Validate request body
    const validationResult = loginSchema.safeParse(req);
    if (!validationResult.success) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Validation error',
        details: validationResult.error.errors
      });
    }

    const { email, password } = req.body;
    const { accessToken, refreshToken, user } = await login(email, password);

    const cookieOptions = {
      httpOnly: true,
      secure: false, // Set to false to work with HTTP in local production
      sameSite: 'lax' // Use 'lax' to allow cookies to be sent with cross-site requests
    };

    res.cookie('refreshToken', refreshToken, cookieOptions);
    
    return res.json({
      message: 'Login successful',
      accessToken,
      user
    });
  } catch (error) {
    if (error.message === 'Invalid credentials') {
      return res.status(401).json({
        error: 'Unauthorized',
        message: error.message
      });
    }
    
    return res.status(400).json({
      error: 'Bad Request',
      message: error.message
    });
  }
};

const refreshController = async (req, res) => {
  try {
    const { refreshToken } = req.cookies;
    
    if (!refreshToken) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Refresh token is missing'
      });
    }

    const { accessToken } = await refresh(refreshToken);
    
    return res.json({
      message: 'Token refreshed successfully',
      accessToken
    });
  } catch (error) {
    if (error.message === 'Invalid refresh token') {
      res.clearCookie('refreshToken');
      return res.status(401).json({
        error: 'Unauthorized',
        message: error.message
      });
    }
    
    return res.status(400).json({
      error: 'Bad Request',
      message: error.message
    });
  }
};

const logoutController = (req, res) => {
  res.clearCookie('refreshToken');
  res.status(200).json({ message: 'Logout successful' });
};

const forgotPasswordController = async (req, res) => {
  try {
    // Validate request body
    const validationResult = forgotPasswordSchema.safeParse(req);
    if (!validationResult.success) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Validation error',
        details: validationResult.error.errors
      });
    }

    const { email } = req.body;
    const result = await forgotPassword(email);
    
    return res.status(200).json(result);
  } catch (error) {
    console.error('Forgot password error:', error);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to process password reset request'
    });
  }
};

const resetPasswordController = async (req, res) => {
  try {
    // Validate request body
    const validationResult = resetPasswordSchema.safeParse(req);
    if (!validationResult.success) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Validation error',
        details: validationResult.error.errors
      });
    }

    const { token, password } = req.body;
    const result = await resetPassword(token, password);
    
    return res.status(200).json(result);
  } catch (error) {
    if (error.message === 'Invalid or expired reset token' || 
        error.message === 'Reset token has expired' || 
        error.message === 'Reset token has already been used') {
      return res.status(400).json({
        error: 'Bad Request',
        message: error.message
      });
    }
    
    console.error('Reset password error:', error);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to reset password'
    });
  }
};

module.exports = {
  registerController,
  loginController,
  refreshController,
  logoutController,
  forgotPasswordController,
  resetPasswordController
};