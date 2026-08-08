const AppError = require('./AppError');

function requireFields(body, fields) {
  const missing = fields.filter((field) => body[field] === undefined || body[field] === null || String(body[field]).trim() === '');
  if (missing.length) throw new AppError(`Missing required field(s): ${missing.join(', ')}`, 400, { missing });
}

function normaliseEmail(value) {
  const email = String(value || '').trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new AppError('Enter a valid email address.', 400);
  return email;
}

function ensurePassword(value) {
  const password = String(value || '');
  if (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) {
    throw new AppError('Password must be at least 8 characters and include upper-case, lower-case and a number.', 400);
  }
  return password;
}

function positiveInteger(value, field = 'quantity') {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1) throw new AppError(`${field} must be a positive whole number.`, 400);
  return number;
}

module.exports = { requireFields, normaliseEmail, ensurePassword, positiveInteger };
