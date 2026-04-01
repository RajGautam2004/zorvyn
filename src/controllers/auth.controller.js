'use strict';

const authService  = require('../services/auth.service');
const { sendResponse, asyncHandler } = require('../utils/helpers');
const { HTTP_STATUS } = require('../config/constants');

/**
 * POST /api/auth/register
 */
const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  const result = await authService.register({ name, email, password, role });
  return sendResponse(res, HTTP_STATUS.CREATED, true, 'User registered successfully', result);
});

/**
 * POST /api/auth/login
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await authService.login({ email, password });
  return sendResponse(res, HTTP_STATUS.OK, true, 'Login successful', result);
});

/**
 * GET /api/auth/me
 */
const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getMe(req.user._id);
  return sendResponse(res, HTTP_STATUS.OK, true, 'Profile fetched', user);
});

module.exports = { register, login, getMe };
