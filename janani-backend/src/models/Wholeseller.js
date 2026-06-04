const mongoose = require('mongoose');

const maалAayaItemSchema = new mongoose.Schema({
  productName: { type: String, required: true },
  quantity: { type: Number, required: true },
  pricePerUnit: { type: Number, required: true },
  total: { type: Number, required: true }
});

const maalAayaRecordSchema = new mongoose.Schema({
  date: { type: Date, default: Date.now },
  items: [maалAayaItemSchema],
  totalAmount: { type: Number, required: true },
  invoiceNumber: { type: String, default: '' },
  note: { type: String, default: '' }
});

const paymentKiyaRecordSchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  date: { type: Date, default: Date.now },
  method: {
    type: String,
    enum: ['Cash', 'UPI', 'Bank Transfer', 'Cheque', 'Other'],
    default: 'Cash'
  },
  note: { type: String, default: '' },
  recordedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
});

const wholsellerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Wholeseller name is required'],
    trim: true
  },
  phone: {
    type: String,
    required: [true, 'Phone is required'],
    trim: true
  },
  address: { type: String, default: '' },
  shopName: { type: String, default: '' },
  // Wholeseller ne humhe kitne ka maal diya total
  totalMaalAaya: { type: Number, default: 0 },
  // Humne unhe kitna pay kiya total
  totalPaymentKiya: { type: Number, default: 0 },
  // Humhare upar kitna baaki hai
  totalDue: { type: Number, default: 0 },
  dueDate: { type: Date, default: null },
  isActive: { type: Boolean, default: true },
  // Maal aane ka record
  maalAayaRecords: [maalAayaRecordSchema],
  // Payment ka record
  paymentKiyaRecords: [paymentKiyaRecordSchema]
}, { timestamps: true });

module.exports = mongoose.model('Wholeseller', wholsellerSchema);
