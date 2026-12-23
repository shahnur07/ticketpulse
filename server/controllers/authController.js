const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || process.env.JWT_EXPIRE || '7d' });

const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role
});

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !String(name).trim()) {
    return res.status(400).json({ success: false, message: 'Name is required' });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
    return res.status(400).json({ success: false, message: 'A valid email is required' });
  }
  if (!password || String(password).length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
  }
  const user = await User.create({ name, email, password, role: 'user' });
  res.status(201).json({
    success: true,
    data: { user: publicUser(user), token: signToken(user._id) },
    message: 'Registration successful'
  });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }
  const user = await User.findOne({ email: (email || '').toLowerCase().trim() }).select('+password');
  if (!user || !(await user.matchPassword(password || ''))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }
  res.status(200).json({
    success: true,
    data: { user: publicUser(user), token: signToken(user._id) },
    message: 'Login successful'
  });
});

exports.me = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, data: publicUser(req.user) });
});

exports.updateMe = asyncHandler(async (req, res) => {
  if (req.body.name === undefined || !String(req.body.name).trim()) {
    return res.status(400).json({ success: false, message: 'Name is required' });
  }
  req.user.name = String(req.body.name).trim();
  await req.user.save();
  res.status(200).json({ success: true, data: publicUser(req.user), message: 'Profile updated' });
});

exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!user || !(await user.matchPassword(currentPassword || ''))) {
    return res.status(401).json({ success: false, message: 'Current password is incorrect' });
  }
  if (!newPassword || String(newPassword).length < 6) {
    return res.status(400).json({ success: false, message: 'New password must be at least 6 characters' });
  }
  user.password = newPassword;
  await user.save();
  res.status(200).json({ success: true, data: null, message: 'Password changed' });
});

exports.getUsers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role) {
    if (!['user', 'admin'].includes(req.query.role)) {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }
    filter.role = req.query.role;
  }
  const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: users });
});
