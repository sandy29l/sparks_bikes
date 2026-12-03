const mongoose = require('mongoose');

const schema = new mongoose.Schema(
  {
    bike: { type: mongoose.Schema.Types.ObjectId, ref: 'Bike', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, required: [true, 'Rating is required'], min: 1, max: 5 },
    comment: { type: String, required: [true, 'Write a short review'], maxlength: 1000 },
  },
  { timestamps: true }
);
schema.index({ bike: 1, user: 1 }, { unique: true });

module.exports = mongoose.model('Review', schema);
