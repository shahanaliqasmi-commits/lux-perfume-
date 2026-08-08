const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const errors = [];
const notes = [];
function fail(message) { errors.push(message); }
function pass(message) { notes.push(message); }
function exists(relative) { const ok = fs.existsSync(path.join(root, relative)); if (!ok) fail(`Missing: ${relative}`); return ok; }
function readJson(relative) { try { return JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8')); } catch (error) { fail(`Invalid JSON ${relative}: ${error.message}`); return []; } }

const required = [
  'README.md','client/package.json','client/index.html','client/src/App.jsx','client/src/styles.css','client/public/images/favicon.png',
  'server/package.json','server/.env.example','server/src/app.js','server/src/index.js','server/src/seed/seed.js',
  'database/users.json','database/fragrancefamilies.json','database/products.json','database/carts.json','database/orders.json',
  'database/reviews.json','database/contactmessages.json','database/newslettersubscribers.json','database/promotions.json',
  'docs/DATABASE_DESIGN.md','docs/API_DOCUMENTATION.md','docs/MARKING_EVIDENCE.md','docs/TESTING_CHECKLIST.md','docs/database-erd.svg',
  'render.yaml','Procfile','.gitignore'
];
required.forEach(exists);

const datasets = {
  users: readJson('database/users.json'), families: readJson('database/fragrancefamilies.json'), products: readJson('database/products.json'),
  carts: readJson('database/carts.json'), orders: readJson('database/orders.json'), reviews: readJson('database/reviews.json'),
  messages: readJson('database/contactmessages.json'), subscribers: readJson('database/newslettersubscribers.json'), promotions: readJson('database/promotions.json')
};

for (const [name, rows] of Object.entries(datasets)) {
  if (!Array.isArray(rows)) fail(`${name} must be a JSON array.`);
  else pass(`${name}: ${rows.length} records`);
}

const allIds = new Set();
for (const [name, rows] of Object.entries(datasets)) {
  for (const row of rows) {
    if (!/^[a-f\d]{24}$/i.test(row._id || '')) fail(`${name} contains invalid ObjectId: ${row._id}`);
    if (allIds.has(row._id)) fail(`Duplicate ObjectId across datasets: ${row._id}`);
    allIds.add(row._id);
  }
}
const userIds = new Set(datasets.users.map((x) => x._id));
const familyIds = new Set(datasets.families.map((x) => x._id));
const productIds = new Set(datasets.products.map((x) => x._id));
const productMap = new Map(datasets.products.map((x) => [x._id, x]));

for (const p of datasets.products) {
  if (!familyIds.has(p.family)) fail(`Product ${p.name} has missing family ${p.family}`);
  if (p.stock < 0 || p.price < 0) fail(`Product ${p.name} has negative stock/price.`);
  if (!exists(`client/public/images/${p.image}`)) fail(`Product image missing for ${p.name}: ${p.image}`);
}
for (const cart of datasets.carts) {
  if (!userIds.has(cart.user)) fail(`Cart ${cart._id} has missing user.`);
  for (const line of cart.items || []) if (!productIds.has(line.product)) fail(`Cart ${cart._id} has missing product ${line.product}`);
}
for (const order of datasets.orders) {
  if (!userIds.has(order.user)) fail(`Order ${order.orderNumber} has missing user.`);
  let subtotal = 0;
  for (const line of order.items || []) {
    if (!productIds.has(line.product)) fail(`Order ${order.orderNumber} has missing product ${line.product}`);
    const expected = Math.round(line.unitPrice * line.quantity * 100) / 100;
    if (Math.abs(expected - line.lineTotal) > 0.001) fail(`Order ${order.orderNumber} line total is incorrect for ${line.name}`);
    subtotal += line.lineTotal;
  }
  subtotal = Math.round(subtotal * 100) / 100;
  if (Math.abs(subtotal - order.subtotal) > 0.001) fail(`Order ${order.orderNumber} subtotal mismatch.`);
  const expectedTotal = Math.round((order.subtotal - order.discount + order.delivery) * 100) / 100;
  if (Math.abs(expectedTotal - order.total) > 0.001) fail(`Order ${order.orderNumber} total mismatch.`);
}
for (const review of datasets.reviews) {
  if (!userIds.has(review.user)) fail(`Review ${review._id} has missing user.`);
  if (!productIds.has(review.product)) fail(`Review ${review._id} has missing product.`);
  if (review.rating < 1 || review.rating > 5) fail(`Review ${review._id} has invalid rating.`);
}
for (const promo of datasets.promotions) for (const id of promo.productIds || []) if (!productIds.has(id)) fail(`Promotion ${promo.code} has missing product ${id}`);

const uniqueChecks = [
  ['user emails', datasets.users.map((x) => x.email.toLowerCase())], ['family slugs', datasets.families.map((x) => x.slug)],
  ['product SKUs', datasets.products.map((x) => x.sku)], ['product slugs', datasets.products.map((x) => x.slug)],
  ['order numbers', datasets.orders.map((x) => x.orderNumber)], ['subscriber emails', datasets.subscribers.map((x) => x.email.toLowerCase())],
  ['promotion codes', datasets.promotions.map((x) => x.code)]
];
for (const [label, values] of uniqueChecks) if (new Set(values).size !== values.length) fail(`Duplicate ${label}.`);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === 'node_modules' || entry.name === 'dist' ? [] : walk(full);
    return [full];
  });
}
const files = walk(root);
const jsFiles = files.filter((file) => file.endsWith('.js') && !file.includes(`${path.sep}client${path.sep}`));
for (const file of jsFiles) {
  try { execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' }); }
  catch (error) { fail(`JavaScript syntax error in ${path.relative(root, file)}: ${error.stderr?.toString() || error.message}`); }
}
pass(`Server/root JavaScript syntax checked: ${jsFiles.length} files`);

const forbidden = files.filter((file) => /(^|[\\/])\.env$/.test(file) || file.includes(`${path.sep}node_modules${path.sep}`));
if (forbidden.length) fail(`Forbidden submission files found: ${forbidden.map((f) => path.relative(root, f)).join(', ')}`);

const packageText = files.filter((f) => /\.(js|jsx|json|md|yaml|yml|example)$/.test(f)).map((f) => fs.readFileSync(f, 'utf8')).join('\n');
if (/mongodb(?:\+srv)?:\/\/[^<\s]+:[^<\s]+@/i.test(packageText)) fail('A credential-bearing MongoDB URI appears in source files.');

if (datasets.products.length < 12) fail('Product population is not extensive enough for the intended evidence.');
if (datasets.families.length < 5) fail('Too few fragrance families.');
if (datasets.orders.length < 3) fail('Too few sample orders.');

console.log('\nLuxe Perfume D2 validation');
console.log('---------------------------');
notes.forEach((message) => console.log(`PASS  ${message}`));
if (errors.length) {
  errors.forEach((message) => console.error(`FAIL  ${message}`));
  console.error(`\nValidation failed with ${errors.length} issue(s).`);
  process.exit(1);
}
console.log(`\nValidation passed: ${files.length} files inspected and all relationships/constraints checked.`);
