const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const { success, error } = require('../utils/response');

// ─── Get My Wishlist ───────────────────────────
exports.getWishlist = async (req, res) => {
  try {
    let wishlist = await Wishlist.findOne({
      user: req.user.id
    }).populate('products.product');

    if (!wishlist) {
      return success(res, { products: [] }, 'Wishlist is empty');
    }

    return success(res, wishlist, 'Wishlist fetched');

  } catch (err) {
    return error(res, err.message);
  }
};

// ─── Add To Wishlist ───────────────────────────
exports.addToWishlist = async (req, res) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return error(res, 'Product ID is required', 400);
    }

    // Product exist karta hai?
    const product = await Product.findById(productId);

    if (!product) {
      return error(res, 'Product not found', 404);
    }

    let wishlist = await Wishlist.findOne({ user: req.user.id });

    if (!wishlist) {
      // Pehli baar wishlist bana raha hai
      wishlist = await Wishlist.create({
        user: req.user.id,
        products: [{ product: productId }]
      });
    } else {
      // Already wishlist hai — duplicate check
      const alreadyExists = wishlist.products.some(
        item => item.product.toString() === productId
      );

      if (alreadyExists) {
        return error(res, 'Product already in wishlist', 400);
      }

      wishlist.products.push({ product: productId });
      await wishlist.save();
    }

    await wishlist.populate('products.product');

    return success(res, wishlist, 'Product added to wishlist');

  } catch (err) {
    return error(res, err.message);
  }
};

// ─── Remove From Wishlist ──────────────────────
exports.removeFromWishlist = async (req, res) => {
  try {
    const { productId } = req.params;

    const wishlist = await Wishlist.findOne({ user: req.user.id });

    if (!wishlist) {
      return error(res, 'Wishlist not found', 404);
    }

    const productExists = wishlist.products.some(
      item => item.product.toString() === productId
    );

    if (!productExists) {
      return error(res, 'Product not in wishlist', 404);
    }

    wishlist.products = wishlist.products.filter(
      item => item.product.toString() !== productId
    );

    await wishlist.save();

    return success(res, wishlist, 'Product removed from wishlist');

  } catch (err) {
    return error(res, err.message);
  }
};

// ─── Clear Wishlist ────────────────────────────
exports.clearWishlist = async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ user: req.user.id });

    if (!wishlist) {
      return error(res, 'Wishlist not found', 404);
    }

    wishlist.products = [];
    await wishlist.save();

    return success(res, wishlist, 'Wishlist cleared');

  } catch (err) {
    return error(res, err.message);
  }
};
