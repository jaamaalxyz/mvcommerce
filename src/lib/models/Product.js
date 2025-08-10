import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  inventory: {
    stock: { type: Number, default: 0 },
    lowStockThreshold: { type: Number, default: 5 },
  },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// Update the updatedAt field before saving
productSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  next();
});

// Virtual for checking if stock is low
productSchema.virtual('isLowStock').get(function () {
  return this.inventory.stock <= this.inventory.lowStockThreshold;
});

// Virtual for checking if out of stock
productSchema.virtual('isOutOfStock').get(function () {
  return this.inventory.stock <= 0;
});

// Ensure virtuals are included in JSON output
productSchema.set('toJSON', { virtuals: true });

export default mongoose.models.Product || mongoose.model('Product', productSchema);