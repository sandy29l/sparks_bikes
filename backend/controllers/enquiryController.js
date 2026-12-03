const Enquiry = require('../models/Enquiry');
const { HttpError, asyncHandler } = require('../middleware/error');
const { isValidPhone, normalizePhone, isObjectId } = require('../utils/helpers');

exports.create = asyncHandler(async (req, res) => {
  const { name, email, phone, bike, subject, message } = req.body;
  if (!name || !email || !message) throw new HttpError(400, 'Name, email and message are required');
  if (phone && !isValidPhone(phone)) throw new HttpError(400, 'Enter a valid 10-digit Indian mobile number');
  const enquiry = await Enquiry.create({
    user: req.user ? req.user._id : undefined,
    bike: isObjectId(bike) ? bike : undefined,
    name, email, phone: phone ? normalizePhone(phone) : '', subject, message,
  });
  res.status(201).json({ enquiry });
});

exports.mine = asyncHandler(async (req, res) => {
  const enquiries = await Enquiry.find({ $or: [{ user: req.user._id }, { email: req.user.email }] }).sort({ createdAt: -1 }).populate('bike', 'brand model slug');
  res.json({ enquiries });
});

exports.adminList = asyncHandler(async (req, res) => {
  const f = req.query.status ? { status: req.query.status } : {};
  res.json({ enquiries: await Enquiry.find(f).sort({ createdAt: -1 }).populate('bike', 'brand model slug') });
});

exports.reply = asyncHandler(async (req, res) => {
  const { message } = req.body;
  if (!message || !message.trim()) throw new HttpError(400, 'Write a reply first');
  const e = await Enquiry.findById(req.params.id);
  if (!e) throw new HttpError(404, 'Enquiry not found');
  e.replies.push({ message: message.trim(), by: req.user.name });
  if (e.status === 'new') e.status = 'in-progress';
  await e.save();
  // Replies are stored and shown in the customer's account. Add an email provider here to also email them.
  res.json({ enquiry: e });
});

exports.updateStatus = asyncHandler(async (req, res) => {
  if (!Enquiry.schema.path('status').enumValues.includes(req.body.status)) throw new HttpError(400, 'Invalid status');
  const e = await Enquiry.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  if (!e) throw new HttpError(404, 'Enquiry not found');
  res.json({ enquiry: e });
});
