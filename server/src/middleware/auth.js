const AppError = require('../shared/AppError');

function requireAuth(req, _res, next) {
  if (!req.session?.userId) return next(new AppError('Please sign in to continue.', 401));
  next();
}

function requireAdmin(req, _res, next) {
  if (!req.session?.userId) return next(new AppError('Please sign in to continue.', 401));
  if (req.session.role !== 'admin') return next(new AppError('Administrator access is required.', 403));
  next();
}

module.exports = { requireAuth, requireAdmin };
