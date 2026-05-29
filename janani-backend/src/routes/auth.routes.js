const router = require('express').Router();
const controller = require('../controllers/auth.controller');
const auth = require('../middleware/auth');
const role = require('../middleware/roles');

// Public routes — koi bhi access kar sakta hai
router.post('/login', controller.login);

// Customer — sirf logged in customer
router.post('/reset-password', auth, controller.resetPassword);

// Auth check — apni info dekhna
router.get('/me', auth, controller.getMe);

// Admin only routes
router.post('/create-customer', auth, role('admin'), controller.createCustomer);
router.put('/reset/:customerId', auth, role('admin'), controller.adminResetPassword);

module.exports = router;