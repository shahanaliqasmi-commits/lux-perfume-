const asyncHandler = require('../../shared/asyncHandler');
const authService = require('./auth.service');

const register = asyncHandler(async (req, res) => {
  const user = await authService.register(req.body, req);
  res.status(201).json({ success: true, user });
});

const login = asyncHandler(async (req, res) => {
  const user = await authService.login(req.body, req);
  res.json({ success: true, user });
});

const logout = asyncHandler(async (req, res) => {
  await new Promise((resolve, reject) => req.session.destroy((error) => error ? reject(error) : resolve()));
  res.clearCookie('luxe.sid');
  res.json({ success: true, message: 'Signed out successfully.' });
});

const me = asyncHandler(async (req, res) => {
  if (!req.session?.userId) return res.json({ success: true, user: null });
  const user = await authService.currentUser(req.session.userId);
  res.json({ success: true, user });
});

module.exports = { register, login, logout, me };
