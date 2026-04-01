'use strict';

const userService  = require('../services/user.service');
const { sendResponse, asyncHandler, paginate } = require('../utils/helpers');
const { HTTP_STATUS } = require('../config/constants');

/**
 * POST /api/users  (Admin only)
 */
const createUser = asyncHandler(async (req, res) => {
  const user = await userService.createUser(req.body);
  return sendResponse(res, HTTP_STATUS.CREATED, true, 'User created successfully', user);
});

/**
 * GET /api/users  (Admin only)
 */
const getAllUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, role, isActive } = req.query;
  const { users, total } = await userService.getAllUsers({ page, limit, role, isActive });
  return sendResponse(res, HTTP_STATUS.OK, true, 'Users fetched successfully', {
    users,
    pagination: paginate(total, Number(page), Number(limit)),
  });
});

/**
 * GET /api/users/:id  (Admin only)
 */
const getUserById = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id);
  return sendResponse(res, HTTP_STATUS.OK, true, 'User fetched successfully', user);
});

/**
 * PATCH /api/users/:id  (Admin only) — update role / isActive
 */
const updateUser = asyncHandler(async (req, res) => {
  const user = await userService.updateUser(req.params.id, req.body);
  return sendResponse(res, HTTP_STATUS.OK, true, 'User updated successfully', user);
});

/**
 * DELETE /api/users/:id  (Admin only)
 */
const deleteUser = asyncHandler(async (req, res) => {
  await userService.deleteUser(req.params.id);
  return sendResponse(res, HTTP_STATUS.OK, true, 'User deleted successfully');
});

module.exports = { createUser, getAllUsers, getUserById, updateUser, deleteUser };
