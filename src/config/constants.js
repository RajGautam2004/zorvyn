'use strict';

/**
 * Application-wide constants
 */
const ROLES = Object.freeze({
  VIEWER:  'viewer',
  ANALYST: 'analyst',
  ADMIN:   'admin',
});

const RECORD_TYPES = Object.freeze({
  INCOME:  'income',
  EXPENSE: 'expense',
});

const HTTP_STATUS = Object.freeze({
  OK:        200,
  CREATED:   201,
  BAD_REQ:   400,
  UNAUTH:    401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT:  409,
  SERVER_ERR: 500,
});

module.exports = { ROLES, RECORD_TYPES, HTTP_STATUS };
