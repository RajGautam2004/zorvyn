'use strict';

const { Router } = require('express');
const { body, param, query } = require('express-validator');
const recordCtrl = require('../controllers/record.controller');
const { authenticate, authorize } = require('../middlewares/auth');
const { validate }                = require('../middlewares/validate');
const { ROLES, RECORD_TYPES }     = require('../config/constants');
const { CATEGORIES }              = require('../models/Record');

const router = Router();

// All record routes require authentication
router.use(authenticate);

/**
 * @swagger
 * tags:
 *   name: Records
 *   description: Financial record management
 */

/**
 * @swagger
 * /api/records:
 *   post:
 *     summary: Create a financial record (Admin only)
 *     tags: [Records]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount, type, category]
 *             properties:
 *               userId:   { type: string, description: "Optional – defaults to self" }
 *               amount:   { type: number, example: 5000 }
 *               type:     { type: string, enum: [income, expense] }
 *               category: { type: string, example: salary }
 *               date:     { type: string, format: date }
 *               notes:    { type: string }
 *     responses:
 *       201: { description: Record created }
 *   get:
 *     summary: Get records with filters and pagination (Analyst + Admin)
 *     tags: [Records]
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
 *         name: type
 *         schema: { type: string, enum: [income, expense] }
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *       - in: query
 *         name: startDate
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: endDate
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: sortBy
 *         schema: { type: string, example: date }
 *       - in: query
 *         name: sortOrder
 *         schema: { type: string, enum: [asc, desc], default: desc }
 *     responses:
 *       200: { description: Paginated list of records }
 */
router
  .route('/')
  .post(
    authorize(ROLES.ADMIN),
    [
      body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be a positive number'),
      body('type').isIn(Object.values(RECORD_TYPES)).withMessage('Type must be income or expense'),
      body('category').isIn(CATEGORIES).withMessage(`Category must be one of: ${CATEGORIES.join(', ')}`),
      body('date').optional().isISO8601().withMessage('Date must be valid ISO 8601 format'),
      body('notes').optional().isLength({ max: 500 }).withMessage('Notes max 500 chars'),
      body('userId').optional().isMongoId().withMessage('Invalid userId'),
    ],
    validate,
    recordCtrl.createRecord
  )
  .get(
    authorize(ROLES.ANALYST, ROLES.ADMIN),
    [
      query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
      query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1–100'),
      query('type').optional().isIn(Object.values(RECORD_TYPES)).withMessage('Invalid type'),
      query('category').optional().isIn(CATEGORIES).withMessage('Invalid category'),
      query('startDate').optional().isISO8601().withMessage('startDate must be ISO 8601'),
      query('endDate').optional().isISO8601().withMessage('endDate must be ISO 8601'),
    ],
    validate,
    recordCtrl.getRecords
  );

/**
 * @swagger
 * /api/records/{id}:
 *   get:
 *     summary: Get a single record (Analyst + Admin)
 *     tags: [Records]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Record data }
 *       404: { description: Not found }
 *   patch:
 *     summary: Update a record (Admin only)
 *     tags: [Records]
 *     security:
 *       - bearerAuth: []
 *   delete:
 *     summary: Delete a record (Admin only)
 *     tags: [Records]
 *     security:
 *       - bearerAuth: []
 */
router
  .route('/:id')
  .get(
    authorize(ROLES.ANALYST, ROLES.ADMIN),
    [param('id').isMongoId().withMessage('Invalid record ID')],
    validate,
    recordCtrl.getRecordById
  )
  .patch(
    authorize(ROLES.ADMIN),
    [
      param('id').isMongoId().withMessage('Invalid record ID'),
      body('amount').optional().isFloat({ min: 0.01 }).withMessage('Amount must be > 0'),
      body('type').optional().isIn(Object.values(RECORD_TYPES)),
      body('category').optional().isIn(CATEGORIES),
      body('date').optional().isISO8601(),
      body('notes').optional().isLength({ max: 500 }),
    ],
    validate,
    recordCtrl.updateRecord
  )
  .delete(
    authorize(ROLES.ADMIN),
    [param('id').isMongoId().withMessage('Invalid record ID')],
    validate,
    recordCtrl.deleteRecord
  );

module.exports = router;
