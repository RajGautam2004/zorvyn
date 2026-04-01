'use strict';

const mongoose = require('mongoose');
const { RECORD_TYPES } = require('../config/constants');

const CATEGORIES = [
  'salary', 'freelance', 'investment', 'gift', 'other_income',
  'food', 'rent', 'utilities', 'transport', 'healthcare',
  'entertainment', 'education', 'shopping', 'insurance', 'other_expense',
];

const recordSchema = new mongoose.Schema(
  {
    userId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'userId is required'],
      index:    true,
    },
    amount: {
      type:     Number,
      required: [true, 'Amount is required'],
      min:      [0.01, 'Amount must be greater than 0'],
    },
    type: {
      type:     String,
      enum:     Object.values(RECORD_TYPES),
      required: [true, 'Type is required (income | expense)'],
      index:    true,
    },
    category: {
      type:     String,
      enum:     CATEGORIES,
      required: [true, 'Category is required'],
      index:    true,
    },
    date: {
      type:    Date,
      default: Date.now,
      index:   true,
    },
    notes: {
      type:      String,
      trim:      true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
    },
  },
  { timestamps: true }
);

// Compound index for common dashboard queries
recordSchema.index({ date: -1, type: 1 });
recordSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model('Record', recordSchema);
module.exports.CATEGORIES = CATEGORIES;
