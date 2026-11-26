const Order = require('../models/Order');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/admin/orders
exports.allOrders = asyncHandler(async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  const orders = await Order.find(filter).populate('user', 'name email').sort({ createdAt: -1 });
  res.json({ orders });
});

// PATCH /api/admin/orders/:id/status  { status }
exports.updateStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');
  order.status = req.body.status; // enum validated by schema -> 400 if invalid
  await order.save();
  res.json({ order });
});

// GET /api/admin/reports/sales
// Aggregation pipeline: revenue per category + top-selling products + overall totals,
// computed in one round trip with $facet.
exports.salesReport = asyncHandler(async (req, res) => {
  const [report] = await Order.aggregate([
    { $unwind: '$items' },
    {
      $facet: {
        revenueByCategory: [
          {
            $group: {
              _id: '$items.category',
              revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
              unitsSold: { $sum: '$items.quantity' },
            },
          },
          { $sort: { revenue: -1 } },
        ],
        topProducts: [
          {
            $group: {
              _id: '$items.product',
              name: { $first: '$items.name' },
              unitsSold: { $sum: '$items.quantity' },
              revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
            },
          },
          { $sort: { unitsSold: -1, revenue: -1 } },
          { $limit: 5 },
        ],
        totals: [
          {
            $group: {
              _id: null,
              revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
              unitsSold: { $sum: '$items.quantity' },
            },
          },
        ],
      },
    },
  ]);

  const totals = (report && report.totals[0]) || { revenue: 0, unitsSold: 0 };
  const orderCount = await Order.countDocuments();
  res.json({
    totalRevenue: totals.revenue,
    totalUnitsSold: totals.unitsSold,
    totalOrders: orderCount,
    revenueByCategory: report ? report.revenueByCategory : [],
    topProducts: report ? report.topProducts : [],
  });
});
