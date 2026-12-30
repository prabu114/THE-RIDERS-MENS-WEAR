import pg from 'pg';
import { env } from './environment.js';

const { Pool } = pg;

// Note: Do NOT globally parse NUMERIC (OID 1700) to JS float to preserve financial precision.
const useSsl =
  env.databaseUrl.includes('sslmode=require') ||
  env.databaseUrl.includes('neon.tech') ||
  env.nodeEnv === 'production';

export const pool = new Pool({
  connectionString: env.databaseUrl || undefined,
  ssl: useSsl
    ? { rejectUnauthorized: env.nodeEnv === 'production' }
    : false,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err.message);
});

export async function testConnection() {
  const client = await pool.connect();
  try {
    await client.query('SELECT 1');
    return true;
  } finally {
    client.release();
  }
}

export async function withTransaction(callback) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
