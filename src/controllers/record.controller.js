'use strict';

const recordService = require('../services/record.service');
const { sendResponse, asyncHandler } = require('../utils/helpers');
const { HTTP_STATUS } = require('../config/constants');

/**
 * POST /api/records  (Admin only)
 */
const createRecord = asyncHandler(async (req, res) => {
  // Allow admin to specify userId; default to self
  const data = {
    ...req.body,
    userId: req.body.userId || req.user._id,
  };
  const record = await recordService.createRecord(data);
  return sendResponse(res, HTTP_STATUS.CREATED, true, 'Record created successfully', record);
});

/**
 * GET /api/records  (Analyst + Admin)
 * Supports: ?page, ?limit, ?startDate, ?endDate, ?category, ?type, ?sortBy, ?sortOrder, ?userId
 */
const getRecords = asyncHandler(async (req, res) => {
  const result = await recordService.getRecords(req.query);
  return sendResponse(res, HTTP_STATUS.OK, true, 'Records fetched successfully', result);
});

/**
 * GET /api/records/:id  (Analyst + Admin)
 */
const getRecordById = asyncHandler(async (req, res) => {
  const record = await recordService.getRecordById(req.params.id);
  return sendResponse(res, HTTP_STATUS.OK, true, 'Record fetched successfully', record);
});

/**
 * PATCH /api/records/:id  (Admin only)
 */
const updateRecord = asyncHandler(async (req, res) => {
  const record = await recordService.updateRecord(req.params.id, req.body);
  return sendResponse(res, HTTP_STATUS.OK, true, 'Record updated successfully', record);
});

/**
 * DELETE /api/records/:id  (Admin only)
 */
const deleteRecord = asyncHandler(async (req, res) => {
  await recordService.deleteRecord(req.params.id);
  return sendResponse(res, HTTP_STATUS.OK, true, 'Record deleted successfully');
});

module.exports = { createRecord, getRecords, getRecordById, updateRecord, deleteRecord };
