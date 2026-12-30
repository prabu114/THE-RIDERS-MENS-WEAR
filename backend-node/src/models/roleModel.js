import { pool } from '../config/database.js';

export const RoleModel = {
  async findByName(name) {
    const { rows } = await pool.query(
      'SELECT id, name, description FROM roles WHERE name = $1 LIMIT 1',
      [name]
    );
    return rows[0] || null;
  },
};
