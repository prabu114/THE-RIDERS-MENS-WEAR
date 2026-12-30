import { pool } from '../config/database.js';

export const UserModel = {
  async findByUsername(username) {
    const { rows } = await pool.query(
      `SELECT u.id, u.username, u.password, u.email, u.phone, u.role_id, u.status, u.created_at, u.updated_at,
              r.name AS role_name
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE u.username = $1 LIMIT 1`,
      [username]
    );
    return rows[0] || null;
  },

  async create({ username, password, email, phone, roleId, status = 'ACTIVE' }) {
    const { rows } = await pool.query(
      `INSERT INTO users (username, password, email, phone, role_id, status)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [username, password, email, phone || null, roleId, status]
    );
    return rows[0].id;
  },
};
