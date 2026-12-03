const mongoose = require('mongoose');

const schema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    bike: { type: mongoose.Schema.Types.ObjectId, ref: 'Bike' },
    name: { type: String, required: [true, 'Name is required'], trim: true },
    email: { type: String, required: [true, 'Email is required'], lowercase: true, trim: true, match: [/^\S+@\S+\.\S+$/, 'Enter a valid email'] },
    phone: { type: String, default: '' },
    subject: { type: String, default: 'General enquiry' },
    message: { type: String, required: [true, 'Message is required'], maxlength: 2000 },
    status: { type: String, enum: ['new', 'in-progress', 'resolved'], default: 'new' },
    replies: [{ message: String, by: String, at: { type: Date, default: Date.now } }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Enquiry', schema);
