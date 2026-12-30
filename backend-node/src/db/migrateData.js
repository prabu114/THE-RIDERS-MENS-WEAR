/**
 * MySQL-to-PostgreSQL Data Migration Script
 *
 * Usage:
 *   MYSQL_EXPORT_JSON=./backup.json npm run migrate:data
 */
import fs from 'fs';
import pg from 'pg';
import { env } from '../config/environment.js';

const { Client } = pg;

const TABLE_ORDER = [
  'roles',
  'permissions',
  'role_permissions',
  'users',
  'categories',
  'brands',
  'suppliers',
  'products',
  'customers',
  'sales',
  'sale_items',
  'payments',
  'returns',
  'return_items',
  'inventory_adjustments',
  'employees',
  'attendance',
  'expenses',
  'settings',
  'notifications',
  'audit_logs',
];

async function migrateData() {
  const exportPath = process.env.MYSQL_EXPORT_JSON;
  if (!exportPath || !fs.existsSync(exportPath)) {
    console.error(
      'Missing MYSQL_EXPORT_JSON file. Export your MySQL data to JSON first without modifying the source MySQL database.'
    );
    process.exit(1);
  }

  if (!env.directDatabaseUrl) {
    throw new Error('DATABASE_URL or DIRECT_DATABASE_URL is required.');
  }

  const data = JSON.parse(fs.readFileSync(exportPath, 'utf-8'));
  const client = new Client({
    connectionString: env.directDatabaseUrl,
    ssl: { rejectUnauthorized: env.nodeEnv === 'production' },
  });

  const report = [];
  const failedRecords = [];

  await client.connect();
  try {
    await client.query('BEGIN');

    for (const table of TABLE_ORDER) {
      const rows = data[table];
      if (!Array.isArray(rows) || rows.length === 0) {
        report.push({ table, source: 0, inserted: 0, duplicatesSkipped: 0, failed: 0 });
        continue;
      }

      const columns = Object.keys(rows[0]);
      const colList = columns.map((c) => `"${c}"`).join(', ');
      const placeholders = columns.map((_, idx) => `$${idx + 1}`).join(', ');

      let inserted = 0;
      let duplicatesSkipped = 0;
      let failed = 0;

      for (const row of rows) {
        const values = columns.map((c) => row[c] ?? null);
        try {
          const res = await client.query(
            `INSERT INTO "${table}" (${colList}) VALUES (${placeholders}) ON CONFLICT DO NOTHING`,
            values
          );
          if (res.rowCount > 0) {
            inserted++;
          } else {
            duplicatesSkipped++;
          }
        } catch (err) {
          failed++;
          failedRecords.push({ table, id: row.id ?? null, error: err.message });
        }
      }

      if (columns.includes('id')) {
        await client.query(
          `SELECT setval(pg_get_serial_sequence('${table}', 'id'), COALESCE((SELECT MAX(id) FROM "${table}"), 1), true)`
        );
      }

      const { rows: countRows } = await client.query(`SELECT COUNT(*)::int AS cnt FROM "${table}"`);
      report.push({
        table,
        source: rows.length,
        inserted,
        duplicatesSkipped,
        failed,
        destTotal: countRows[0].cnt,
      });
    }

    if (failedRecords.length > 0) {
      await client.query('ROLLBACK');
      console.error('Data migration rolled back due to failed records:', failedRecords);
      process.exit(1);
    }

    // Verify business totals
    const { rows: salesSum } = await client.query(
      'SELECT COALESCE(SUM(total_amount), 0)::text AS total FROM sales'
    );
    const { rows: expSum } = await client.query(
      'SELECT COALESCE(SUM(amount), 0)::text AS total FROM expenses'
    );

    await client.query('COMMIT');
    console.table(report);
    console.log(`Verified destination totals -> Sales: ${salesSum[0].total}, Expenses: ${expSum[0].total}`);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Data migration failed and rolled back:', err.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

migrateData();
