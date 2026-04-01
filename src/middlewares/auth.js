'use strict';

const jwt        = require('jsonwebtoken');
const User       = require('../models/User');
const { HTTP_STATUS } = require('../config/constants');

/**
 * authenticate — verifies the JWT in the Authorization header.
 * Attaches the user document (without password) to req.user.
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(HTTP_STATUS.UNAUTH).json({
        success: false,
        message: 'Access denied. No token provided.',
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(HTTP_STATUS.UNAUTH).json({
        success: false,
        message: 'Token is no longer valid. User not found.',
      });
    }

    if (!user.isActive) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: 'Your account has been deactivated. Contact an administrator.',
      });
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(HTTP_STATUS.UNAUTH).json({
        success: false,
        message: 'Token has expired. Please log in again.',
      });
    }
    return res.status(HTTP_STATUS.UNAUTH).json({
      success: false,
      message: 'Invalid token.',
    });
  }
};

/**
 * authorize — RBAC guard factory.
 * Usage: router.get('/route', authenticate, authorize('admin', 'analyst'), handler)
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(HTTP_STATUS.UNAUTH).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: `Access denied. Required role(s): ${allowedRoles.join(', ')}. Your role: ${req.user.role}.`,
      });
    }

    next();
  };
};

module.exports = { authenticate, authorize };
