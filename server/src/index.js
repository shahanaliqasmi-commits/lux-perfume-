const app = require('./app');
const config = require('./config/env');
const { connectDatabase } = require('./config/database');

async function start() {
  await connectDatabase();
  const server = app.listen(config.port, () => console.log(`[server] Luxe Perfume API listening on port ${config.port}`));
  const shutdown = (signal) => {
    console.log(`[server] ${signal} received; closing connections.`);
    server.close(() => process.exit(0));
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

start().catch((error) => {
  console.error('[server] failed to start', error);
  process.exit(1);
});
