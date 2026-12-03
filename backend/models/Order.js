const mongoose = require('mongoose');

const schema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [
      {
        bike: { type: mongoose.Schema.Types.ObjectId, ref: 'Bike', required: true },
        name: String,
        image: String,
        color: String,
        variant: String,
        price: Number, // unit price captured at purchase time
        quantity: { type: Number, default: 1, min: 1 },
      },
    ],
    customer: { name: String, email: String, phone: String },
    deliveryType: { type: String, enum: ['delivery', 'pickup'], default: 'pickup' },
    address: { line1: String, city: String, state: String, pincode: String },
    showroom: String,
    subtotal: Number,
    total: Number,
    paymentMethod: { type: String, enum: ['razorpay', 'showroom'], default: 'showroom' },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'failed'], default: 'pending' },
    razorpayOrderId: String,
    razorpayPaymentId: String,
    stockReserved: { type: Boolean, default: false },
    status: { type: String, enum: ['placed', 'confirmed', 'ready', 'delivered', 'cancelled'], default: 'placed' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', schema);
