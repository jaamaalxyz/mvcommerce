import mongoose from 'mongoose';

const cartSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  sessionId: String, // For guest users
  items: [
    {
      product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      quantity: { type: Number, default: 1 },
    },
  ],
  updatedAt: { type: Date, default: Date.now },
});

// Update the updatedAt field before saving
cartSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  next();
});

// Index for performance
cartSchema.index({ userId: 1 });
cartSchema.index({ sessionId: 1 });
cartSchema.index({ updatedAt: 1 });

export default mongoose.models.Cart || mongoose.model('Cart', cartSchema);