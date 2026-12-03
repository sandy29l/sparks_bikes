const router = require('express').Router();
const c = require('../controllers/wishlistController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', c.get);
router.post('/merge', c.merge);
router.post('/:bikeId', c.add);
router.delete('/:bikeId', c.remove);

module.exports = router;
