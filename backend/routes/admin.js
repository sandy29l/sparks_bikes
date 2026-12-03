const router = require('express').Router();
const upload = require('../middleware/upload');
const cloudUpload = require('../middleware/cloudUpload');
const { adminOnly } = require('../middleware/auth');
const admin = require('../controllers/adminController');
const bikes = require('../controllers/bikeController');
const cats = require('../controllers/categoryController');
const bookings = require('../controllers/bookingController');
const enquiries = require('../controllers/enquiryController');
const orders = require('../controllers/orderController');

router.use(adminOnly);
router.get('/stats', admin.stats);

router.get('/bikes', bikes.adminList);
router.post('/bikes', upload.array('images', 10), cloudUpload, bikes.create);
router.put('/bikes/:id', upload.array('images', 10), cloudUpload, bikes.update);
router.delete('/bikes/:id', bikes.remove);

router.post('/categories', cats.create);
router.put('/categories/:id', cats.update);
router.delete('/categories/:id', cats.remove);

router.get('/bookings', bookings.adminList);
router.patch('/bookings/:id', bookings.updateStatus);

router.get('/customers', admin.customers);
router.get('/customers/:id', admin.customer);

router.get('/enquiries', enquiries.adminList);
router.post('/enquiries/:id/reply', enquiries.reply);
router.patch('/enquiries/:id', enquiries.updateStatus);

router.get('/orders', orders.adminList);
router.patch('/orders/:id', orders.adminUpdate);

module.exports = router;
