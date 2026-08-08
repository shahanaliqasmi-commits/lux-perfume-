const crypto = require('crypto');

function makeOrderNumber() {
  const now = new Date();
  const stamp = `${String(now.getUTCFullYear()).slice(-2)}${String(now.getUTCMonth() + 1).padStart(2, '0')}${String(now.getUTCDate()).padStart(2, '0')}`;
  return `LP-${stamp}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
}

module.exports = { makeOrderNumber };
