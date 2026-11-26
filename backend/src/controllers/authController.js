const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { signAccess, signRefresh, hashToken } = require('../utils/tokens');

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

const issueTokens = async (user) => {
  const accessToken = signAccess(user);
  const refreshToken = signRefresh(user);
  user.refreshTokenHash = hashToken(refreshToken);
  await user.save({ validateBeforeSave: false });
  return { accessToken, refreshToken };
};

// POST /api/auth/register  (role is always "customer"; admins are seeded)
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!password || password.length < 6) throw new ApiError(400, 'Password must be at least 6 characters');
  const hashed = await bcrypt.hash(password, Number(process.env.BCRYPT_ROUNDS) || 10);
  const user = await User.create({ name, email, password: hashed, role: 'customer' });
  const tokens = await issueTokens(user);
  res.status(201).json({ user: publicUser(user), ...tokens });
});

// POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError(400, 'Email and password are required');
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  const tokens = await issueTokens(user);
  res.json({ user: publicUser(user), ...tokens });
});

// POST /api/auth/refresh  (rotates the refresh token)
exports.refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) throw new ApiError(400, 'Refresh token required');
  const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  const user = await User.findById(decoded.id).select('+refreshTokenHash');
  if (!user || user.refreshTokenHash !== hashToken(refreshToken)) {
    throw new ApiError(401, 'Refresh token is no longer valid');
  }
  const tokens = await issueTokens(user);
  res.json({ user: publicUser(user), ...tokens });
});

// POST /api/auth/logout
exports.logout = asyncHandler(async (req, res) => {
  req.user.refreshTokenHash = undefined;
  await req.user.save({ validateBeforeSave: false });
  res.json({ message: 'Logged out' });
});

// GET /api/auth/me  (protected)
exports.me = asyncHandler(async (req, res) => {
  res.json({ user: publicUser(req.user) });
});
