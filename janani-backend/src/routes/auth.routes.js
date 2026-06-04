const router = require('express').Router();
const controller = require('../controllers/auth.controller');
const auth = require('../middleware/auth');
const role = require('../middleware/roles');

// Public
router.post('/login', controller.login);

// Customer
router.post('/reset-password', auth, controller.resetPassword);
router.get('/me', auth, controller.getMe);

// Admin only
router.post('/create-customer', auth, role('admin'), controller.createCustomer);
router.get('/customers', auth, role('admin'), controller.getCustomers);
router.put('/reset/:customerId', auth, role('admin'), controller.adminResetPassword);

module.exports = router;
