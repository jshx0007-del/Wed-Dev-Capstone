const router = require('express').Router();
const c = require('../controllers/orderController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/', c.placeOrder);
router.get('/mine', c.myOrders);
router.get('/:id', c.getOrder);

module.exports = router;
