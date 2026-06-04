const router = require('express').Router();
const controller = require('../controllers/wholeseller.controller');
const auth = require('../middleware/auth');
const role = require('../middleware/roles');

// Sab routes admin only
router.post('/', auth, role('admin'), controller.createWholeseller);
router.get('/', auth, role('admin'), controller.getAllWholesellers);
router.get('/pending-dues', auth, role('admin'), controller.getPendingDues);
router.get('/:id', auth, role('admin'), controller.getWholeseller);
router.put('/:id', auth, role('admin'), controller.updateWholeseller);

// Maal aaya — wholeseller ne maal diya
router.post('/:id/maal-aaya', auth, role('admin'), controller.maalAaya);

// Payment ki — humne unhe paise diye
router.post('/:id/payment-kiya', auth, role('admin'), controller.paymentKiya);

module.exports = router;
