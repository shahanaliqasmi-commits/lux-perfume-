const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const { connectDatabase } = require('../config/database');
const User = require('../modules/auth/user.model');
const FragranceFamily = require('../modules/catalog/family.model');
const Product = require('../modules/catalog/product.model');
const Cart = require('../modules/cart/cart.model');
const Order = require('../modules/orders/order.model');
const Review = require('../modules/engagement/review.model');
const ContactMessage = require('../modules/engagement/contact.model');
const NewsletterSubscriber = require('../modules/engagement/subscriber.model');
const Promotion = require('../modules/engagement/promotion.model');

const databaseDir = path.resolve(__dirname, '../../../database');
function read(name) { return JSON.parse(fs.readFileSync(path.join(databaseDir, name), 'utf8')); }

async function run() {
  await connectDatabase();
  const collections = [
    [Review, 'reviews.json'], [Order, 'orders.json'], [Cart, 'carts.json'], [Product, 'products.json'],
    [FragranceFamily, 'fragrancefamilies.json'], [ContactMessage, 'contactmessages.json'],
    [NewsletterSubscriber, 'newslettersubscribers.json'], [Promotion, 'promotions.json'], [User, 'users.json']
  ];
  for (const [Model] of collections) await Model.deleteMany({});
  const insertionOrder = [
    [User, 'users.json'], [FragranceFamily, 'fragrancefamilies.json'], [Product, 'products.json'],
    [Cart, 'carts.json'], [Order, 'orders.json'], [Review, 'reviews.json'],
    [ContactMessage, 'contactmessages.json'], [NewsletterSubscriber, 'newslettersubscribers.json'], [Promotion, 'promotions.json']
  ];
  for (const [Model, file] of insertionOrder) {
    const records = read(file);
    await Model.insertMany(records, { ordered: true });
    console.log(`[seed] ${file}: ${records.length} records`);
  }
  console.log('[seed] completed. Admin: admin@luxeperfume.test / Admin@123');
  await mongoose.disconnect();
}

run().catch(async (error) => { console.error(error); await mongoose.disconnect(); process.exit(1); });
