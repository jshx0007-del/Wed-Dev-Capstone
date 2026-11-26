const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Product name is required'], trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    price: { type: Number, required: [true, 'Price is required'], min: [0, 'Price cannot be negative'] },
    stock: { type: Number, required: [true, 'Stock is required'], min: [0, 'Stock cannot be negative'], default: 0 },
    category: { type: String, required: [true, 'Category is required'], trim: true },
    imageUrl: {
      type: String,
      trim: true,
      match: [/^https?:\/\/.+/, 'Image URL must start with http:// or https://'],
    },
    // Relationship: which admin created the product
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

// Index: speeds up category filter + price sort/range queries used by the catalogue
productSchema.index({ category: 1, price: 1 });

module.exports = mongoose.model('Product', productSchema);
