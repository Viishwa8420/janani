const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { success, error } = require('../utils/response');

// ─── Admin Login ───────────────────────────────
exports.login = async (req, res) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return error(res, 'Phone and password are required', 400);
    }

    const user = await User.findOne({ phone });

    if (!user) {
      return error(res, 'User not found', 404);
    }

    if (!user.isActive) {
      return error(res, 'Account is deactivated', 403);
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return error(res, 'Invalid password', 401);
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return success(res, {
      token,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        role: user.role,
        isPasswordReset: user.isPasswordReset
      }
    }, 'Login successful');

  } catch (err) {
    return error(res, err.message);
  }
};

// ─── Admin: Customer Create ────────────────────
exports.createCustomer = async (req, res) => {
  try {
    const { name, phone } = req.body;

    if (!name || !phone) {
      return error(res, 'Name and phone are required', 400);
    }

    const existing = await User.findOne({ phone });
    if (existing) {
      return error(res, 'Customer with this phone already exists', 400);
    }

    const defaultPassword = process.env.DEFAULT_PASSWORD;
    const hashed = await bcrypt.hash(defaultPassword, 10);

    const customer = await User.create({
      name, phone,
      password: hashed,
      role: 'customer',
      isPasswordReset: false
    });

    return success(res, {
      id: customer._id,
      name: customer.name,
      phone: customer.phone,
      role: customer.role,
      defaultPassword
    }, 'Customer created successfully', 201);

  } catch (err) {
    return error(res, err.message);
  }
};

// ─── Admin: Get All Customers ──────────────────
exports.getCustomers = async (req, res) => {
  try {
    const customers = await User.find({ role: 'customer' })
      .select('-password')
      .sort({ createdAt: -1 });

    return success(res, customers, 'Customers fetched');
  } catch (err) {
    return error(res, err.message);
  }
};

// ─── Customer: Reset Own Password ─────────────
exports.resetPassword = async (req, res) => {
  try {
    const { newPassword } = req.body;

    if (!newPassword) {
      return error(res, 'New password is required', 400);
    }

    if (newPassword.length < 6) {
      return error(res, 'Password must be at least 6 characters', 400);
    }

    if (newPassword === process.env.DEFAULT_PASSWORD) {
      return error(res, 'New password cannot be same as default password', 400);
    }

    const hashed = await bcrypt.hash(newPassword, 10);

    await User.findByIdAndUpdate(req.user.id, {
      password: hashed,
      isPasswordReset: true
    });

    return success(res, null, 'Password reset successful. You can now access the site');

  } catch (err) {
    return error(res, err.message);
  }
};

// ─── Admin: Reset Any Customer Password ───────
exports.adminResetPassword = async (req, res) => {
  try {
    const { customerId } = req.params;

    const user = await User.findById(customerId);
    if (!user) {
      return error(res, 'Customer not found', 404);
    }

    const defaultPassword = process.env.DEFAULT_PASSWORD;
    const hashed = await bcrypt.hash(defaultPassword, 10);

    await User.findByIdAndUpdate(customerId, {
      password: hashed,
      isPasswordReset: false
    });

    return success(res, null, `Password reset to default for ${user.name}`);

  } catch (err) {
    return error(res, err.message);
  }
};

// ─── Get Current User ──────────────────────────
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    return success(res, user, 'User fetched');
  } catch (err) {
    return error(res, err.message);
  }
};
