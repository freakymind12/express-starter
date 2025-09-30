const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { PrismaClient } = require('@prisma/client');
const userService = require('./user.service');
const emailService = require('./email.service');
const config = require('../config');

const prisma = new PrismaClient();

const generateTokens = (user) => {
  const accessToken = jwt.sign(
    { id: user.id, email: user.email, roleId: user.roleId },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );

  const refreshToken = jwt.sign(
    { id: user.id, email: user.email, roleId: user.roleId },
    config.jwt.refreshSecret,
    { expiresIn: '7d' }
  );

  return { accessToken, refreshToken };
};

const register = async (userData) => {
  const existingUser = await userService.findUserByEmail(userData.email);
  if (existingUser) {
    throw new Error('User already exists');
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(userData.password, salt);

  // Default role for new registration is 'user' (ID 2)
  const user = await userService.createUser({
    ...userData,
    password: hashedPassword,
    roleId: 2, 
  });

  return {
    user,
  };
};

const login = async (email, password) => {
  const user = await userService.findUserByEmail(email);
  if (!user) {
    throw new Error('Invalid credentials');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error('Invalid credentials');
  }

  const { accessToken, refreshToken } = generateTokens(user);

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      roleId: user.roleId,
    },
    accessToken,
    refreshToken,
  };
};

const refresh = async (refreshToken) => {
  try {
    const decoded = jwt.verify(refreshToken, config.jwt.refreshSecret);
    
    const user = await userService.findUserById(decoded.id);
    if (!user) {
      throw new Error('Invalid token');
    }

    // We only need to generate a new access token.
    const newTokens = generateTokens(user);
    return { accessToken: newTokens.accessToken };

  } catch (error) {
    throw new Error('Invalid refresh token');
  }
};

const forgotPassword = async (email) => {
  // Check if user exists
  const user = await userService.findUserByEmail(email);
  if (!user) {
    // Don't reveal if user exists or not for security
    return { message: 'If the email exists, a password reset link has been sent.' };
  }

  // Generate secure random token
  const resetToken = crypto.randomBytes(32).toString('hex');
  
  // Set expiration time (1 hour from now)
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  try {
    // Delete any existing reset tokens for this user
    await prisma.passwordReset.deleteMany({
      where: { userId: user.id }
    });

    // Create new password reset record
    await prisma.passwordReset.create({
      data: {
        token: resetToken,
        userId: user.id,
        expiresAt: expiresAt,
      }
    });

    // Send password reset email
    await emailService.sendPasswordResetEmail(user.email, resetToken, user.name);

    return { message: 'If the email exists, a password reset link has been sent.' };
  } catch (error) {
    console.error('Error in forgotPassword:', error);
    throw new Error('Failed to process password reset request');
  }
};

const resetPassword = async (token, newPassword) => {
  // Find the password reset record
  const passwordReset = await prisma.passwordReset.findUnique({
    where: { token },
    include: { user: true }
  });

  if (!passwordReset) {
    throw new Error('Invalid or expired reset token');
  }

  // Check if token is expired
  if (passwordReset.expiresAt < new Date()) {
    // Clean up expired token
    await prisma.passwordReset.delete({
      where: { id: passwordReset.id }
    });
    throw new Error('Reset token has expired');
  }

  // Check if token has already been used
  if (passwordReset.used) {
    throw new Error('Reset token has already been used');
  }

  try {
    // Hash the new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Update user password
    await prisma.user.update({
      where: { id: passwordReset.userId },
      data: { password: hashedPassword }
    });

    // Mark token as used
    await prisma.passwordReset.update({
      where: { id: passwordReset.id },
      data: { used: true }
    });

    // Send confirmation email
    await emailService.sendPasswordResetConfirmationEmail(
      passwordReset.user.email, 
      passwordReset.user.name
    );

    return { message: 'Password has been reset successfully' };
  } catch (error) {
    console.error('Error in resetPassword:', error);
    throw new Error('Failed to reset password');
  }
};

module.exports = {
  register,
  login,
  refresh,
  forgotPassword,
  resetPassword,
};
