const Cart = require('../models/Cart');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const getPopulatedCart = async (userId) => {
  const cart = await Cart.findOne({ user: userId }).populate('items.product');
  const items = (cart ? cart.items : []).filter((i) => i.product); // drop deleted products
  const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0);
  return { items, subtotal };
};

// GET /api/cart
exports.getCart = asyncHandler(async (req, res) => {
  res.json(await getPopulatedCart(req.user._id));
});

// POST /api/cart  { productId, quantity }  -> adds (or increases) a line
exports.addItem = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const quantity = parseInt(req.body.quantity) || 1;
  if (quantity < 1) throw new ApiError(400, 'Quantity must be at least 1');

  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, 'Product not found');

  const cart = (await Cart.findOne({ user: req.user._id })) || new Cart({ user: req.user._id, items: [] });
  const line = cart.items.find((i) => i.product.equals(productId));
  const newQty = (line ? line.quantity : 0) + quantity;
  if (newQty > product.stock) throw new ApiError(400, `Only ${product.stock} in stock for "${product.name}"`);

  if (line) line.quantity = newQty;
  else cart.items.push({ product: productId, quantity });
  await cart.save();
  res.status(201).json(await getPopulatedCart(req.user._id));
});

// PUT /api/cart/:productId  { quantity }  -> sets quantity
exports.updateItem = asyncHandler(async (req, res) => {
  const quantity = parseInt(req.body.quantity);
  if (!quantity || quantity < 1) throw new ApiError(400, 'Quantity must be at least 1');
  const product = await Product.findById(req.params.productId);
  if (!product) throw new ApiError(404, 'Product not found');
  if (quantity > product.stock) throw new ApiError(400, `Only ${product.stock} in stock`);

  const cart = await Cart.findOne({ user: req.user._id });
  const line = cart && cart.items.find((i) => i.product.equals(req.params.productId));
  if (!line) throw new ApiError(404, 'Item not in cart');
  line.quantity = quantity;
  await cart.save();
  res.json(await getPopulatedCart(req.user._id));
});

// DELETE /api/cart/:productId
exports.removeItem = asyncHandler(async (req, res) => {
  await Cart.updateOne({ user: req.user._id }, { $pull: { items: { product: req.params.productId } } });
  res.json(await getPopulatedCart(req.user._id));
});
