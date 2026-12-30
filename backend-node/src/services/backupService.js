import { pool, withTransaction } from '../config/database.js';

function escapeSqlValue(val) {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number' || typeof val === 'bigint') return String(val);
  if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
  if (val instanceof Date) {
    return `'${val.toISOString()}'`;
  }
  const str = String(val).replace(/'/g, "''");
  return `'${str}'`;
}

export const BackupService = {
  async generateBackupSql() {
    const lines = ['-- EliteWear POS PostgreSQL Backup', 'BEGIN;', ''];
    const { rows: tables } = await pool.query(
      `SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename != 'schema_migrations' ORDER BY tablename`
    );

    for (const { tablename } of tables) {
      const { rows } = await pool.query(`SELECT * FROM "${tablename}"`);
      if (!rows.length) continue;
      lines.push(`TRUNCATE TABLE "${tablename}" RESTART IDENTITY CASCADE;`);
      for (const row of rows) {
        const cols = Object.keys(row).map((c) => `"${c}"`).join(', ');
        const vals = Object.values(row).map(escapeSqlValue).join(', ');
        lines.push(`INSERT INTO "${tablename}" (${cols}) VALUES (${vals});`);
      }
      lines.push('');
    }

    lines.push('COMMIT;');
    return lines.join('\n');
  },

  async restoreFromSql(sqlContent) {
    const statements = sqlContent
      .split(/;\r?\n/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !s.startsWith('--') && s !== 'BEGIN' && s !== 'COMMIT');

    await withTransaction(async (client) => {
      for (const stmt of statements) {
        await client.query(stmt);
      }
    });
  },
};
