import app from './app.js';
import { env } from './config/environment.js';
import { pool, testConnection } from './config/database.js';

const PORT = env.port || 5000;

let server;

async function start() {
  try {
    await testConnection();
    console.log('Neon PostgreSQL database connection established.');
  } catch (err) {
    console.warn('Warning: PostgreSQL connection failed on startup:', err.message);
  }

  server = app.listen(PORT, () => {
    console.log(`EliteWear POS Node.js + PostgreSQL backend running on port ${PORT} (${env.nodeEnv})`);
  });
}

async function shutdown(signal) {
  console.log(`Received ${signal}. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  } else {
    await pool.end();
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start();
