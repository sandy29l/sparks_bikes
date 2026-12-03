const TestRideBooking = require('../models/TestRideBooking');
const Bike = require('../models/Bike');
const cfg = require('../config/showroom');
const { HttpError, asyncHandler } = require('../middleware/error');
const { isValidPhone, normalizePhone, nowIST, isObjectId } = require('../utils/helpers');

exports.showrooms = (req, res) => res.json(cfg);

exports.create = asyncHandler(async (req, res) => {
  const { name, email, phone, bike, date, time, showroom, message } = req.body;
  const errors = [];
  if (!name || name.trim().length < 2) errors.push('Enter your full name');
  if (!/^\S+@\S+\.\S+$/.test(email || '')) errors.push('Enter a valid email');
  if (!isValidPhone(phone)) errors.push('Enter a valid 10-digit Indian mobile number');
  if (!isObjectId(bike)) errors.push('Select a motorcycle');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) errors.push('Choose a preferred date');
  if (!cfg.slots.includes(time)) errors.push('Choose one of the available time slots');
  if (!cfg.showrooms.some((s) => s.name === showroom)) errors.push('Select a showroom');
  if (errors.length) throw new HttpError(400, errors.join('. '));

  const today = nowIST();
  if (date < today.date) throw new HttpError(400, 'Test rides cannot be booked for a past date');
  if (date === today.date && time <= today.time) throw new HttpError(400, 'That time slot has already passed today. Pick a later slot or another date');
  const bikeDoc = await Bike.findById(bike);
  if (!bikeDoc) throw new HttpError(404, 'Selected motorcycle no longer exists');

  const booking = await TestRideBooking.create({
    user: req.user ? req.user._id : undefined,
    bike, name: name.trim(), email, phone: normalizePhone(phone), date: new Date(`${date}T00:00:00.000Z`), time, showroom, message,
  });
  res.status(201).json({ booking: await booking.populate('bike', 'brand model images slug') });
});

exports.mine = asyncHandler(async (req, res) => {
  const bookings = await TestRideBooking.find({ $or: [{ user: req.user._id }, { email: req.user.email }] }).sort({ createdAt: -1 }).populate('bike', 'brand model images slug');
  res.json({ bookings });
});

exports.cancelMine = asyncHandler(async (req, res) => {
  const b = await TestRideBooking.findOne({ _id: req.params.id, $or: [{ user: req.user._id }, { email: req.user.email }] });
  if (!b) throw new HttpError(404, 'Booking not found');
  if (!['pending', 'approved'].includes(b.status)) throw new HttpError(400, `A ${b.status} booking cannot be cancelled`);
  b.status = 'cancelled';
  await b.save();
  res.json({ booking: b });
});

// admin
exports.adminList = asyncHandler(async (req, res) => {
  const f = {};
  if (req.query.status) f.status = req.query.status;
  if (req.query.bike && isObjectId(req.query.bike)) f.bike = req.query.bike;
  if (req.query.date) f.date = new Date(`${req.query.date}T00:00:00.000Z`);
  const bookings = await TestRideBooking.find(f).sort({ date: -1, time: 1 }).populate('bike', 'brand model images slug').populate('user', 'name email');
  res.json({ bookings });
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const { status, adminNote } = req.body;
  if (status && !TestRideBooking.schema.path('status').enumValues.includes(status)) throw new HttpError(400, 'Invalid status');
  const b = await TestRideBooking.findById(req.params.id);
  if (!b) throw new HttpError(404, 'Booking not found');
  if (status) b.status = status;
  if (adminNote !== undefined) b.adminNote = adminNote;
  await b.save();
  res.json({ booking: await b.populate('bike', 'brand model images slug') });
});
