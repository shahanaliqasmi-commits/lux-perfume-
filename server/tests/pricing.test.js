const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateTotals, calculateDiscount } = require('../src/shared/pricing');

test('adds standard delivery below £75', () => {
  assert.deepEqual(calculateTotals([{ unitPrice: 46, quantity: 1 }]), { subtotal: 46, discount: 0, delivery: 4.99, total: 50.99 });
});

test('applies free delivery at £75', () => {
  assert.deepEqual(calculateTotals([{ unitPrice: 38, quantity: 2 }]), { subtotal: 76, discount: 0, delivery: 0, total: 76 });
});

test('caps percentage discount', () => {
  const promo = { discountType: 'percentage', discountValue: 10, maximumDiscount: 20, minimumSubtotal: 40 };
  assert.equal(calculateDiscount(300, promo), 20);
});

test('applies fixed gift discount', () => {
  const promo = { discountType: 'fixed', discountValue: 12, minimumSubtotal: 100 };
  assert.deepEqual(calculateTotals([{ unitPrice: 118, quantity: 1 }], promo), { subtotal: 118, discount: 12, delivery: 0, total: 106 });
});
