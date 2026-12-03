const Review = require('../models/Review');
const Bike = require('../models/Bike');
const { HttpError, asyncHandler } = require('../middleware/error');
const { isObjectId } = require('../utils/helpers');

exports.forBike = asyncHandler(async (req, res) => {
  if (!isObjectId(req.params.bikeId)) throw new HttpError(400, 'Invalid motorcycle');
  const reviews = await Review.find({ bike: req.params.bikeId }).sort({ createdAt: -1 }).populate('user', 'name');
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  res.json({ reviews, average: Math.round(avg * 10) / 10, count: reviews.length });
});

// Latest customer reviews across all bikes, for the home page carousel. Read-only and public.
// Defaults to reviews rated 4 or 5 stars; pass ?minRating=1 to include everything.
exports.recent = asyncHandler(async (req, res) => {
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 9, 1), 24);
  const minRating = Math.min(Math.max(parseInt(req.query.minRating, 10) || 4, 1), 5);
  const reviews = await Review.find({ rating: { $gte: minRating } })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('user', 'name')
    .populate('bike', 'brand model slug');
  res.json({ reviews: reviews.filter((r) => r.bike) });
});

exports.create = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  if (!(await Bike.exists({ _id: req.params.bikeId }))) throw new HttpError(404, 'Motorcycle not found');
  const review = await Review.findOneAndUpdate(
    { bike: req.params.bikeId, user: req.user._id },
    { rating: Number(rating), comment },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  res.status(201).json({ review });
});
