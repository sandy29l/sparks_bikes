const mongoose = require('mongoose');

module.exports = mongoose.model(
  'Wishlist',
  new mongoose.Schema(
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
      bikes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Bike' }],
    },
    { timestamps: true }
  )
);
