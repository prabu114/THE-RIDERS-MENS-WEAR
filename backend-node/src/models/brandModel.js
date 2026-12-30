import { pool } from '../config/database.js';

function mapBrand(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    logoUrl: row.logo_url,
    country: row.country,
    status: row.status,
    createdAt: row.created_at,
  };
}

export const BrandModel = {
  async findAll() {
    const { rows } = await pool.query('SELECT * FROM brands ORDER BY id ASC');
    return rows.map(mapBrand);
  },

  async findById(id) {
    const { rows } = await pool.query('SELECT * FROM brands WHERE id = $1 LIMIT 1', [id]);
    return mapBrand(rows[0]);
  },

  async create({ name, logoUrl = null, country = 'India', status = 'ACTIVE' }) {
    const { rows } = await pool.query(
      'INSERT INTO brands (name, logo_url, country, status) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, logoUrl, country, status]
    );
    return mapBrand(rows[0]);
  },

  async update(id, { name, logoUrl, country, status }) {
    const { rows } = await pool.query(
      'UPDATE brands SET name = $1, logo_url = $2, country = $3, status = $4 WHERE id = $5 RETURNING *',
      [name, logoUrl ?? null, country ?? 'India', status ?? 'ACTIVE', id]
    );
    return mapBrand(rows[0]);
  },

  async delete(id) {
    const result = await pool.query('DELETE FROM brands WHERE id = $1', [id]);
    return result.rowCount > 0;
  },
};
