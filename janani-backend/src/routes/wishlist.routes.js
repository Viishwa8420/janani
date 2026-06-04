const router = require('express').Router();
const controller = require('../controllers/wishlist.controller');
const auth = require('../middleware/auth');
const firstLogin = require('../middleware/firstLogin');

// Sab wishlist routes ke liye:
// 1. Login hona chahiye (auth)
// 2. Password reset ho chuka hona chahiye (firstLogin)

router.get('/', auth, firstLogin, controller.getWishlist);
router.post('/add', auth, firstLogin, controller.addToWishlist);
router.delete('/remove/:productId', auth, firstLogin, controller.removeFromWishlist);
router.delete('/clear', auth, firstLogin, controller.clearWishlist);

module.exports = router;