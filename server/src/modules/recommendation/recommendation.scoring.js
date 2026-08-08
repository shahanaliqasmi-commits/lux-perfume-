function scoreProduct(product, answers, familyId) {
  let score = 0;
  const reasons = [];
  if (familyId && String(product.family?._id || product.family) === String(familyId)) {
    score += 6;
    reasons.push(`matches the ${answers.family} fragrance family`);
  }
  if (answers.intensity && String(product.intensity).toLowerCase() === String(answers.intensity).toLowerCase()) {
    score += 4;
    reasons.push(`has the requested ${String(answers.intensity).toLowerCase()} intensity`);
  }
  if (answers.occasion && (product.occasions || []).includes(String(answers.occasion).toLowerCase())) {
    score += 4;
    reasons.push(`is designed for ${String(answers.occasion).replace('-', ' ')} wear`);
  }
  if (answers.season && (product.seasons || []).includes(String(answers.season).toLowerCase())) {
    score += 2;
    reasons.push(`works well in ${answers.season}`);
  }
  if (answers.budget && product.price <= Number(answers.budget)) {
    score += 2;
    reasons.push('fits the selected budget');
  }
  score += Number(product.ratingAverage || 0) / 5;
  return { score, reasons };
}
module.exports = { scoreProduct };
