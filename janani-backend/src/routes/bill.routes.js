const router = require('express').Router();
const controller = require('../controllers/bill.controller');
const auth = require('../middleware/auth');
const role = require('../middleware/roles');

router.post('/', auth, role('admin'), controller.createBill);
router.get('/today', auth, role('admin'), controller.todaySummary);
router.get('/deleted', auth, role('admin'), controller.getDeletedBills);
router.get('/customer/:customerId', auth, role('admin'), controller.getCustomerBills);
router.get('/', auth, role('admin'), controller.getAllBills);
router.get('/:id', auth, role('admin'), controller.getBill);
router.patch('/:id/payment', auth, role('admin'), controller.updatePaymentStatus);
router.patch('/:id/soft-delete', auth, role('admin'), controller.softDeleteBill);
router.patch('/:id/restore', auth, role('admin'), controller.restoreBill);

module.exports = router;
