const mongoose = require('mongoose');

const schema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    bike: { type: mongoose.Schema.Types.ObjectId, ref: 'Bike', required: [true, 'Select a motorcycle'] },
    name: { type: String, required: [true, 'Full name is required'], trim: true },
    email: { type: String, required: [true, 'Email is required'], lowercase: true, trim: true, match: [/^\S+@\S+\.\S+$/, 'Enter a valid email'] },
    phone: { type: String, required: [true, 'Phone number is required'] },
    date: { type: Date, required: [true, 'Preferred date is required'] },
    time: { type: String, required: [true, 'Preferred time is required'] },
    showroom: { type: String, required: [true, 'Select a showroom'] },
    message: { type: String, default: '', maxlength: 1000 },
    status: { type: String, enum: ['pending', 'approved', 'rejected', 'completed', 'cancelled'], default: 'pending' },
    adminNote: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('TestRideBooking', schema);
