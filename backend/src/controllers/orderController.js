const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// POST /api/orders  { shippingAddress }  (mock checkout, cash on delivery)
// 1. read the cart  2. atomically decrement stock per line (fails if not enough)
// 3. snapshot price/name/category into the order  4. clear the cart.
// If any line fails, stock already taken is restored.
exports.placeOrder = asyncHandler(async (req, res) => {
  const { shippingAddress } = req.body;
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  const lines = cart ? cart.items.filter((i) => i.product) : [];
  if (!lines.length) throw new ApiError(400, 'Your cart is empty');

  const reserved = [];
  try {
    for (const line of lines) {
      const updated = await Product.findOneAndUpdate(
        { _id: line.product._id, stock: { $gte: line.quantity } },
        { $inc: { stock: -line.quantity } },
        { new: true }
      );
      if (!updated) {
        throw new ApiError(409, `Insufficient stock for "${line.product.name}"`);
      }
      reserved.push({ id: line.product._id, qty: line.quantity });
    }

    const items = lines.map((l) => ({
      product: l.product._id,
      name: l.product.name,
      category: l.product.category,
      price: l.product.price,
      quantity: l.quantity,
    }));
    const totalAmount = items.reduce((s, i) => s + i.price * i.quantity, 0);

    const order = await Order.create({ user: req.user._id, items, totalAmount, shippingAddress });
    cart.items = [];
    await cart.save();
    res.status(201).json({ order });
  } catch (err) {
    // roll back stock reservations
    await Promise.all(reserved.map((r) => Product.updateOne({ _id: r.id }, { $inc: { stock: r.qty } })));
    throw err;
  }
});

// GET /api/orders/mine
exports.myOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ orders });
});

// GET /api/orders/:id  (owner or admin)
exports.getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) throw new ApiError(404, 'Order not found');
  const ownerId = order.user._id ? order.user._id : order.user;
  if (req.user.role !== 'admin' && !ownerId.equals(req.user._id)) throw new ApiError(403, 'Not your order');
  res.json({ order });
});
