'use strict';

const { Router } = require('express');
const dashCtrl   = require('../controllers/dashboard.controller');
const { authenticate, authorize } = require('../middlewares/auth');
const { ROLES }  = require('../config/constants');

const router = Router();

// All dashboard routes require authentication
router.use(authenticate);

/**
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: Dashboard aggregation endpoints
 */

/**
 * @swagger
 * /api/dashboard/summary:
 *   get:
 *     summary: Get financial summary (Viewer + Analyst + Admin)
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: endDate
 *         schema: { type: string, format: date }
 *     responses:
 *       200:
 *         description: Total income, expense, net balance
 */
router.get(
  '/summary',
  authorize(ROLES.VIEWER, ROLES.ANALYST, ROLES.ADMIN),
  dashCtrl.getSummary
);

/**
 * @swagger
 * /api/dashboard/category:
 *   get:
 *     summary: Category-wise aggregation (Analyst + Admin)
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Category breakdown
 */
router.get(
  '/category',
  authorize(ROLES.ANALYST, ROLES.ADMIN),
  dashCtrl.getCategoryBreakdown
);

/**
 * @swagger
 * /api/dashboard/recent:
 *   get:
 *     summary: Last N records (Analyst + Admin)
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 5 }
 *     responses:
 *       200:
 *         description: Recent records
 */
router.get(
  '/recent',
  authorize(ROLES.ANALYST, ROLES.ADMIN),
  dashCtrl.getRecentRecords
);

/**
 * @swagger
 * /api/dashboard/trends:
 *   get:
 *     summary: Monthly income/expense trends (Analyst + Admin)
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: months
 *         schema: { type: integer, default: 12 }
 *     responses:
 *       200:
 *         description: Monthly aggregation data
 */
router.get(
  '/trends',
  authorize(ROLES.ANALYST, ROLES.ADMIN),
  dashCtrl.getMonthlyTrends
);

module.exports = router;
