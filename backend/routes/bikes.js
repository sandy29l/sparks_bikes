const router = require('express').Router();
const c = require('../controllers/bikeController');

router.get('/', c.listBikes);
router.get('/by-ids', c.byIds);
router.get('/suggest', c.suggest);
router.get('/meta', c.meta);
router.get('/home', c.home);
router.get('/:idOrSlug', c.getBike);

module.exports = router;
