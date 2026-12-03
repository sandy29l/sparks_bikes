const router = require('express').Router();
const c = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');

router.get('/recent', c.recent);
router.get('/bike/:bikeId', c.forBike);
router.post('/bike/:bikeId', protect, c.create);

module.exports = router;
