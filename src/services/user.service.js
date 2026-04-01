'use strict';

const User = require('../models/User');

/**
 * Create a new user (Admin only)
 */
const createUser = async ({ name, email, password, role }) => {
  const existing = await User.findOne({ email });
  if (existing) {
    const err = new Error('Email already in use');
    err.statusCode = 409;
    throw err;
  }
  const user = await User.create({ name, email, password, role });
  return user.toSafeObject();
};

/**
 * Get all users with optional pagination
 */
const getAllUsers = async ({ page = 1, limit = 10, role, isActive }) => {
  const query = {};
  if (role)                        query.role     = role;
  if (isActive !== undefined)      query.isActive = isActive === 'true';

  const skip  = (page - 1) * limit;
  const total = await User.countDocuments(query);
  const users = await User.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  return { users, total };
};

/**
 * Get a single user by id
 */
const getUserById = async (id) => {
  const user = await User.findById(id);
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
  return user;
};

/**
 * Update role and/or isActive status
 */
const updateUser = async (id, updates) => {
  const allowed = ['role', 'isActive', 'name'];
  const sanitised = {};
  allowed.forEach((k) => {
    if (updates[k] !== undefined) sanitised[k] = updates[k];
  });

  const user = await User.findByIdAndUpdate(id, sanitised, {
    new:        true,
    runValidators: true,
  });

  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
  return user;
};

/**
 * Delete a user
 */
const deleteUser = async (id) => {
  const user = await User.findByIdAndDelete(id);
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
};

module.exports = { createUser, getAllUsers, getUserById, updateUser, deleteUser };
