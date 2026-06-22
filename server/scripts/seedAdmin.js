// server/scripts/seedAdmin.js
// Run once: node scripts/seedAdmin.js
require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const User     = require('../models/User');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  const exists = await User.findOne({ email: 'admin@leadcrm.io' });
  if (exists) {
    console.log('Admin already exists.');
  } else {
    await User.create({ name: 'Admin User', email: 'admin@leadcrm.io', password: 'admin123', role: 'admin' });
    console.log('✅ Admin created: admin@leadcrm.io / admin123');
  }

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
