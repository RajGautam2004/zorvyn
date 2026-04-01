'use strict';

const { validationResult } = require('express-validator');
const { HTTP_STATUS }      = require('../config/constants');

/**
 * validate — runs after express-validator chains.
 * Collects all errors and returns a unified 400 response.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(HTTP_STATUS.BAD_REQ).json({
      success: false,
      message: 'Validation failed',
      errors:  errors.array().map(e => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

module.exports = { validate };
