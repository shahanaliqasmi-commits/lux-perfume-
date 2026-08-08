const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const required = ['MONGODB_URI', 'SESSION_SECRET'];
for (const key of required) {
  if (!process.env[key]) {
    console.warn(`[configuration] ${key} is not set. Copy .env.example to .env before running.`);
  }
}

module.exports = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/luxe_perfume_d2',
  sessionSecret: process.env.SESSION_SECRET || 'development-only-change-me',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  trustProxy: Number(process.env.TRUST_PROXY || 0)
};
