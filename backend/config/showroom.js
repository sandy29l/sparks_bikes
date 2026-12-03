// Edit this file to match the real dealership. The frontend reads it via GET /api/bookings/showrooms.
module.exports = {
  brand: 'Sparks Bikes',
  phone: '+91 8124467221',
  whatsapp: '8124467221', // digits only, with country code
  email: 'hello@sparksbikes.example',
  hours: [
    { days: 'Monday to Saturday', time: '10:00 am to 7:00 pm' },
    { days: 'Sunday', time: '11:00 am to 4:00 pm' },
  ],
  social: { instagram: 'https://instagram.com/', facebook: 'https://facebook.com/', youtube: 'https://youtube.com/', x: 'https://x.com/' },
  showrooms: [
    { id: 'chennai-anna-nagar', name: 'Sparks Bikes Chennai', address: '3/376 Veerapuram main road Morai, Anna Nagar, Chennai, Tamil Nadu 600055', mapQuery: 'Morai, chennai' },
  ],
  // Test ride slots (24h). The API only accepts these.
  slots: ['10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '18:00'],
};
