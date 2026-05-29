require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const createAdmin = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const existing = await User.findOne({ phone: '9999999999' });

  if (existing) {
    console.log('Admin already exists');
    process.exit();
  }

  const hashed = await bcrypt.hash('Admin@1234', 10);

  await User.create({
    name: 'Janani Admin',
    phone: '9999999999',
    password: hashed,
    role: 'admin',
    isPasswordReset: true
  });

  console.log('Admin created successfully');
  console.log('Phone: 9999999999');
  console.log('Password: Admin@1234');
  process.exit();
};

createAdmin();