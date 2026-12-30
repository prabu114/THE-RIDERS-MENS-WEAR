import { pool } from '../config/database.js';

function mapCategory(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    parentId: row.parent_id,
    status: row.status,
    createdAt: row.created_at,
  };
}

export const CategoryModel = {
  async findAll() {
    const { rows } = await pool.query('SELECT * FROM categories ORDER BY id ASC');
    return rows.map(mapCategory);
  },

  async findById(id) {
    const { rows } = await pool.query('SELECT * FROM categories WHERE id = $1 LIMIT 1', [id]);
    return mapCategory(rows[0]);
  },

  async create({ name, parentId = null, parentCategory = null, status = 'ACTIVE' }) {
    const resolvedParentId = parentId ?? parentCategory?.id ?? null;
    const { rows } = await pool.query(
      'INSERT INTO categories (name, parent_id, status) VALUES ($1, $2, $3) RETURNING *',
      [name, resolvedParentId, status]
    );
    return mapCategory(rows[0]);
  },

  async update(id, { name, parentId, parentCategory, status }) {
    const resolvedParentId = parentId ?? parentCategory?.id ?? null;
    const { rows } = await pool.query(
      'UPDATE categories SET name = $1, parent_id = $2, status = $3 WHERE id = $4 RETURNING *',
      [name, resolvedParentId, status ?? 'ACTIVE', id]
    );
    return mapCategory(rows[0]);
  },

  async delete(id) {
    const result = await pool.query('DELETE FROM categories WHERE id = $1', [id]);
    return result.rowCount > 0;
  },
};
