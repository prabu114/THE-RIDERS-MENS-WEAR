import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';

if (nodeEnv === 'production') {
  if (!process.env.DATABASE_URL) {
    throw new Error('FATAL: DATABASE_URL is required in production.');
  }
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'replace_with_secure_secret') {
    throw new Error('FATAL: A secure JWT_SECRET is required in production.');
  }
}

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  databaseUrl: process.env.DATABASE_URL || '',
  directDatabaseUrl: process.env.DIRECT_DATABASE_URL || process.env.DATABASE_URL || '',
  jwt: {
    secret: process.env.JWT_SECRET || 'dev_only_secret_not_for_production',
    expiresIn: process.env.JWT_EXPIRATION || '24h',
  },
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
};
