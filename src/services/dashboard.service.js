'use strict';

const Record = require('../models/Record');

/**
 * GET /dashboard/summary
 * Returns total income, total expense, net balance
 */
const getSummary = async (filter = {}) => {
  const result = await Record.aggregate([
    { $match: filter },
    {
      $group: {
        _id:          '$type',
        total:        { $sum: '$amount' },
        count:        { $sum: 1 },
        avgAmount:    { $avg: '$amount' },
      },
    },
  ]);

  const summary = { totalIncome: 0, totalExpense: 0, incomeCount: 0, expenseCount: 0 };

  result.forEach((r) => {
    if (r._id === 'income') {
      summary.totalIncome  = r.total;
      summary.incomeCount  = r.count;
      summary.avgIncome    = parseFloat(r.avgAmount.toFixed(2));
    } else {
      summary.totalExpense  = r.total;
      summary.expenseCount  = r.count;
      summary.avgExpense    = parseFloat(r.avgAmount.toFixed(2));
    }
  });

  summary.netBalance  = parseFloat((summary.totalIncome - summary.totalExpense).toFixed(2));
  summary.totalIncome  = parseFloat(summary.totalIncome.toFixed(2));
  summary.totalExpense = parseFloat(summary.totalExpense.toFixed(2));

  return summary;
};

/**
 * GET /dashboard/category
 * Returns category-wise aggregation
 */
const getCategoryBreakdown = async (filter = {}) => {
  const result = await Record.aggregate([
    { $match: filter },
    {
      $group: {
        _id:   { category: '$category', type: '$type' },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    {
      $group: {
        _id:   '$_id.category',
        types: {
          $push: {
            type:  '$_id.type',
            total: '$total',
            count: '$count',
          },
        },
        categoryTotal: { $sum: '$total' },
      },
    },
    { $sort: { categoryTotal: -1 } },
    {
      $project: {
        _id:           0,
        category:      '$_id',
        categoryTotal: { $round: ['$categoryTotal', 2] },
        types:         1,
      },
    },
  ]);

  return result;
};

/**
 * GET /dashboard/recent
 * Returns last N records (default 5)
 */
const getRecentRecords = async (limit = 5) => {
  return Record.find()
    .populate('userId', 'name email')
    .sort({ date: -1 })
    .limit(Number(limit))
    .lean();
};

/**
 * GET /dashboard/trends
 * Monthly aggregation for the past N months (default 12)
 */
const getMonthlyTrends = async (months = 12) => {
  const since = new Date();
  since.setMonth(since.getMonth() - Number(months));
  since.setDate(1);
  since.setHours(0, 0, 0, 0);

  const result = await Record.aggregate([
    { $match: { date: { $gte: since } } },
    {
      $group: {
        _id: {
          year:  { $year:  '$date' },
          month: { $month: '$date' },
          type:  '$type',
        },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    {
      $group: {
        _id:   { year: '$_id.year', month: '$_id.month' },
        items: {
          $push: {
            type:  '$_id.type',
            total: '$total',
            count: '$count',
          },
        },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
    {
      $project: {
        _id:    0,
        year:   '$_id.year',
        month:  '$_id.month',
        period: {
          $concat: [
            { $toString: '$_id.year' },
            '-',
            {
              $cond: [
                { $lt: ['$_id.month', 10] },
                { $concat: ['0', { $toString: '$_id.month' }] },
                { $toString: '$_id.month' },
              ],
            },
          ],
        },
        items: 1,
      },
    },
  ]);

  // Flatten into income/expense per period
  return result.map((r) => {
    const income  = r.items.find(i => i.type === 'income')  || { total: 0, count: 0 };
    const expense = r.items.find(i => i.type === 'expense') || { total: 0, count: 0 };
    return {
      period:        r.period,
      year:          r.year,
      month:         r.month,
      totalIncome:   parseFloat(income.total.toFixed(2)),
      totalExpense:  parseFloat(expense.total.toFixed(2)),
      netBalance:    parseFloat((income.total - expense.total).toFixed(2)),
      incomeCount:   income.count,
      expenseCount:  expense.count,
    };
  });
};

module.exports = { getSummary, getCategoryBreakdown, getRecentRecords, getMonthlyTrends };
