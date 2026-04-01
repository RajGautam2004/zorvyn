'use strict';

/**
 * Seed Script — populates demo users and financial records.
 * Run: node scripts/seed.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User     = require('../src/models/User');
const Record   = require('../src/models/Record');
const { CATEGORIES } = require('../src/models/Record');

// ── Demo users ────────────────────────────────────────────────────────────────
const DEMO_USERS = [
  {
    name:     'Super Admin',
    email:    'admin@finance.com',
    password: 'admin123',
    role:     'admin',
    isActive: true,
  },
  {
    name:     'Jane Analyst',
    email:    'analyst@finance.com',
    password: 'analyst123',
    role:     'analyst',
    isActive: true,
  },
  {
    name:     'Bob Viewer',
    email:    'viewer@finance.com',
    password: 'viewer123',
    role:     'viewer',
    isActive: true,
  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────
const randBetween = (min, max) =>
  parseFloat((Math.random() * (max - min) + min).toFixed(2));

const randItem = (arr) => arr[Math.floor(Math.random() * arr.length)];

const randomDate = (daysBack = 365) => {
  const d = new Date();
  d.setDate(d.getDate() - Math.floor(Math.random() * daysBack));
  return d;
};

const INCOME_CATEGORIES  = ['salary', 'freelance', 'investment', 'gift', 'other_income'];
const EXPENSE_CATEGORIES = [
  'food', 'rent', 'utilities', 'transport', 'healthcare',
  'entertainment', 'education', 'shopping', 'insurance', 'other_expense',
];

const SAMPLE_NOTES = [
  'Monthly payment',
  'Online transaction',
  'Cash withdrawal',
  'Direct deposit',
  'Recurring bill',
  'One-time purchase',
  'End-of-month settlement',
  null,
  null, // allowing some records without notes
];

// ── Seed ──────────────────────────────────────────────────────────────────────
const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅  Connected to MongoDB');

    // Clean existing data
    await Promise.all([User.deleteMany({}), Record.deleteMany({})]);
    console.log('🗑️   Cleared existing users and records');

    // Create users (password hashing handled by pre-save hook)
    const createdUsers = await User.insertMany(
      DEMO_USERS.map((u) => new User(u)) // instantiate for hooks
    );

    // insertMany skips hooks; use create instead
    await User.deleteMany({});
    const users = [];
    for (const u of DEMO_USERS) {
      users.push(await User.create(u));
    }
    console.log(`👤  Created ${users.length} demo users:`);
    users.forEach((u) => console.log(`    • ${u.role.padEnd(8)} | ${u.email}`));

    // Generate 50 sample records spread across all users (admin + analyst)
    const eligibleUsers = users.filter((u) => ['admin', 'analyst'].includes(u.role));
    const records = [];

    for (let i = 0; i < 50; i++) {
      const type     = i % 3 === 0 ? 'income' : 'expense';
      const category = type === 'income'
        ? randItem(INCOME_CATEGORIES)
        : randItem(EXPENSE_CATEGORIES);

      records.push({
        userId:   randItem(eligibleUsers)._id,
        amount:   type === 'income' ? randBetween(500, 10000) : randBetween(10, 3000),
        type,
        category,
        date:     randomDate(365),
        notes:    randItem(SAMPLE_NOTES),
      });
    }

    await Record.insertMany(records);
    console.log(`📊  Created ${records.length} sample financial records`);

    console.log('\n🎉  Seed complete! Demo credentials:');
    console.log('    ┌────────────────────────────────────────────┐');
    console.log('    │ Role    │ Email                │ Password   │');
    console.log('    ├─────────┼──────────────────────┼────────────┤');
    console.log('    │ admin   │ admin@finance.com    │ admin123   │');
    console.log('    │ analyst │ analyst@finance.com  │ analyst123 │');
    console.log('    │ viewer  │ viewer@finance.com   │ viewer123  │');
    console.log('    └─────────┴──────────────────────┴────────────┘');

  } catch (err) {
    console.error('❌  Seed failed:', err.message);
  } finally {
    await mongoose.disconnect();
    console.log('🔌  Disconnected from MongoDB');
  }
};

seed();
