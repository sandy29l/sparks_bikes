const router = require('express').Router();
const c = require('../controllers/enquiryController');
const { protect, optionalAuth } = require('../middleware/auth');

router.post('/', optionalAuth, c.create);
router.get('/mine', protect, c.mine);

module.exports = router;
