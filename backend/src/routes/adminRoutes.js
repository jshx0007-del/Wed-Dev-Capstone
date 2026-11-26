const router = require('express').Router();
const c = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));
router.get('/orders', c.allOrders);
router.patch('/orders/:id/status', c.updateStatus);
router.get('/reports/sales', c.salesReport);

module.exports = router;
