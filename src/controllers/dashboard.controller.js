'use strict';

const dashboardService = require('../services/dashboard.service');
const { sendResponse, asyncHandler } = require('../utils/helpers');
const { HTTP_STATUS }  = require('../config/constants');

/**
 * GET /api/dashboard/summary  (Viewer + Analyst + Admin)
 */
const getSummary = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const filter = {};
  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = new Date(startDate);
    if (endDate)   filter.date.$lte = new Date(endDate);
  }
  const data = await dashboardService.getSummary(filter);
  return sendResponse(res, HTTP_STATUS.OK, true, 'Summary fetched', data);
});

/**
 * GET /api/dashboard/category  (Analyst + Admin)
 */
const getCategoryBreakdown = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const filter = {};
  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = new Date(startDate);
    if (endDate)   filter.date.$lte = new Date(endDate);
  }
  const data = await dashboardService.getCategoryBreakdown(filter);
  return sendResponse(res, HTTP_STATUS.OK, true, 'Category breakdown fetched', data);
});

/**
 * GET /api/dashboard/recent  (Analyst + Admin)
 */
const getRecentRecords = asyncHandler(async (req, res) => {
  const { limit = 5 } = req.query;
  const data = await dashboardService.getRecentRecords(limit);
  return sendResponse(res, HTTP_STATUS.OK, true, 'Recent records fetched', data);
});

/**
 * GET /api/dashboard/trends  (Analyst + Admin)
 */
const getMonthlyTrends = asyncHandler(async (req, res) => {
  const { months = 12 } = req.query;
  const data = await dashboardService.getMonthlyTrends(months);
  return sendResponse(res, HTTP_STATUS.OK, true, 'Monthly trends fetched', data);
});

module.exports = { getSummary, getCategoryBreakdown, getRecentRecords, getMonthlyTrends };
