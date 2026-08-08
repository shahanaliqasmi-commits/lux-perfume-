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

const output = path.resolve(__dirname, '../../../database/exported');
const models = [
  ['users.json', User], ['fragrancefamilies.json', FragranceFamily], ['products.json', Product],
  ['carts.json', Cart], ['orders.json', Order], ['reviews.json', Review],
  ['contactmessages.json', ContactMessage], ['newslettersubscribers.json', NewsletterSubscriber], ['promotions.json', Promotion]
];

async function run() {
  await connectDatabase();
  fs.mkdirSync(output, { recursive: true });
  for (const [file, Model] of models) {
    const rows = await Model.find().lean();
    fs.writeFileSync(path.join(output, file), JSON.stringify(rows, null, 2));
    console.log(`[export] ${file}: ${rows.length}`);
  }
  await mongoose.disconnect();
}
run().catch(async (error) => { console.error(error); await mongoose.disconnect(); process.exit(1); });
