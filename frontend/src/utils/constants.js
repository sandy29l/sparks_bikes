export const BRAND = 'Sparks bikes';
export const SORT_OPTIONS = [
  { value: 'popularity', label: 'Popularity' },
  { value: 'newest', label: 'Newest arrivals' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'name', label: 'Alphabetical (A to Z)' },
];
export const PRICE_BANDS = [
  { label: 'Any price', min: '', max: '' },
  { label: 'Under ₹1 lakh', min: '', max: 100000 },
  { label: '₹1 to 2.5 lakh', min: 100000, max: 250000 },
  { label: '₹2.5 to 5 lakh', min: 250000, max: 500000 },
  { label: '₹5 to 15 lakh', min: 500000, max: 1500000 },
  { label: 'Above ₹15 lakh', min: 1500000, max: '' },
];
export const CC_BANDS = [
  { label: 'Any engine', min: '', max: '' },
  { label: 'Up to 150 cc', min: '', max: 150 },
  { label: '150 to 350 cc', min: 150, max: 350 },
  { label: '350 to 700 cc', min: 350, max: 700 },
  { label: 'Above 700 cc', min: 700, max: '' },
];
export const MILEAGE_OPTIONS = [
  { label: 'Any mileage', value: '' },
  { label: '25 km/l and above', value: 25 },
  { label: '40 km/l and above', value: 40 },
  { label: '60 km/l and above', value: 60 },
];
export const FUEL_TYPES = ['Petrol', 'Electric', 'Hybrid'];
export const TESTIMONIALS = [
  { name: 'Arjun M.', bike: 'Royal Enfield Himalayan 450', text: 'The test ride was booked in two minutes and the team had the bike ready on arrival. No pressure, just straight answers.' },
  { name: 'Priya S.', bike: 'Yamaha YZF-R15 V4', text: 'I compared three sports bikes side by side on the site before visiting. Saved me a full weekend of showroom hopping.' },
  { name: 'Rahul K.', bike: 'Triumph Speed 400', text: 'Financing options were explained clearly and delivery happened on the date promised. Smooth from enquiry to keys.' },
];
