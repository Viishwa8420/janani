const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true
  },
  description: { type: String, trim: true, default: '' },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  stock: {
    type: Number,
    required: [true, 'Stock is required'],
    min: [0, 'Stock cannot be negative'],
    default: 0
  },
  lowStockAlert: {
    type: Number,
    default: 5  // Alert when stock falls below this
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'Pathyapustak',
      'Lakhani Samagri',
      'Kala Samagri',
      'Ramakada',
      'Office Samagri',
      'Bag & Accessories',
      'Other'
    ]
  },
  forClass: {
    type: [Number],
    enum: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    default: []
  },
  subject: {
    type: String,
    enum: ['Gujarati','Hindi','English','Maths','Science','Social Science','Sanskrit','Drawing','General','All'],
    default: 'General'
  },
  image: {
    url: { type: String, default: '' },
    publicId: { type: String, default: '' }
  },
  isNewArrival: { type: Boolean, default: false },
  isAvailable: { type: Boolean, default: true },
  // Soft delete fields
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date, default: null }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
