const router = require('express').Router();
const c = require('../controllers/bookingController');
const { protect, optionalAuth } = require('../middleware/auth');

router.get('/showrooms', c.showrooms);
router.post('/', optionalAuth, c.create);
router.get('/mine', protect, c.mine);
router.patch('/:id/cancel', protect, c.cancelMine);

module.exports = router;
