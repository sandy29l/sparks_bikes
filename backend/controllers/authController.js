const crypto = require('crypto');
const User = require('../models/User');
const User = require('../models/User');
const { HttpError, asyncHandler } = require('../middleware/error');
const { signToken } = require('../middleware/auth');
const { isValidPhone, normalizePhone } = require('../utils/helpers');

const send = (res, user, status = 200) => res.status(status).json({ user, token: signToken(user._id) });

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password) throw new HttpError(400, 'Name, email and password are required');
  if (password.length < 8) throw new HttpError(400, 'Password must be at least 8 characters');
  if (phone && !isValidPhone(phone)) throw new HttpError(400, 'Enter a valid 10-digit Indian mobile number');
  if (await User.findOne({ email: String(email).toLowerCase() })) throw new HttpError(409, 'An account with this email already exists');
  const user = await User.create({ name, email, password, phone: phone ? normalizePhone(phone) : undefined, role: 'customer' });
  send(res, user, 201);
});

const authenticate = async (email, password) => {
  const user = await User.findOne({ email: String(email || '').toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password || ''))) throw new HttpError(401, 'Incorrect email or password');
  return user;
};

exports.login = asyncHandler(async (req, res) => send(res, await authenticate(req.body.email, req.body.password)));

exports.adminLogin = asyncHandler(async (req, res) => {
  const user = await authenticate(req.body.email, req.body.password);
  if (user.role !== 'admin') throw new HttpError(403, 'This account does not have admin access');
  send(res, user);
});

exports.me = asyncHandler(async (req, res) => res.json({ user: req.user }));

exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  if (name !== undefined) req.user.name = name;
  if (phone !== undefined) {
    if (phone && !isValidPhone(phone)) throw new HttpError(400, 'Enter a valid 10-digit Indian mobile number');
    req.user.phone = phone ? normalizePhone(phone) : '';
  }
  await req.user.save();
  res.json({ user: req.user });
});

exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(currentPassword || ''))) throw new HttpError(400, 'Current password is incorrect');
  if (!newPassword || newPassword.length < 8) throw new HttpError(400, 'New password must be at least 8 characters');
  user.password = newPassword;
  await user.save();
  res.json({ message: 'Password updated' });
});

exports.forgotPassword = asyncHandler(async (req, res) => {
  const generic = { message: 'If an account exists for that email, a reset link has been generated.' };
  const user = await User.findOne({ email: String(req.body.email || '').toLowerCase() });
  if (!user) return res.json(generic);
  const token = user.createResetToken();
  await user.save({ validateBeforeSave: false });
  const resetUrl = `${(process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0]}/reset-password/${token}`;
  // No email provider is configured in this project. Plug nodemailer/SES/etc. in here for production.
  console.log(`[password reset] ${user.email}: ${resetUrl}`);
  // In development the link is returned so the flow can be tested without email. Never in production.
  res.json(process.env.NODE_ENV === 'production' ? generic : { ...generic, devResetUrl: resetUrl });
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const { password } = req.body;
  if (!password || password.length < 8) throw new HttpError(400, 'Password must be at least 8 characters');
  const hash = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({ resetTokenHash: hash, resetTokenExpires: { $gt: Date.now() } }).select('+resetTokenHash +resetTokenExpires');
  if (!user) throw new HttpError(400, 'This reset link is invalid or has expired');
  user.password = password;
  user.resetTokenHash = undefined;
  user.resetTokenExpires = undefined;
  await user.save();
  send(res, user);
});



exports.setupAdmin = asyncHandler(async (req, res) => {
  const suppliedSecret = req.headers['x-setup-key'] || '';
  const expectedSecret = process.env.SETUP_SECRET || '';

  if (
    !expectedSecret ||
    Buffer.byteLength(suppliedSecret) !== Buffer.byteLength(expectedSecret) ||
    !crypto.timingSafeEqual(
      Buffer.from(suppliedSecret),
      Buffer.from(expectedSecret)
    )
  ) {
    throw new HttpError(401, 'Invalid setup authorization');
  }

  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;

  if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
    throw new HttpError(500, 'Admin environment variables are missing or invalid');
  }

  const existingAdmin = await User.findOne({ role: 'admin' });

  if (existingAdmin) {
    throw new HttpError(409, 'An admin account already exists');
  }

  const email = ADMIN_EMAIL.trim().toLowerCase();

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new HttpError(409, 'This email already belongs to another account');
  }

  const admin = await User.create({
    name: ADMIN_NAME || 'Showroom Admin',
    email,
    password: ADMIN_PASSWORD,
    role: 'admin'
  });

  res.status(201).json({
    message: 'Admin account created successfully',
    email: admin.email
  });
});
