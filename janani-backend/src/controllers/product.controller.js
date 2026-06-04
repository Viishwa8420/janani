const Product = require('../models/Product');
const { success, error } = require('../utils/response');

// ─── Public: All Products ──────────────────────
exports.getProducts = async (req, res) => {
  try {
    const { category, forClass, subject, isNewArrival, search, page = 1, limit = 20 } = req.query;
    const filter = { isAvailable: true, isDeleted: false };
    if (category) filter.category = category;
    if (subject) filter.subject = subject;
    if (forClass) filter.forClass = Number(forClass);
    if (isNewArrival === 'true') filter.isNewArrival = true;
    if (search) filter.name = { $regex: search, $options: 'i' };
    const skip = (Number(page) - 1) * Number(limit);
    const [products, total] = await Promise.all([
      Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Product.countDocuments(filter)
    ]);
    return success(res, { products, pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) } }, 'Products fetched');
  } catch (err) { return error(res, err.message); }
};

// ─── Public: By Category Grouped ──────────────
exports.getProductsByCategory = async (req, res) => {
  try {
    const categories = ['Pathyapustak','Lakhani Samagri','Kala Samagri','Ramakada','Office Samagri','Bag & Accessories','Other'];
    const grouped = {};
    for (const cat of categories) {
      const products = await Product.find({ category: cat, isAvailable: true, isDeleted: false }).sort({ createdAt: -1 }).limit(10);
      if (products.length > 0) grouped[cat] = products;
    }
    return success(res, grouped, 'Products by category fetched');
  } catch (err) { return error(res, err.message); }
};

// ─── Public: New Arrivals ──────────────────────
exports.getNewArrivals = async (req, res) => {
  try {
    const products = await Product.find({ isNewArrival: true, isAvailable: true, isDeleted: false }).sort({ createdAt: -1 }).limit(10);
    return success(res, products, 'New arrivals fetched');
  } catch (err) { return error(res, err.message); }
};

// ─── Public: Single Product ────────────────────
exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, isDeleted: false });
    if (!product) return error(res, 'Product not found', 404);
    return success(res, product, 'Product fetched');
  } catch (err) { return error(res, err.message); }
};

// ─── Admin: Create Product ─────────────────────
exports.createProduct = async (req, res) => {
  try {
    const { name, description, price, stock, category, forClass, subject, isNewArrival, lowStockAlert } = req.body;
    if (!name || !price || !category) return error(res, 'Name, price and category are required', 400);
    const product = await Product.create({
      name, description, price, stock: stock || 0,
      category, forClass: forClass || [],
      subject: subject || 'General',
      isNewArrival: isNewArrival || false,
      lowStockAlert: lowStockAlert || 5,
      isAvailable: (stock || 0) > 0
    });
    return success(res, product, 'Product created successfully', 201);
  } catch (err) { return error(res, err.message); }
};

// ─── Admin: Update Product ─────────────────────
exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, isDeleted: false });
    if (!product) return error(res, 'Product not found', 404);
    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    return success(res, updated, 'Product updated successfully');
  } catch (err) { return error(res, err.message); }
};

// ─── Admin: Update Stock ───────────────────────
exports.updateStock = async (req, res) => {
  try {
    const { stock } = req.body;
    if (stock === undefined || stock < 0) return error(res, 'Valid stock value is required', 400);
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { stock, isAvailable: stock > 0 },
      { new: true }
    );
    if (!product) return error(res, 'Product not found', 404);
    return success(res, product, 'Stock updated successfully');
  } catch (err) { return error(res, err.message); }
};

// ─── Admin: Toggle New Arrival (FIXED) ────────
exports.toggleNewArrival = async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, isDeleted: false });
    if (!product) return error(res, 'Product not found', 404);
    // FIX: use $set instead of save() to avoid validation issues
    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: { isNewArrival: !product.isNewArrival } },
      { new: true }
    );
    return success(res, updated, `${updated.isNewArrival ? 'Marked as' : 'Removed from'} new arrival`);
  } catch (err) { return error(res, err.message); }
};

// ─── Admin: Soft Delete ────────────────────────
exports.softDeleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return error(res, 'Product not found', 404);
    await Product.findByIdAndUpdate(req.params.id, {
      isDeleted: true,
      deletedAt: new Date(),
      isAvailable: false
    });
    return success(res, null, `"${product.name}" trash mein gaya`);
  } catch (err) { return error(res, err.message); }
};

// ─── Admin: Restore Product ────────────────────
exports.restoreProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return error(res, 'Product not found', 404);
    await Product.findByIdAndUpdate(req.params.id, {
      isDeleted: false,
      deletedAt: null,
      isAvailable: product.stock > 0
    });
    return success(res, null, `"${product.name}" restore ho gaya`);
  } catch (err) { return error(res, err.message); }
};

// ─── Admin: Get Deleted Products ──────────────
exports.getDeletedProducts = async (req, res) => {
  try {
    const products = await Product.find({ isDeleted: true }).sort({ deletedAt: -1 });
    return success(res, products, 'Deleted products fetched');
  } catch (err) { return error(res, err.message); }
};

// ─── Admin: All Products ───────────────────────
exports.adminGetProducts = async (req, res) => {
  try {
    const { category, forClass, subject, search, page = 1, limit = 20 } = req.query;
    const filter = { isDeleted: false };
    if (category) filter.category = category;
    if (subject) filter.subject = subject;
    if (forClass) filter.forClass = Number(forClass);
    if (search) filter.name = { $regex: search, $options: 'i' };
    const skip = (Number(page) - 1) * Number(limit);
    const [products, total] = await Promise.all([
      Product.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Product.countDocuments(filter)
    ]);
    return success(res, { products, pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) } }, 'Products fetched');
  } catch (err) { return error(res, err.message); }
};
