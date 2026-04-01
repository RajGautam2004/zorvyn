'use strict';

const Record = require('../models/Record');
const { paginate } = require('../utils/helpers');

/**
 * Build a filter object from query params
 */
const buildFilter = ({ startDate, endDate, category, type, userId }) => {
  const filter = {};

  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filter.date.$lte = end;
    }
  }

  if (category) filter.category = category;
  if (type)     filter.type     = type;
  if (userId)   filter.userId   = userId;

  return filter;
};

/**
 * Create a financial record
 */
const createRecord = async (data) => {
  return Record.create(data);
};

/**
 * Get records with filters and pagination
 */
const getRecords = async (queryParams) => {
  const {
    page     = 1,
    limit    = 10,
    sortBy   = 'date',
    sortOrder = 'desc',
    ...filterParams
  } = queryParams;

  const filter  = buildFilter(filterParams);
  const skip    = (Number(page) - 1) * Number(limit);
  const sortDir = sortOrder === 'asc' ? 1 : -1;

  const [records, total] = await Promise.all([
    Record.find(filter)
      .populate('userId', 'name email role')
      .sort({ [sortBy]: sortDir })
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    Record.countDocuments(filter),
  ]);

  return {
    records,
    pagination: paginate(total, Number(page), Number(limit)),
  };
};

/**
 * Get a single record by id
 */
const getRecordById = async (id) => {
  const record = await Record.findById(id).populate('userId', 'name email role');
  if (!record) {
    const err = new Error('Record not found');
    err.statusCode = 404;
    throw err;
  }
  return record;
};

/**
 * Update a record
 */
const updateRecord = async (id, data) => {
  const record = await Record.findByIdAndUpdate(id, data, {
    new:           true,
    runValidators: true,
  }).populate('userId', 'name email role');

  if (!record) {
    const err = new Error('Record not found');
    err.statusCode = 404;
    throw err;
  }
  return record;
};

/**
 * Delete a record
 */
const deleteRecord = async (id) => {
  const record = await Record.findByIdAndDelete(id);
  if (!record) {
    const err = new Error('Record not found');
    err.statusCode = 404;
    throw err;
  }
};

module.exports = { createRecord, getRecords, getRecordById, updateRecord, deleteRecord };
