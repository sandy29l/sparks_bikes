const fs = require('fs');
const path = require('path');
const Bike = require('../models/Bike');
const Category = require('../models/Category');
const Wishlist = require('../models/Wishlist');
const { HttpError, asyncHandler } = require('../middleware/error');
const { escapeRegex, isObjectId } = require('../utils/helpers');
const cloud = require('../utils/cloudinary');

const list = (v) => String(v).split(',').map((s) => s.trim()).filter(Boolean);
const POPULATE = { path: 'category', select: 'name slug' };

const SORTS = {
  'price-asc': { price: 1 },
  'price-desc': { price: -1 },
  newest: { createdAt: -1 },
  popularity: { popularity: -1, createdAt: -1 },
  name: { brand: 1, model: 1 },
};

const buildFilter = async (q) => {
  const f = {};
  if (q.brand) f.brand = { $in: list(q.brand) };
  if (q.fuelType) f.fuelType = { $in: list(q.fuelType) };
  if (q.category) {
    const cats = await Category.find({ slug: { $in: list(q.category) } }).select('_id');
    f.category = { $in: cats.map((c) => c._id) };
  }
  if (q.minPrice || q.maxPrice) {
    f.price = {};
    if (q.minPrice) f.price.$gte = Number(q.minPrice);
    if (q.maxPrice) f.price.$lte = Number(q.maxPrice);
  }
  if (q.minCC || q.maxCC) {
    f.engineCC = {};
    if (q.minCC) f.engineCC.$gte = Number(q.minCC);
    if (q.maxCC) f.engineCC.$lte = Number(q.maxCC);
  }
  if (q.minMileage) f.mileage = { $gte: Number(q.minMileage) };
  if (q.availability === 'in-stock') f.stock = { $gt: 0 };
  if (q.availability === 'out-of-stock') f.stock = 0;
  if (['featured', 'trending', 'bestSeller'].includes(q.flag)) f[q.flag] = true;
  if (q.flag === 'offer') f['offer.active'] = true;

  const term = (q.q || '').trim();
  if (term) {
    const rx = new RegExp(escapeRegex(term), 'i');
    const cats = await Category.find({ name: rx }).select('_id');
    f.$or = [
      { brand: rx },
      { model: rx },
      { category: { $in: cats.map((c) => c._id) } },
      { $expr: { $regexMatch: { input: { $toString: '$engineCC' }, regex: escapeRegex(term) } } },
    ];
    // "Royal Enfield Classic": also match brand + model typed together
    const parts = term.split(/\s+/);
    if (parts.length > 1) {
      f.$or.push({ $and: parts.map((p) => ({ $or: [{ brand: new RegExp(escapeRegex(p), 'i') }, { model: new RegExp(escapeRegex(p), 'i') }] })) });
    }
  }
  return f;
};

exports.listBikes = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(48, Math.max(1, parseInt(req.query.limit, 10) || 12));
  const filter = await buildFilter(req.query);
  const sort = req.query.flag === 'new' ? SORTS.newest : SORTS[req.query.sort] || SORTS.popularity;
  const [bikes, total] = await Promise.all([
    Bike.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).populate(POPULATE),
    Bike.countDocuments(filter),
  ]);
  res.json({ bikes, total, page, pages: Math.ceil(total / limit) || 1 });
});

exports.byIds = asyncHandler(async (req, res) => {
  const ids = list(req.query.ids || '').filter(isObjectId).slice(0, 50);
  const bikes = await Bike.find({ _id: { $in: ids } }).populate(POPULATE);
  res.json({ bikes: ids.map((id) => bikes.find((b) => String(b._id) === id)).filter(Boolean) });
});

exports.suggest = asyncHandler(async (req, res) => {
  const term = (req.query.q || '').trim();
  if (term.length < 1) return res.json({ bikes: [], categories: [] });
  const filter = await buildFilter({ q: term });
  const [bikes, categories] = await Promise.all([
    Bike.find(filter).sort({ popularity: -1 }).limit(6).select('brand model slug images price offer stock engineCC'),
    Category.find({ name: new RegExp(escapeRegex(term), 'i') }).limit(3).select('name slug'),
  ]);
  res.json({ bikes, categories });
});

exports.meta = asyncHandler(async (req, res) => {
  const [brands, range] = await Promise.all([
    Bike.distinct('brand'),
    Bike.aggregate([{ $group: { _id: null, minPrice: { $min: '$price' }, maxPrice: { $max: '$price' }, maxCC: { $max: '$engineCC' }, maxMileage: { $max: '$mileage' } } }]),
  ]);
  res.json({ brands: brands.sort(), ...(range[0] || { minPrice: 0, maxPrice: 0, maxCC: 0, maxMileage: 0 }) });
});

