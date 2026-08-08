const test = require('node:test');
const assert = require('node:assert/strict');
const { scoreProduct } = require('../src/modules/recommendation/recommendation.scoring');

test('scores a matching family, intensity and occasion above a mismatch', () => {
  const product = { family: { _id: 'abc' }, intensity: 'Bold', occasions: ['evening'], seasons: ['winter'], price: 70, ratingAverage: 4.7 };
  const match = scoreProduct(product, { intensity: 'bold', occasion: 'evening', season: 'winter', budget: 80 }, 'abc');
  const mismatch = scoreProduct(product, { intensity: 'light', occasion: 'sport', season: 'summer', budget: 40 }, 'xyz');
  assert.ok(match.score > mismatch.score);
  assert.ok(match.reasons.length >= 4);
});
