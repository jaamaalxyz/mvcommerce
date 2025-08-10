import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, unique: true }, // Auto-generated
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  items: [
    {
      product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      quantity: Number,
      price: Number, // Price at time of order
      subtotal: Number,
    },
  ],
  shippingAddress: {
    name: String,
    phone: String,
    street: String,
    city: String,
    state: String,
    zipCode: String,
  },
  orderTotal: { type: Number, required: true },
  paymentMethod: { type: String, default: 'cod' },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed'],
    default: 'pending',
  },
  status: {
    type: String,
    enum: [
      'pending',
      'confirmed',
      'preparing',
      'out_for_delivery',
      'delivered',
      'cancelled',
    ],
    default: 'pending',
  },
  notes: String, // Admin notes
  deliveryDate: Date, // Preferred delivery date
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// Generate order number and update payment status before saving
orderSchema.pre('save', async function (next) {
  this.updatedAt = new Date();

  if (!this.orderNumber) {
    // Generate order number: ORD + timestamp + random 3 digits
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, '0');
    this.orderNumber = `ORD${timestamp}${random}`;
  }

  // Auto-update payment status for COD orders
  if (this.paymentMethod === 'cod') {
    if (this.status === 'delivered') {
      this.paymentStatus = 'paid';
    } else if (this.status === 'cancelled') {
      this.paymentStatus = 'failed';
    }
  }

  next();
});

// Index for performance (orderNumber index is created automatically by unique: true)
orderSchema.index({ customer: 1, createdAt: -1 });
orderSchema.index({ status: 1 });
orderSchema.index({ createdAt: -1 });

export default mongoose.models.Order || mongoose.model('Order', orderSchema);
