'use strict';

const { Router } = require('express');
const { body, param } = require('express-validator');
const userCtrl   = require('../controllers/user.controller');
const { authenticate, authorize } = require('../middlewares/auth');
const { validate }                = require('../middlewares/validate');
const { ROLES }                   = require('../config/constants');

const router = Router();

// All user routes require authentication and admin role
router.use(authenticate, authorize(ROLES.ADMIN));

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User management (Admin only)
 */

/**
 * @swagger
 * /api/users:
 *   post:
 *     summary: Create a new user (Admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name:   { type: string, example: Jane Analyst }
 *               email:  { type: string, example: jane@finance.com }
 *               password: { type: string, example: secret123 }
 *               role:   { type: string, enum: [viewer, analyst, admin] }
 *     responses:
 *       201: { description: User created }
 *       403: { description: Forbidden }
 *   get:
 *     summary: Get all users (Admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *       - in: query
 *         name: role
 *         schema: { type: string, enum: [viewer, analyst, admin] }
 *       - in: query
 *         name: isActive
 *         schema: { type: boolean }
 *     responses:
 *       200: { description: List of users with pagination }
 */
router
  .route('/')
  .post(
    [
      body('name').trim().notEmpty().withMessage('Name is required'),
      body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
      body('password').isLength({ min: 6 }).withMessage('Password min 6 chars'),
      body('role').optional().isIn(Object.values(ROLES)).withMessage('Invalid role'),
    ],
    validate,
    userCtrl.createUser
  )
  .get(userCtrl.getAllUsers);

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: Get user by ID (Admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: User data }
 *       404: { description: Not found }
 *   patch:
 *     summary: Update user role or status (Admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               role:     { type: string, enum: [viewer, analyst, admin] }
 *               isActive: { type: boolean }
 *               name:     { type: string }
 *     responses:
 *       200: { description: Updated user }
 *   delete:
 *     summary: Delete a user (Admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Deleted }
 */
router
  .route('/:id')
  .get(
    [param('id').isMongoId().withMessage('Invalid user ID')],
    validate,
    userCtrl.getUserById
  )
  .patch(
    [
      param('id').isMongoId().withMessage('Invalid user ID'),
      body('role').optional().isIn(Object.values(ROLES)).withMessage('Invalid role'),
      body('isActive').optional().isBoolean().withMessage('isActive must be boolean'),
    ],
    validate,
    userCtrl.updateUser
  )
  .delete(
    [param('id').isMongoId().withMessage('Invalid user ID')],
    validate,
    userCtrl.deleteUser
  );

module.exports = router;
