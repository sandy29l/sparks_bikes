const User = require('../models/User');
const Bike = require('../models/Bike');
const TestRideBooking = require('../models/TestRideBooking');
const Enquiry = require('../models/Enquiry');
const Order = require('../models/Order');
const Wishlist = require('../models/Wishlist');
const { HttpError, asyncHandler } = require('../middleware/error');

exports.stats = asyncHandler(async (req, res) => {
  const [bikes, customers, bookings, enquiries, orders, pendingBookings, newEnquiries, sales, recentBookings, lowStock] = await Promise.all([
    Bike.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    TestRideBooking.countDocuments(),
    Enquiry.countDocuments(),
    Order.countDocuments(),
    TestRideBooking.countDocuments({ status: 'pending' }),
    Enquiry.countDocuments({ status: 'new' }),
    Order.aggregate([{ $match: { status: { $in: ['confirmed', 'ready', 'delivered'] } } }, { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } }]),
    TestRideBooking.find().sort({ createdAt: -1 }).limit(6).populate('bike', 'brand model'),
    Bike.find({ stock: { $lte: 3 } }).sort({ stock: 1 }).limit(5).select('brand model stock'),
  ]);
  res.json({
    bikes, customers, bookings, enquiries, orders, pendingBookings, newEnquiries,
    totalSales: sales[0] ? sales[0].total : 0, salesCount: sales[0] ? sales[0].count : 0,
    recentBookings, lowStock,
  });
});

exports.customers = asyncHandler(async (req, res) => {
  const q = (req.query.q || '').trim();
  const f = { role: 'customer' };
  if (q) f.$or = [{ name: new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') }, { email: new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') }];
  res.json({ customers: await User.find(f).sort({ createdAt: -1 }).limit(300) });
});

exports.customer = asyncHandler(async (req, res) => {
  const customer = await User.findOne({ _id: req.params.id, role: 'customer' });
  if (!customer) throw new HttpError(404, 'Customer not found');
  const [bookings, enquiries, orders, wishlist] = await Promise.all([
    TestRideBooking.find({ $or: [{ user: customer._id }, { email: customer.email }] }).sort({ date: -1 }).populate('bike', 'brand model'),
    Enquiry.find({ $or: [{ user: customer._id }, { email: customer.email }] }).sort({ createdAt: -1 }),
    Order.find({ user: customer._id }).sort({ createdAt: -1 }),
    Wishlist.findOne({ user: customer._id }).populate('bikes', 'brand model'),
  ]);
  res.json({ customer, bookings, enquiries, orders, wishlist: wishlist ? wishlist.bikes : [] });
});
