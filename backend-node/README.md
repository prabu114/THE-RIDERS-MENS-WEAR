# THE RIDERS MEN'S WEAR — Node.js + Express.js Backend (Neon PostgreSQL)

Node.js (ES Modules) + Express.js backend connected to **Neon PostgreSQL** via `pg` (`Pool` with SSL).

## Prerequisites

- **Node.js**: v20 LTS or higher
- **Neon PostgreSQL**: Cloud PostgreSQL database (pooled `DATABASE_URL` + direct `DIRECT_DATABASE_URL`)

## Installation

```bash
cd backend-node
npm install
```

## Environment Variables

Copy `.env.example` to `.env`:

```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://YOUR_USER:YOUR_PASSWORD@YOUR_NEON_HOST.neon.tech/elitewear_pos?sslmode=require
DIRECT_DATABASE_URL=postgresql://YOUR_USER:YOUR_PASSWORD@YOUR_NEON_DIRECT_HOST.neon.tech/elitewear_pos?sslmode=require
JWT_SECRET=replace_with_secure_secret
JWT_EXPIRATION=24h
FRONTEND_URL=http://localhost:3000
```

## Schema & Data Migration

1. **Apply PostgreSQL schema migrations** (uses `DIRECT_DATABASE_URL` and tracks applied files in `schema_migrations`):
   ```bash
   npm run migrate
   ```
2. **Migrate existing MySQL data** (export your MySQL tables to JSON without modifying the source MySQL database, then run):
   ```bash
   MYSQL_EXPORT_JSON=./mysql-backup.json npm run migrate:data
   ```

## Running Locally

```bash
npm run dev    # development
npm start      # production
```

## Testing

```bash
npm test
```

## Backup & Recovery

- **Backup**: `GET /api/settings/backup` downloads `elitewear-pos-backup.sql` (PostgreSQL-compatible `TRUNCATE` + `INSERT` statements).
- **Restore**: `POST /api/settings/restore` (multipart `file`) executes the SQL restore inside a PostgreSQL transaction.
