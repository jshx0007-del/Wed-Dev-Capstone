const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/products?search=&category=&minPrice=&maxPrice=&sort=price_asc|price_desc|newest&page=&limit=
exports.list = asyncHandler(async (req, res) => {
  const { search, category, minPrice, maxPrice, sort } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 8, 1), 50);

  const filter = {};
  if (search) {
    const rx = { $regex: escapeRegex(search), $options: 'i' };
    filter.$or = [{ name: rx }, { description: rx }];
  }
  if (category) filter.category = category;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  const sortMap = { price_asc: { price: 1 }, price_desc: { price: -1 }, newest: { createdAt: -1 } };
  const useRandom = sort === 'random' || !sort;

  const total = await Product.countDocuments(filter);

  let products;
  if (useRandom) {
    // Use $sample for random order; apply filter via $match first
    const pipeline = [];
    if (Object.keys(filter).length) pipeline.push({ $match: filter });
    pipeline.push({ $sample: { size: total } });            // shuffle all matching docs
    pipeline.push({ $skip: (page - 1) * limit });
    pipeline.push({ $limit: limit });
    products = await Product.aggregate(pipeline);
  } else {
    const sortBy = sortMap[sort] || sortMap.newest;
    products = await Product.find(filter).sort(sortBy).skip((page - 1) * limit).limit(limit);
  }

  res.json({ products, page, limit, total, pages: Math.ceil(total / limit) });
});

// GET /api/products/categories
exports.categories = asyncHandler(async (req, res) => {
  res.json({ categories: await Product.distinct('category') });
});

// GET /api/products/:id
exports.getOne = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  res.json({ product });
});

// POST /api/products  (admin)
exports.create = asyncHandler(async (req, res) => {
  const { name, description, price, stock, category, imageUrl } = req.body;
  const product = await Product.create({ name, description, price, stock, category, imageUrl, createdBy: req.user._id });
  res.status(201).json({ product });
});

// PUT /api/products/:id  (admin)
exports.update = asyncHandler(async (req, res) => {
  const allowed = ['name', 'description', 'price', 'stock', 'category', 'imageUrl'];
  const updates = {};
  allowed.forEach((k) => req.body[k] !== undefined && (updates[k] = req.body[k]));
  const product = await Product.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!product) throw new ApiError(404, 'Product not found');
  res.json({ product });
});

// DELETE /api/products/:id  (admin)
exports.remove = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  res.json({ message: 'Product deleted' });
});
