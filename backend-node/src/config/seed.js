import { pool, testConnection } from './database.js';
import { hashPassword } from '../utils/password.js';

async function seed() {
  await testConnection();

  const rolesData = [
    { name: 'ROLE_ADMIN', description: 'Administrator with full access' },
    { name: 'ROLE_MANAGER', description: 'Store Manager' },
    { name: 'ROLE_CASHIER', description: 'POS Cashier / Staff' },
  ];

  for (const r of rolesData) {
    await pool.query(
      `INSERT INTO roles (name, description)
       VALUES ($1, $2)
       ON CONFLICT (name) DO NOTHING`,
      [r.name, r.description]
    );
  }

  const { rows: roleRows } = await pool.query('SELECT id, name FROM roles');
  const roleMap = new Map(roleRows.map((r) => [r.name, r.id]));

  const defaultPassword = await hashPassword(process.env.SEED_PASSWORD || 'password123');
  const usersData = [
    { username: 'admin', email: 'admin@ridersmenswear.com', roleId: roleMap.get('ROLE_ADMIN') },
    { username: 'manager', email: 'manager@ridersmenswear.com', roleId: roleMap.get('ROLE_MANAGER') },
    { username: 'cashier', email: 'cashier@ridersmenswear.com', roleId: roleMap.get('ROLE_CASHIER') },
  ];

  for (const u of usersData) {
    if (!u.roleId) continue;
    // Never overwrite existing users or their passwords
    await pool.query(
      `INSERT INTO users (username, password, email, role_id, status)
       VALUES ($1, $2, $3, $4, 'ACTIVE')
       ON CONFLICT (username) DO NOTHING`,
      [u.username, defaultPassword, u.email, u.roleId]
    );
  }

  await pool.query(
    `INSERT INTO settings (setting_key, setting_value, description)
     VALUES ($1, $2, $3)
     ON CONFLICT (setting_key) DO NOTHING`,
    ['store_name', "The Riders Men's Wear", 'Store Name']
  );

  console.log('PostgreSQL seed completed safely (existing records preserved).');
  await pool.end();
}

seed().catch(async (err) => {
  console.error('Seed failed:', err.message);
  await pool.end();
  process.exit(1);
});
