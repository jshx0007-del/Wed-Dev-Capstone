const router = require('express').Router();
const c = require('../controllers/cartController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', c.getCart);
router.post('/', c.addItem);
router.put('/:productId', c.updateItem);
router.delete('/:productId', c.removeItem);

module.exports = router;
