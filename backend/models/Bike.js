const mongoose = require('mongoose');

const bikeSchema = new mongoose.Schema(
  {
    brand: { type: String, required: [true, 'Brand is required'], trim: true },
    model: { type: String, required: [true, 'Model is required'], trim: true },
    slug: { type: String, unique: true, lowercase: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: [true, 'Category is required'] },
    description: { type: String, default: '' },
    price: { type: Number, required: [true, 'Price is required'], min: [1, 'Price must be positive'] },
    engineCC: { type: Number, required: [true, 'Engine capacity is required'], min: 0 }, // 0 for electric
    power: { type: String, default: '' },
    torque: { type: String, default: '' },
    mileage: { type: Number, default: 0, min: 0 }, // km/l; for electric bikes use rangeKm instead
    rangeKm: { type: Number, default: 0 },
    fuelType: { type: String, enum: ['Petrol', 'Electric', 'Hybrid'], default: 'Petrol' },
    transmission: { type: String, default: '' },
    fuelCapacity: { type: Number, default: 0 }, // litres (kWh for electric)
    brakes: { type: String, default: '' },
    abs: { type: String, default: 'None' },
    kerbWeight: { type: Number, default: 0 }, // kg
    colors: [{ name: String, hex: String }],
    variants: [{ name: String, price: Number }],
    warranty: { type: String, default: '' },
    images: [String],
    stock: { type: Number, default: 0, min: 0 },
    featured: { type: Boolean, default: false },
    trending: { type: Boolean, default: false },
    bestSeller: { type: Boolean, default: false },
    popularity: { type: Number, default: 0 },
    offer: {
      active: { type: Boolean, default: false },
      discountPercent: { type: Number, default: 0, min: 0, max: 90 },
      label: { type: String, default: '' },
    },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

bikeSchema.virtual('availability').get(function availability() {
  return this.stock > 5 ? 'In Stock' : this.stock > 0 ? 'Limited Stock' : 'Out of Stock';
});
bikeSchema.virtual('finalPrice').get(function finalPrice() {
  return this.offer && this.offer.active && this.offer.discountPercent
    ? Math.round(this.price * (1 - this.offer.discountPercent / 100))
    : this.price;
});
bikeSchema.virtual('name').get(function name() { return `${this.brand} ${this.model}`; });

bikeSchema.pre('validate', function slugify(next) {
  if (this.brand && this.model && (!this.slug || this.isModified('brand') || this.isModified('model'))) {
    this.slug = `${this.brand}-${this.model}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }
  next();
});

bikeSchema.index({ brand: 1, model: 1 });
bikeSchema.index({ price: 1 });

module.exports = mongoose.model('Bike', bikeSchema);
