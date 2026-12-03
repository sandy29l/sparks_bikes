const Category = require('../models/Category');
const Bike = require('../models/Bike');
const { HttpError, asyncHandler } = require('../middleware/error');

exports.list = asyncHandler(async (req, res) => {
  const [categories, counts] = await Promise.all([
    Category.find().sort({ order: 1, name: 1 }).lean(),
    Bike.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
  ]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  res.json({ categories: categories.map((c) => ({ ...c, bikeCount: map[String(c._id)] || 0 })) });
});

exports.create = asyncHandler(async (req, res) => {
  const { name, description, image, order } = req.body;
  res.status(201).json({ category: await Category.create({ name, description, image, order }) });
});

exports.update = asyncHandler(async (req, res) => {
  const cat = await Category.findById(req.params.id);
  if (!cat) throw new HttpError(404, 'Category not found');
  ['name', 'description', 'image', 'order'].forEach((k) => { if (req.body[k] !== undefined) cat[k] = req.body[k]; });
  await cat.save();
  res.json({ category: cat });
});

exports.remove = asyncHandler(async (req, res) => {
  if (await Bike.exists({ category: req.params.id })) throw new HttpError(409, 'Move or delete the motorcycles in this category first');
  await Category.findByIdAndDelete(req.params.id);
  res.json({ message: 'Category deleted' });
});
