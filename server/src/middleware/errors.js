const AppError = require('../shared/AppError');

function notFound(req, _res, next) {
  next(new AppError(`Route ${req.method} ${req.originalUrl} was not found.`, 404));
}

function errorHandler(error, _req, res, _next) {
  let err = error;
  if (error.name === 'CastError') err = new AppError('The supplied record identifier is invalid.', 400);
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || error.keyValue || {})[0] || 'value';
    err = new AppError(`A record with that ${field} already exists.`, 409);
  }
  if (error.name === 'ValidationError') {
    const details = Object.values(error.errors).map((item) => item.message);
    err = new AppError(details.join(' '), 400, details);
  }

  const statusCode = err.statusCode || 500;
  const payload = {
    success: false,
    message: statusCode === 500 && process.env.NODE_ENV === 'production' ? 'An unexpected server error occurred.' : err.message,
    ...(err.details ? { details: err.details } : {}),
    ...(process.env.NODE_ENV !== 'production' && statusCode === 500 ? { stack: err.stack } : {})
  };
  if (statusCode >= 500) console.error(err);
  res.status(statusCode).json(payload);
}

module.exports = { notFound, errorHandler };
