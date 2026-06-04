const Bill = require('../models/Bill');
const Product = require('../models/Product');
const User = require('../models/User');
const generateBillNumber = require('../utils/generateBillNumber');
const { success, error } = require('../utils/response');

// ─── Admin: Create Bill ────────────────────────
exports.createBill = async (req, res) => {
  try {
    const { customerId, walkInCustomer, items, discount, paymentMethod, paymentStatus, paidAmount, notes } = req.body;
    if (!items || items.length === 0) return error(res, 'Kam se kam ek item chahiye', 400);
    if (!customerId && (!walkInCustomer || !walkInCustomer.name)) return error(res, 'Customer info required', 400);

    const processedItems = [];
    let subtotal = 0;
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) return error(res, `Product not found: ${item.productId}`, 404);
      if (product.stock < item.quantity) return error(res, `${product.name} ka stock kam hai. Available: ${product.stock}`, 400);
      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;
      processedItems.push({ product: product._id, name: product.name, price: product.price, quantity: item.quantity, total: itemTotal });
      await Product.findByIdAndUpdate(product._id, {
        $inc: { stock: -item.quantity },
        isAvailable: product.stock - item.quantity > 0
      });
    }

    const discountAmount = discount || 0;
    const totalAmount = subtotal - discountAmount;
    const billNumber = await generateBillNumber();

    const bill = await Bill.create({
      billNumber,
      customer: customerId || null,
      walkInCustomer: walkInCustomer || { name: '', phone: '' },
      items: processedItems, subtotal,
      discount: discountAmount, totalAmount,
      paymentMethod: paymentMethod || 'Cash',
      paymentStatus: paymentStatus || 'Paid',
      paidAmount: paidAmount || totalAmount,
      notes: notes || '',
      createdBy: req.user.id
    });

    await bill.populate('customer', 'name phone');
    return success(res, bill, `Bill ${billNumber} ban gaya!`, 201);
  } catch (err) { return error(res, err.message); }
};

// ─── Admin: All Bills ──────────────────────────
exports.getAllBills = async (req, res) => {
  try {
    const { page = 1, limit = 20, paymentStatus, search, from, to } = req.query;
    const filter = { isDeleted: false };
    if (paymentStatus) filter.paymentStatus = paymentStatus;
    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = new Date(from);
      if (to) filter.createdAt.$lte = new Date(to);
    }
    if (search) filter.billNumber = { $regex: search, $options: 'i' };
    const skip = (Number(page) - 1) * Number(limit);
    const [bills, total] = await Promise.all([
      Bill.find(filter).populate('customer', 'name phone').populate('createdBy', 'name').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Bill.countDocuments(filter)
    ]);
    return success(res, { bills, pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) } }, 'Bills fetched');
  } catch (err) { return error(res, err.message); }
};

// ─── Admin: Single Bill ────────────────────────
exports.getBill = async (req, res) => {
  try {
    const bill = await Bill.findOne({
      $or: [{ _id: req.params.id }, { billNumber: req.params.id }],
      isDeleted: false
    }).populate('customer', 'name phone').populate('items.product', 'name category').populate('createdBy', 'name');
    if (!bill) return error(res, 'Bill not found', 404);
    return success(res, bill, 'Bill fetched');
  } catch (err) { return error(res, err.message); }
};

// ─── Admin: Customer Bills ─────────────────────
exports.getCustomerBills = async (req, res) => {
  try {
    const { customerId } = req.params;
    const customer = await User.findById(customerId);
    if (!customer) return error(res, 'Customer not found', 404);
    const bills = await Bill.find({ customer: customerId, isDeleted: false }).sort({ createdAt: -1 });
    const totalSpent = bills.reduce((sum, b) => sum + b.totalAmount, 0);
    return success(res, { customer: { name: customer.name, phone: customer.phone }, totalBills: bills.length, totalSpent, bills }, 'Customer bills fetched');
  } catch (err) { return error(res, err.message); }
};

// ─── Admin: Update Payment Status ─────────────
exports.updatePaymentStatus = async (req, res) => {
  try {
    const { paymentStatus, paidAmount } = req.body;
    const bill = await Bill.findById(req.params.id);
    if (!bill) return error(res, 'Bill not found', 404);
    bill.paymentStatus = paymentStatus || bill.paymentStatus;
    bill.paidAmount = paidAmount || bill.paidAmount;
    await bill.save();
    return success(res, bill, 'Payment status updated');
  } catch (err) { return error(res, err.message); }
};

// ─── Admin: Today Summary ──────────────────────
exports.todaySummary = async (req, res) => {
  try {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
    const bills = await Bill.find({ createdAt: { $gte: today, $lt: tomorrow }, isDeleted: false });
    return success(res, {
      totalBills: bills.length,
      totalSales: bills.reduce((s, b) => s + b.totalAmount, 0),
      cashSales: bills.filter(b => b.paymentMethod === 'Cash').reduce((s, b) => s + b.totalAmount, 0),
      upiSales: bills.filter(b => b.paymentMethod === 'UPI').reduce((s, b) => s + b.totalAmount, 0),
      pendingAmount: bills.filter(b => b.paymentStatus === 'Pending').reduce((s, b) => s + b.totalAmount, 0),
    }, 'Aaj ka summary');
  } catch (err) { return error(res, err.message); }
};

// ─── Admin: Soft Delete Bill ───────────────────
exports.softDeleteBill = async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id);
    if (!bill) return error(res, 'Bill not found', 404);
    await Bill.findByIdAndUpdate(req.params.id, { isDeleted: true, deletedAt: new Date() });
    return success(res, null, `Bill ${bill.billNumber} trash mein gaya`);
  } catch (err) { return error(res, err.message); }
};

// ─── Admin: Restore Bill ───────────────────────
exports.restoreBill = async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id);
    if (!bill) return error(res, 'Bill not found', 404);
    await Bill.findByIdAndUpdate(req.params.id, { isDeleted: false, deletedAt: null });
    return success(res, null, `Bill ${bill.billNumber} restore ho gaya`);
  } catch (err) { return error(res, err.message); }
};

// ─── Admin: Get Deleted Bills ──────────────────
exports.getDeletedBills = async (req, res) => {
  try {
    const bills = await Bill.find({ isDeleted: true }).populate('customer', 'name phone').sort({ deletedAt: -1 });
    return success(res, bills, 'Deleted bills fetched');
  } catch (err) { return error(res, err.message); }
};
