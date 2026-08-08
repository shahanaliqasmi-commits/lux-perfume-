const mongoose = require('mongoose');
const config = require('./env');

async function connectDatabase() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(config.mongoUri, {
    autoIndex: config.nodeEnv !== 'production',
    serverSelectionTimeoutMS: 10000
  });
  console.log(`[database] connected to ${mongoose.connection.name}`);
}

module.exports = { connectDatabase };
