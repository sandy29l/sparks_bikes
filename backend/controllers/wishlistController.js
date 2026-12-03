const Wishlist = require('../models/Wishlist');
const Bike = require('../models/Bike');
const { asyncHandler } = require('../middleware/error');
const { isObjectId } = require('../utils/helpers');

const load = async (userId) => (await Wishlist.findOne({ user: userId })) || new Wishlist({ user: userId, bikes: [] });
const respond = async (res, wl) => {
  await wl.populate({ path: 'bikes', populate: { path: 'category', select: 'name slug' } });
  res.json({ bikes: wl.bikes, ids: wl.bikes.map((b) => String(b._id)) });
};

exports.get = asyncHandler(async (req, res) => respond(res, await load(req.user._id)));

exports.add = asyncHandler(async (req, res) => {
  const wl = await load(req.user._id);
  if (isObjectId(req.params.bikeId) && !wl.bikes.some((b) => String(b) === req.params.bikeId) && (await Bike.exists({ _id: req.params.bikeId }))) {
    wl.bikes.push(req.params.bikeId);
    await wl.save();
  }
  await respond(res, wl);
});

exports.remove = asyncHandler(async (req, res) => {
  const wl = await load(req.user._id);
  wl.bikes = wl.bikes.filter((b) => String(b) !== req.params.bikeId);
  await wl.save();
  await respond(res, wl);
});

// Merge a guest (localStorage) wishlist into the account after login.
exports.merge = asyncHandler(async (req, res) => {
  const ids = (Array.isArray(req.body.ids) ? req.body.ids : []).filter(isObjectId);
  const valid = await Bike.find({ _id: { $in: ids } }).select('_id');
  const wl = await load(req.user._id);
  const have = new Set(wl.bikes.map(String));
  valid.forEach((b) => { if (!have.has(String(b._id))) wl.bikes.push(b._id); });
  await wl.save();
  await respond(res, wl);
});
