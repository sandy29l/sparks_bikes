const jwt = require('jsonwebtoken');
const User = require('../models/User');

const { HttpError, asyncHandler } = require('./error');
router.post('/setup-admin', c.setupAdmin);

const readUser = async (req) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  try {
    const { id } = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    return await User.findById(id);
  } catch {
    return null;
  }
};

const protect = asyncHandler(async (req, res, next) => {
  const user = await readUser(req);
  if (!user) throw new HttpError(401, 'Please log in to continue');
  req.user = user;
  next();
});

// Attaches req.user when a valid token is sent, but never blocks the request.
const optionalAuth = asyncHandler(async (req, res, next) => {
  req.user = await readUser(req);
  next();
});

const adminOnly = [
  protect,
  (req, res, next) => (req.user.role === 'admin' ? next() : next(new HttpError(403, 'Admin access required'))),
];

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

module.exports = { protect, optionalAuth, adminOnly, signToken };
