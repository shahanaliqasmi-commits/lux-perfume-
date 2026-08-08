const FREE_DELIVERY_THRESHOLD = 75;
const STANDARD_DELIVERY = 4.99;

function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function calculateDiscount(subtotal, promotion) {
  if (!promotion || subtotal < promotion.minimumSubtotal) return 0;
  if (promotion.discountType === 'percentage') {
    const calculated = subtotal * (promotion.discountValue / 100);
    return roundMoney(promotion.maximumDiscount ? Math.min(calculated, promotion.maximumDiscount) : calculated);
  }
  if (promotion.discountType === 'fixed') return roundMoney(Math.min(subtotal, promotion.discountValue));
  return 0;
}

function calculateTotals(items, promotion = null) {
  const subtotal = roundMoney(items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0));
  const discount = calculateDiscount(subtotal, promotion);
  const freeDelivery = subtotal >= FREE_DELIVERY_THRESHOLD || promotion?.discountType === 'free-delivery';
  const delivery = freeDelivery ? 0 : STANDARD_DELIVERY;
  const total = roundMoney(Math.max(0, subtotal - discount + delivery));
  return { subtotal, discount, delivery, total };
}

module.exports = { FREE_DELIVERY_THRESHOLD, STANDARD_DELIVERY, roundMoney, calculateDiscount, calculateTotals };
