/*
 * Sample data loader.  Usage:  npm run seed        (adds missing data, keeps existing)
 *                              npm run seed:reset  (wipes bikes + categories first)
 *
 * IMPORTANT: prices and specs below are approximate sample values for testing the site.
 * Verify them against the manufacturer before publishing real listings.
 * Image URLs are stock photos; the site falls back to an illustration if one fails to load.
 * Replace them with your own photos through Admin > Motorcycles.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Bike = require('../models/Bike');
const Category = require('../models/Category');

const u = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1400&q=80`;
const PHOTOS = [
  'photo-1558981806-ec527fa84c39', 'photo-1568772585407-9361f9bf3a87', 'photo-1558980394-4c7c9299fe96',
  'photo-1609630875171-b1321377ee65', 'photo-1591637333184-19aa84b3e01f', 'photo-1449426468159-d96dbf08f19f',
  'photo-1558981285-6f0c94958bb6', 'photo-1571188654248-7a89213915f7', 'photo-1622185135505-2d795003994a',
  'photo-1580310614729-ccd69652491d',
].map(u);

const CATEGORIES = [
  ['Sports Bikes', 'Track-bred handling for the street.'],
  ['Super Bikes', 'Literbike performance and flagship engineering.'],
  ['Street Bikes', 'Naked, nimble and built for the city.'],
  ['Cruiser Bikes', 'Low, relaxed and full of character.'],
  ['Adventure Bikes', 'Long-travel suspension for any road.'],
  ['Commuter Bikes', 'Efficient, reliable everyday riders.'],
  ['Electric Bikes', 'Silent torque with zero tailpipe emissions.'],
];

const C = {
  red: { name: 'Racing Red', hex: '#c8102e' }, black: { name: 'Matte Black', hex: '#15161a' }, white: { name: 'Pearl White', hex: '#f2f2f0' },
  blue: { name: 'Cyan Blue', hex: '#1d6fb8' }, grey: { name: 'Steel Grey', hex: '#6b7076' }, orange: { name: 'Sunset Orange', hex: '#f26a1b' },
  green: { name: 'Racing Green', hex: '#1f5f46' }, silver: { name: 'Silver', hex: '#b9bcc2' }, yellow: { name: 'Signal Yellow', hex: '#f2c230' },
};

// [brand, model, category, price, cc, power, torque, mileage, fuelCap, kerb, abs, brakes, transmission, colors, flags, stock, extra]
const BIKES = [
  ['Yamaha', 'YZF-R15 V4', 0, 182000, 155, '18.4 PS @ 10,000 rpm', '14.2 Nm @ 7,500 rpm', 40, 11, 142, 'Dual channel', 'Front 282 mm disc, rear 220 mm disc', '6-speed', ['blue', 'black', 'grey'], 'T', 14],
  ['KTM', 'RC 390', 0, 319000, 373, '42.9 PS @ 9,000 rpm', '37 Nm @ 7,000 rpm', 26, 13.7, 172, 'Dual channel, cornering', 'Front 320 mm disc, rear 230 mm disc', '6-speed', ['orange', 'white'], 'TB', 8],
  ['TVS', 'Apache RR 310', 0, 275000, 312, '34 PS @ 9,700 rpm', '27.3 Nm @ 7,700 rpm', 30, 11, 174, 'Dual channel', 'Front 300 mm disc, rear 240 mm disc', '6-speed', ['red', 'black'], 'N', 6],
  ['Kawasaki', 'Ninja ZX-10R', 1, 1750000, 998, '203 PS @ 13,200 rpm', '114.9 Nm @ 11,400 rpm', 14, 17, 207, 'Bosch IMU cornering ABS', 'Dual front 330 mm, rear 220 mm', '6-speed', ['green', 'black'], 'F', 3],
  ['Ducati', 'Panigale V2', 1, 1800000, 955, '155 PS @ 10,750 rpm', '104 Nm @ 9,000 rpm', 15, 17, 200, 'Cornering ABS EVO', 'Dual front 320 mm, rear 245 mm', '6-speed', ['red', 'white'], 'FT', 2],
  ['BMW', 'S 1000 RR', 1, 2100000, 999, '210 PS @ 13,750 rpm', '113 Nm @ 11,000 rpm', 15, 16.5, 197, 'Race ABS Pro', 'Dual front 320 mm, rear 220 mm', '6-speed', ['white', 'black', 'blue'], 'F', 2],
  ['Triumph', 'Speed 400', 2, 240000, 398, '40 PS @ 8,000 rpm', '37.5 Nm @ 6,500 rpm', 28, 13, 176, 'Dual channel', 'Front 300 mm disc, rear 230 mm disc', '6-speed', ['red', 'black', 'silver'], 'TB', 12],
  ['Honda', 'CB300R', 2, 240000, 286, '31 PS @ 8,500 rpm', '27.5 Nm @ 6,500 rpm', 30, 9.7, 147, 'Dual channel', 'Front 296 mm disc, rear 220 mm disc', '6-speed', ['red', 'grey'], 'N', 7],
  ['Bajaj', 'Pulsar NS200', 2, 157000, 199.5, '24.5 PS @ 9,750 rpm', '18.74 Nm @ 8,000 rpm', 35, 12, 158, 'Single channel', 'Front 300 mm disc, rear 230 mm disc', '6-speed', ['blue', 'black', 'white'], 'B', 20],
  ['Royal Enfield', 'Classic 350', 3, 193000, 349, '20.2 PS @ 6,100 rpm', '27 Nm @ 4,000 rpm', 35, 13, 195, 'Dual channel', 'Front 300 mm disc, rear 270 mm disc', '5-speed', ['green', 'grey', 'black'], 'TB', 25],
  ['Harley-Davidson', 'X440', 3, 240000, 440, '27 PS @ 6,000 rpm', '38 Nm @ 4,000 rpm', 35, 13.5, 190, 'Dual channel', 'Front 320 mm disc, rear 240 mm disc', '6-speed', ['black', 'red', 'silver'], 'N', 9],
  ['Royal Enfield', 'Super Meteor 650', 3, 364000, 648, '47 PS @ 7,250 rpm', '52.3 Nm @ 5,650 rpm', 22, 15.7, 241, 'Dual channel', 'Front 320 mm disc, rear 300 mm disc', '6-speed', ['blue', 'grey', 'black'], 'F', 5],
  ['Royal Enfield', 'Himalayan 450', 4, 285000, 452, '40 PS @ 8,000 rpm', '40 Nm @ 5,500 rpm', 30, 17, 196, 'Dual channel, switchable', 'Front 320 mm disc, rear 270 mm disc', '6-speed', ['grey', 'white', 'green'], 'FB', 10],
  ['KTM', '390 Adventure', 4, 360000, 373, '43 PS @ 9,000 rpm', '37 Nm @ 7,000 rpm', 28, 14.5, 177, 'Cornering ABS, off-road mode', 'Front 320 mm disc, rear 230 mm disc', '6-speed', ['orange', 'white'], 'T', 6],
  ['Hero', 'Splendor Plus', 5, 80000, 97.2, '7.9 PS @ 8,000 rpm', '8.05 Nm @ 6,000 rpm', 70, 9.8, 112, 'CBS', 'Drum brakes front and rear', '4-speed', ['black', 'red', 'grey'], 'B', 40],
  ['Honda', 'Shine 125', 5, 85000, 123.9, '10.7 PS @ 7,500 rpm', '11 Nm @ 6,000 rpm', 60, 10.5, 114, 'CBS', 'Front disc or drum, rear drum', '5-speed', ['black', 'blue', 'red'], 'B', 35],
  ['Revolt', 'RV400', 6, 140000, 0, '3 kW rated', '72 Nm', 0, 0, 108, 'CBS', 'Front 240 mm disc, rear 240 mm disc', 'Automatic', ['red', 'black'], 'T', 10, { fuelType: 'Electric', rangeKm: 150, fuelCapacity: 3.24 }],
  ['Ultraviolette', 'F77', 6, 380000, 0, '27 kW peak', '100 Nm', 0, 0, 207, 'Dual channel, cornering', 'Front 320 mm disc, rear 230 mm disc', 'Automatic', ['grey', 'white'], 'F', 4, { fuelType: 'Electric', rangeKm: 211, fuelCapacity: 10.3 }],
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  if (process.argv.includes('--reset')) { await Bike.deleteMany({}); await Category.deleteMany({}); console.log('Cleared bikes and categories'); }

  const cats = [];
  for (let i = 0; i < CATEGORIES.length; i++) {
    const [name, description] = CATEGORIES[i];
    cats.push((await Category.findOne({ name })) || (await Category.create({ name, description, order: i, image: PHOTOS[i % PHOTOS.length] })));
  }

  let added = 0;
  for (let i = 0; i < BIKES.length; i++) {
    const [brand, model, ci, price, engineCC, power, torque, mileage, fuelCapacity, kerbWeight, abs, brakes, transmission, colors, flags, stock, extra = {}] = BIKES[i];
    if (await Bike.findOne({ brand, model })) continue;
    await Bike.create({
      brand, model, category: cats[ci]._id, price, engineCC, power, torque, mileage, fuelCapacity, kerbWeight, abs, brakes, transmission, stock,
      colors: colors.map((c) => C[c]),
      variants: [{ name: 'Standard', price }, { name: 'Dual-tone / Special', price: Math.round(price * 1.04 / 500) * 500 }],
      warranty: '2 years / unlimited km standard warranty, extendable up to 5 years',
      description: `${brand} ${model}: a ${cats[ci].name.replace(' Bikes', '').toLowerCase()} motorcycle with ${power} and ${torque}. Book a test ride to feel it for yourself.`,
      images: [PHOTOS[(i * 3) % PHOTOS.length], PHOTOS[(i * 3 + 1) % PHOTOS.length], PHOTOS[(i * 3 + 2) % PHOTOS.length]],
      featured: flags.includes('F'), trending: flags.includes('T'), bestSeller: flags.includes('B'),
      popularity: 50 - i * 2 + (flags.includes('B') ? 30 : 0),
      offer: i % 5 === 1 ? { active: true, discountPercent: 5, label: 'Festive offer' } : { active: false, discountPercent: 0, label: '' },
      ...extra,
    });
    added += 1;
  }
  console.log(`Categories: ${cats.length}. Bikes added: ${added}.`);

  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
  if (ADMIN_EMAIL && ADMIN_PASSWORD) {
    if (await User.findOne({ email: ADMIN_EMAIL.toLowerCase() })) console.log('Admin already exists, left unchanged.');
    else { await User.create({ name: ADMIN_NAME || 'Admin', email: ADMIN_EMAIL, password: ADMIN_PASSWORD, role: 'admin' }); console.log(`Admin created: ${ADMIN_EMAIL}`); }
  } else console.log('ADMIN_EMAIL / ADMIN_PASSWORD not set in .env, so no admin was created.');
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
