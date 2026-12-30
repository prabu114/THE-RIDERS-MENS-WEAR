import { pool } from '../config/database.js';

function mapCustomer(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    address: row.address,
    gstNumber: row.gst_number,
    birthday: row.birthday,
    anniversary: row.anniversary,
    loyaltyPoints: row.loyalty_points ?? 0,
    membershipStatus: row.membership_status || 'SILVER',
    walletBalance: Number(row.wallet_balance ?? 0),
    outstandingBalance: Number(row.outstanding_balance ?? 0),
    notes: row.notes,
    createdAt: row.created_at,
  };
}

export const CustomerModel = {
  async findAll() {
    const { rows } = await pool.query('SELECT * FROM customers ORDER BY id DESC');
    return rows.map(mapCustomer);
  },

  async findById(id) {
    const { rows } = await pool.query('SELECT * FROM customers WHERE id = $1 LIMIT 1', [id]);
    return mapCustomer(rows[0]);
  },

  async findByPhone(phone) {
    const { rows } = await pool.query('SELECT * FROM customers WHERE phone = $1 LIMIT 1', [phone]);
    return mapCustomer(rows[0]);
  },

  async create(data) {
    const { rows } = await pool.query(
      `INSERT INTO customers
       (name, phone, email, address, gst_number, birthday, anniversary, loyalty_points, membership_status, wallet_balance, outstanding_balance, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [
        data.name,
        data.phone,
        data.email || null,
        data.address || null,
        data.gstNumber || null,
        data.birthday || null,
        data.anniversary || null,
        data.loyaltyPoints ?? 0,
        data.membershipStatus || 'SILVER',
        data.walletBalance ?? 0,
        data.outstandingBalance ?? 0,
        data.notes || null,
      ]
    );
    return mapCustomer(rows[0]);
  },

  async update(id, data) {
    const { rows } = await pool.query(
      `UPDATE customers SET
         name = $1, phone = $2, email = $3, address = $4, gst_number = $5,
         birthday = $6, anniversary = $7, loyalty_points = $8, membership_status = $9,
         wallet_balance = $10, outstanding_balance = $11, notes = $12
       WHERE id = $13
       RETURNING *`,
      [
        data.name,
        data.phone,
        data.email || null,
        data.address || null,
        data.gstNumber || null,
        data.birthday || null,
        data.anniversary || null,
        data.loyaltyPoints ?? 0,
        data.membershipStatus || 'SILVER',
        data.walletBalance ?? 0,
        data.outstandingBalance ?? 0,
        data.notes || null,
        id,
      ]
    );
    return mapCustomer(rows[0]);
  },

  async delete(id) {
    const result = await pool.query('DELETE FROM customers WHERE id = $1', [id]);
    return result.rowCount > 0;
  },
};
