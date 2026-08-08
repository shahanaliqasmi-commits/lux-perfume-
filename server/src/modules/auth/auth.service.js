const User = require('./user.model');
const { hashPassword, verifyPassword } = require('../../shared/password');
const { normaliseEmail, ensurePassword, requireFields } = require('../../shared/validators');
const AppError = require('../../shared/AppError');
const cartService = require('../cart/cart.service');

/**
 * Regenerate the session to prevent session fixation and cross-user data leakage.
 * Guest cart is preserved across regeneration so it can be merged into the user's cart.
 */
function regenerateSession(req) {
  return new Promise((resolve, reject) => {
    const guestCart = Array.isArray(req.session.cart) ? [...req.session.cart] : [];
    req.session.regenerate((err) => {
      if (err) return reject(err);
      // Restore guest cart so mergeGuestCartIntoUser can consume it
      req.session.cart = guestCart;
      resolve();
    });
  });
}

async function register(payload, req) {
  requireFields(payload, ['firstName', 'lastName', 'email', 'password']);
  const email = normaliseEmail(payload.email);
  const password = ensurePassword(payload.password);
  if (await User.exists({ email })) throw new AppError('An account with this email already exists.', 409);
  const user = await User.create({
    firstName: String(payload.firstName).trim(),
    lastName: String(payload.lastName).trim(),
    email,
    phone: String(payload.phone || '').trim(),
    passwordHash: await hashPassword(password),
    role: 'customer'
  });
  await regenerateSession(req);
  req.session.userId = String(user._id);
  req.session.role = user.role;
  await cartService.mergeGuestCartIntoUser(req, user._id);
  return user.toSafeObject();
}

async function login(payload, req) {
  requireFields(payload, ['email', 'password']);
  const email = normaliseEmail(payload.email);
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !user.active || !(await verifyPassword(String(payload.password), user.passwordHash))) {
    throw new AppError('Email or password is incorrect.', 401);
  }
  await regenerateSession(req);
  req.session.userId = String(user._id);
  req.session.role = user.role;
  await cartService.mergeGuestCartIntoUser(req, user._id);
  return user.toSafeObject();
}

async function currentUser(userId) {
  const user = await User.findById(userId);
  if (!user || !user.active) throw new AppError('User account is unavailable.', 401);
  return user.toSafeObject();
}

module.exports = { register, login, currentUser };
