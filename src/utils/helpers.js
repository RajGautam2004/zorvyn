'use strict';

/**
 * Utility: build a standardised API response
 */
const sendResponse = (res, statusCode, success, message, data = null) => {
  const body = { success, message };
  if (data !== null) body.data = data;
  return res.status(statusCode).json(body);
};

/**
 * Utility: async wrapper — eliminates try/catch boilerplate in controllers
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

/**
 * Utility: build pagination metadata
 */
const paginate = (total, page, limit) => ({
  total,
  page,
  limit,
  totalPages: Math.ceil(total / limit),
  hasNextPage: page * limit < total,
  hasPrevPage: page > 1,
});

module.exports = { sendResponse, asyncHandler, paginate };