exports.home = asyncHandler(async (req, res) => {
  const q = (filter, sort, n = 8) => Bike.find(filter).sort(sort).limit(n).populate(POPULATE);
  const [featured, trending, bestSellers, newArrivals, offers] = await Promise.all([
    q({ featured: true }, { popularity: -1 }, 3),
    q({ trending: true }, { popularity: -1 }),
    q({ bestSeller: true }, { popularity: -1 }),
    q({}, { createdAt: -1 }),
    q({ 'offer.active': true }, { 'offer.discountPercent': -1 }, 4),
  ]);
  res.json({ featured, trending, bestSellers, newArrivals, offers });
});

exports.getBike = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const bike = await Bike.findOneAndUpdate(isObjectId(idOrSlug) ? { _id: idOrSlug } : { slug: idOrSlug.toLowerCase() }, { $inc: { popularity: 1 } }, { new: true }).populate(POPULATE);
  if (!bike) throw new HttpError(404, 'Motorcycle not found');
  const similar = await Bike.find({ _id: { $ne: bike._id }, $or: [{ category: bike.category._id }, { brand: bike.brand }] }).sort({ popularity: -1 }).limit(4).populate(POPULATE);
  res.json({ bike, similar });
});

// ---------- admin ----------
const parseJSON = (v, name) => {
  if (typeof v !== 'string') return v;
  try { return JSON.parse(v); } catch { throw new HttpError(400, `Invalid ${name}`); }
};
const bool = (v) => v === true || v === 'true';

const bikePayload = (req) => {
  const b = { ...req.body };
  ['colors', 'variants', 'offer'].forEach((k) => { if (b[k] !== undefined) b[k] = parseJSON(b[k], k); });
  ['featured', 'trending', 'bestSeller'].forEach((k) => { if (b[k] !== undefined) b[k] = bool(b[k]); });
  if (b.offer && b.offer.active !== undefined) b.offer.active = bool(b.offer.active);

  const touchesImages = b.existingImages !== undefined || b.imageUrls !== undefined || (req.files && req.files.length) || req.method === 'POST';
  if (touchesImages) {
    const images = [
      ...(b.existingImages ? parseJSON(b.existingImages, 'existingImages') : []),
      ...String(b.imageUrls || '').split('\n').map((s) => s.trim()).filter((s) => /^https?:\/\//.test(s)),
      ...(req.files || []).map((f) => f.cloudUrl || `/uploads/${f.filename}`),
    ];
    b.images = images;
  }
  delete b.existingImages; delete b.imageUrls; delete b.slug; delete b.popularity;
  return b;
};

const removeUploads = (urls = []) => {
  urls.filter((u) => u.startsWith('/uploads/')).forEach((u) => fs.unlink(path.join(__dirname, '..', u), () => {}));
  cloud.destroyUrls(urls.filter((u) => /^https:\/\/res\.cloudinary\.com\//.test(u))); // best effort, not awaited
};

exports.adminList = asyncHandler(async (req, res) => {
  const filter = req.query.q ? await buildFilter({ q: req.query.q }) : {};
  const bikes = await Bike.find(filter).sort({ createdAt: -1 }).limit(300).populate(POPULATE);
  res.json({ bikes });
});

exports.create = asyncHandler(async (req, res) => {
  const bike = await Bike.create(bikePayload(req));
  res.status(201).json({ bike: await bike.populate(POPULATE) });
});

exports.update = asyncHandler(async (req, res) => {
  const bike = await Bike.findById(req.params.id);
  if (!bike) throw new HttpError(404, 'Motorcycle not found');
  const before = [...bike.images];
  const data = bikePayload(req);
  if (data.offer) data.offer = { ...bike.offer.toObject(), ...data.offer };
  bike.set(data);
  await bike.save();
  removeUploads(before.filter((u) => !bike.images.includes(u)));
  res.json({ bike: await bike.populate(POPULATE) });
});

exports.remove = asyncHandler(async (req, res) => {
  const bike = await Bike.findByIdAndDelete(req.params.id);
  if (!bike) throw new HttpError(404, 'Motorcycle not found');
  await Wishlist.updateMany({}, { $pull: { bikes: bike._id } });
  removeUploads(bike.images);
  res.json({ message: 'Motorcycle deleted' });
});
