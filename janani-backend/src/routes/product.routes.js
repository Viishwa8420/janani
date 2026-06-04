const router = require('express').Router();
const controller = require('../controllers/product.controller');
const auth = require('../middleware/auth');
const role = require('../middleware/roles');

// ─── Public Routes ─────────────────────────────
router.get('/', controller.getProducts);
router.get('/new-arrivals', controller.getNewArrivals);
router.get('/by-category', controller.getProductsByCategory);

// ─── Admin Routes ──────────────────────────────
router.get('/admin/all', auth, role('admin'), controller.adminGetProducts);
router.get('/admin/deleted', auth, role('admin'), controller.getDeletedProducts);

// ─── Single product (public) — MUST be after /admin routes ──
router.get('/:id', controller.getProduct);

// ─── Admin CRUD ────────────────────────────────
router.post('/', auth, role('admin'), controller.createProduct);
router.put('/:id', auth, role('admin'), controller.updateProduct);
router.patch('/:id/stock', auth, role('admin'), controller.updateStock);
router.patch('/:id/toggle-new-arrival', auth, role('admin'), controller.toggleNewArrival);
router.patch('/:id/soft-delete', auth, role('admin'), controller.softDeleteProduct);
router.patch('/:id/restore', auth, role('admin'), controller.restoreProduct);

module.exports = router;
