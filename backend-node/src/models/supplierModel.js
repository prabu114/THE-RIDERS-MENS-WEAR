import { pool } from '../config/database.js';

function mapSupplier(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    contactPerson: row.contact_person,
    phone: row.phone,
    email: row.email,
    address: row.address,
    gstNumber: row.gst_number,
    outstandingBalance: Number(row.outstanding_balance ?? 0),
    status: row.status,
    createdAt: row.created_at,
  };
}

export const SupplierModel = {
  async findAll() {
    const { rows } = await pool.query('SELECT * FROM suppliers ORDER BY id DESC');
    return rows.map(mapSupplier);
  },

  async findById(id) {
    const { rows } = await pool.query('SELECT * FROM suppliers WHERE id = $1 LIMIT 1', [id]);
    return mapSupplier(rows[0]);
  },

  async create(data) {
    const { rows } = await pool.query(
      `INSERT INTO suppliers (name, contact_person, phone, email, address, gst_number, outstanding_balance, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        data.name,
        data.contactPerson || null,
        data.phone,
        data.email || null,
        data.address || null,
        data.gstNumber || null,
        data.outstandingBalance ?? 0,
        data.status || 'ACTIVE',
      ]
    );
    return mapSupplier(rows[0]);
  },

  async update(id, data) {
    const { rows } = await pool.query(
      `UPDATE suppliers SET
         name = $1, contact_person = $2, phone = $3, email = $4, address = $5,
         gst_number = $6, outstanding_balance = $7, status = $8
       WHERE id = $9
       RETURNING *`,
      [
        data.name,
        data.contactPerson || null,
        data.phone,
        data.email || null,
        data.address || null,
        data.gstNumber || null,
        data.outstandingBalance ?? 0,
        data.status || 'ACTIVE',
        id,
      ]
    );
    return mapSupplier(rows[0]);
  },

  async delete(id) {
    const result = await pool.query('DELETE FROM suppliers WHERE id = $1', [id]);
    return result.rowCount > 0;
  },
};
