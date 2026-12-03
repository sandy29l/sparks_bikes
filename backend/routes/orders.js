const router = require('express').Router();
const c = require('../controllers/orderController');
const { protect } = require('../middleware/auth');

router.get('/payment-config', c.paymentConfig);
router.use(protect);
router.post('/', c.create);
router.get('/mine', c.mine);
router.get('/:id', c.getMine);
router.post('/:id/verify', c.verifyPayment);
router.patch('/:id/cancel', c.cancelMine);

module.exports = router;
