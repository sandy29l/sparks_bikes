const crypto = require('crypto');
const Order = require('../models/Order');
const Bike = require('../models/Bike');
const cfg = require('../config/showroom');
const { HttpError, asyncHandler } = require('../middleware/error');
const { isValidPhone, normalizePhone, isObjectId } = require('../utils/helpers');

let razorpay;
const getRazorpay = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) return null;
  if (!razorpay) {
    const Razorpay = require('razorpay');
    razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
  }
  return razorpay;
};

exports.paymentConfig = (req, res) => res.json({ razorpayEnabled: !!getRazorpay(), keyId: process.env.RAZORPAY_KEY_ID || null });

// Atomically take stock; if any line fails, give back what was taken.
const reserveStock = async (order) => {
  if (order.stockReserved) return;
  const taken = [];
  for (const it of order.items) {
    const r = await Bike.updateOne({ _id: it.bike, stock: { $gte: it.quantity } }, { $inc: { stock: -it.quantity } });
    if (!r.modifiedCount) {
      await Promise.all(taken.map((t) => Bike.updateOne({ _id: t.bike }, { $inc: { stock: t.quantity } })));
      throw new HttpError(409, `${it.name} is no longer available in the requested quantity`);
    }
    taken.push(it);
  }
  order.stockReserved = true;
};
const releaseStock = async (order) => {
  if (!order.stockReserved) return;
  await Promise.all(order.items.map((it) => Bike.updateOne({ _id: it.bike }, { $inc: { stock: it.quantity } })));
  order.stockReserved = false;
};

exports.create = asyncHandler(async (req, res) => {
  const { items, customer = {}, deliveryType = 'pickup', address = {}, showroom, paymentMethod = 'showroom' } = req.body;
  if (!Array.isArray(items) || !items.length) throw new HttpError(400, 'Your cart is empty');
  if (!customer.name || !/^\S+@\S+\.\S+$/.test(customer.email || '') || !isValidPhone(customer.phone)) throw new HttpError(400, 'Enter your name, a valid email and a valid 10-digit mobile number');
  if (deliveryType === 'delivery') {
    if (!address.line1 || !address.city || !address.state || !/^\d{6}$/.test(address.pincode || '')) throw new HttpError(400, 'Enter a complete delivery address with a 6-digit pincode');
  } else if (!cfg.showrooms.some((s) => s.name === showroom)) throw new HttpError(400, 'Select a pickup showroom');

  const ids = items.map((i) => i.bikeId).filter(isObjectId);
  const bikes = await Bike.find({ _id: { $in: ids } });
  const lines = items.map((i) => {
    const bike = bikes.find((b) => String(b._id) === i.bikeId);
    if (!bike) throw new HttpError(400, 'A motorcycle in your cart is no longer available');
    const quantity = Math.max(1, Math.min(5, parseInt(i.quantity, 10) || 1));
    if (bike.stock < quantity) throw new HttpError(409, `${bike.name} has only ${bike.stock} unit(s) in stock`);
    const base = (bike.variants.find((v) => v.name === i.variant) || {}).price || bike.price;
    const price = bike.offer && bike.offer.active && bike.offer.discountPercent ? Math.round(base * (1 - bike.offer.discountPercent / 100)) : base;
    return { bike: bike._id, name: bike.name, image: bike.images[0], color: i.color || '', variant: i.variant || '', price, quantity };
  });
  const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);

  if (paymentMethod === 'razorpay' && !getRazorpay()) throw new HttpError(503, 'Online payment is not configured on this server. Choose "Pay at showroom" or add Razorpay test keys.');

  const order = new Order({
    user: req.user._id, items: lines, subtotal, total: subtotal,
    customer: { name: customer.name, email: customer.email, phone: normalizePhone(customer.phone) },
    deliveryType, address: deliveryType === 'delivery' ? address : undefined, showroom: deliveryType === 'pickup' ? showroom : undefined,
    paymentMethod,
  });

  if (paymentMethod === 'razorpay') {
    const rp = await getRazorpay().orders.create({ amount: subtotal * 100, currency: 'INR', receipt: String(order._id).slice(-12) });
    order.razorpayOrderId = rp.id;
    await order.save();
    return res.status(201).json({ order, razorpay: { orderId: rp.id, amount: rp.amount, currency: rp.currency, keyId: process.env.RAZORPAY_KEY_ID } });
  }
  await reserveStock(order);
  await order.save();
  res.status(201).json({ order });
});

exports.verifyPayment = asyncHandler(async (req, res) => {
  const { razorpay_order_id: oid, razorpay_payment_id: pid, razorpay_signature: sig } = req.body;
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order || order.razorpayOrderId !== oid) throw new HttpError(404, 'Order not found');
  if (order.paymentStatus === 'paid') return res.json({ order });
  const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(`${oid}|${pid}`).digest('hex');
  const ok = sig && expected.length === sig.length && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig));
  if (!ok) {
    order.paymentStatus = 'failed';
    await order.save();
    throw new HttpError(400, 'Payment verification failed. If money was deducted, contact the showroom with your order ID.');
  }
  await reserveStock(order);
  order.paymentStatus = 'paid';
  order.razorpayPaymentId = pid;
  order.status = 'confirmed';
  await order.save();
  res.json({ order });
});

exports.mine = asyncHandler(async (req, res) => {
  res.json({ orders: await Order.find({ user: req.user._id }).sort({ createdAt: -1 }) });
});

exports.getMine = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) throw new HttpError(404, 'Order not found');
  res.json({ order });
});

exports.cancelMine = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) throw new HttpError(404, 'Order not found');
  if (order.status !== 'placed' || order.paymentStatus === 'paid') throw new HttpError(400, 'This order can no longer be cancelled online. Please contact the showroom.');
  await releaseStock(order);
  order.status = 'cancelled';
  await order.save();
  res.json({ order });
});

// admin
exports.adminList = asyncHandler(async (req, res) => {
  const f = req.query.status ? { status: req.query.status } : {};
  res.json({ orders: await Order.find(f).sort({ createdAt: -1 }).populate('user', 'name email') });
});

exports.adminUpdate = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new HttpError(404, 'Order not found');
  const { status, paymentStatus } = req.body;
  if (status) {
    if (!Order.schema.path('status').enumValues.includes(status)) throw new HttpError(400, 'Invalid status');
    if (status === 'cancelled') await releaseStock(order);
    order.status = status;
  }
  if (paymentStatus) {
    if (!Order.schema.path('paymentStatus').enumValues.includes(paymentStatus)) throw new HttpError(400, 'Invalid payment status');
    order.paymentStatus = paymentStatus;
  }
  await order.save();
  res.json({ order });
});
