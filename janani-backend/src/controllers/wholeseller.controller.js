const Wholeseller = require('../models/Wholeseller');
const { success, error } = require('../utils/response');

// ─── Wholeseller Add Karo ──────────────────────
exports.createWholeseller = async (req, res) => {
  try {
    const { name, phone, address, shopName } = req.body;

    if (!name || !phone) {
      return error(res, 'Name and phone are required', 400);
    }

    const existing = await Wholeseller.findOne({ phone });
    if (existing) {
      return error(res, 'Is phone number se wholeseller already exist karta hai', 400);
    }

    const wholeseller = await Wholeseller.create({
      name, phone, address, shopName
    });

    return success(res, wholeseller, 'Wholeseller successfully add hua', 201);

  } catch (err) {
    return error(res, err.message);
  }
};

// ─── Sab Wholesellers ──────────────────────────
exports.getAllWholesellers = async (req, res) => {
  try {
    const { search, duePending } = req.query;

    const filter = { isActive: true };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { shopName: { $regex: search, $options: 'i' } }
      ];
    }

    if (duePending === 'true') {
      filter.totalDue = { $gt: 0 };
    }

    const wholesellers = await Wholeseller.find(filter)
      .select('-maalAayaRecords -paymentKiyaRecords')
      .sort({ totalDue: -1 });

    const totalDueAll = wholesellers.reduce((sum, w) => sum + w.totalDue, 0);

    return success(res, {
      wholesellers,
      totalDueAll
    }, 'Wholesellers fetched');

  } catch (err) {
    return error(res, err.message);
  }
};

// ─── Single Wholeseller Detail ─────────────────
exports.getWholeseller = async (req, res) => {
  try {
    const wholeseller = await Wholeseller.findById(req.params.id)
      .populate('paymentKiyaRecords.recordedBy', 'name');

    if (!wholeseller) {
      return error(res, 'Wholeseller not found', 404);
    }

    return success(res, wholeseller, 'Wholeseller fetched');

  } catch (err) {
    return error(res, err.message);
  }
};

// ─── Wholeseller Update ────────────────────────
exports.updateWholeseller = async (req, res) => {
  try {
    const { name, phone, address, shopName, dueDate } = req.body;

    const wholeseller = await Wholeseller.findByIdAndUpdate(
      req.params.id,
      { name, phone, address, shopName, dueDate },
      { new: true, runValidators: true }
    );

    if (!wholeseller) {
      return error(res, 'Wholeseller not found', 404);
    }

    return success(res, wholeseller, 'Wholeseller updated');

  } catch (err) {
    return error(res, err.message);
  }
};

// ─── Maal Aaya — Record Add Karo ───────────────
exports.maalAaya = async (req, res) => {
  try {
    const { items, invoiceNumber, note, date } = req.body;

    if (!items || items.length === 0) {
      return error(res, 'Kam se kam ek item required hai', 400);
    }

    const wholeseller = await Wholeseller.findById(req.params.id);

    if (!wholeseller) {
      return error(res, 'Wholeseller not found', 404);
    }

    const processedItems = items.map(item => ({
      productName: item.productName,
      quantity: item.quantity,
      pricePerUnit: item.pricePerUnit,
      total: item.quantity * item.pricePerUnit
    }));

    const totalAmount = processedItems.reduce(
      (sum, item) => sum + item.total, 0
    );

    wholeseller.maalAayaRecords.push({
      date: date || new Date(),
      items: processedItems,
      totalAmount,
      invoiceNumber: invoiceNumber || '',
      note: note || ''
    });

    wholeseller.totalMaalAaya += totalAmount;
    wholeseller.totalDue = wholeseller.totalMaalAaya - wholeseller.totalPaymentKiya;
    await wholeseller.save();

    return success(
      res,
      {
        name: wholeseller.name,
        totalMaalAaya: wholeseller.totalMaalAaya,
        totalPaymentKiya: wholeseller.totalPaymentKiya,
        totalDue: wholeseller.totalDue,
        lastMaalAmount: totalAmount
      },
      `Maal record add hua. Ab due hai: ₹${wholeseller.totalDue}`
    );

  } catch (err) {
    return error(res, err.message);
  }
};

// ─── Payment Ki — Record Add Karo ──────────────
exports.paymentKiya = async (req, res) => {
  try {
    const { amount, method, note, date } = req.body;

    if (!amount || amount <= 0) {
      return error(res, 'Valid amount required', 400);
    }

    const wholeseller = await Wholeseller.findById(req.params.id);

    if (!wholeseller) {
      return error(res, 'Wholeseller not found', 404);
    }

    if (amount > wholeseller.totalDue) {
      return error(
        res,
        `Amount zyada hai. Abhi due sirf ₹${wholeseller.totalDue} hai`,
        400
      );
    }

    wholeseller.paymentKiyaRecords.push({
      amount,
      date: date || new Date(),
      method: method || 'Cash',
      note: note || '',
      recordedBy: req.user.id
    });

    wholeseller.totalPaymentKiya += amount;
    wholeseller.totalDue = wholeseller.totalMaalAaya - wholeseller.totalPaymentKiya;
    await wholeseller.save();

    return success(
      res,
      {
        name: wholeseller.name,
        totalMaalAaya: wholeseller.totalMaalAaya,
        totalPaymentKiya: wholeseller.totalPaymentKiya,
        totalDue: wholeseller.totalDue,
        lastPayment: amount
      },
      `₹${amount} payment record hua. Baaki due: ₹${wholeseller.totalDue}`
    );

  } catch (err) {
    return error(res, err.message);
  }
};

// ─── Pending Dues ──────────────────────────────
exports.getPendingDues = async (req, res) => {
  try {
    const wholesellers = await Wholeseller.find({
      totalDue: { $gt: 0 },
      isActive: true
    })
      .select('name phone shopName totalMaalAaya totalPaymentKiya totalDue dueDate')
      .sort({ dueDate: 1, totalDue: -1 });

    const totalPendingAmount = wholesellers.reduce(
      (sum, w) => sum + w.totalDue, 0
    );

    const overdue = wholesellers.filter(
      w => w.dueDate && new Date(w.dueDate) < new Date()
    );

    return success(res, {
      totalPendingAmount,
      overdueCount: overdue.length,
      overdue,
      wholesellers
    }, 'Pending dues fetched');

  } catch (err) {
    return error(res, err.message);
  }
};
