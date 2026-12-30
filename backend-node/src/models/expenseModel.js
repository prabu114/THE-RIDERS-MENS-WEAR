import { pool } from '../config/database.js';

function mapExpense(row) {
  if (!row) return null;
  return {
    id: row.id,
    category: row.category,
    amount: Number(row.amount ?? 0),
    description: row.description,
    paymentMethod: row.payment_method,
    vendor: row.vendor,
    expenseDate: row.expense_date,
    createdAt: row.created_at,
  };
}

export const ExpenseModel = {
  async findAll() {
    const { rows } = await pool.query('SELECT * FROM expenses ORDER BY expense_date DESC, id DESC');
    return rows.map(mapExpense);
  },

  async findById(id) {
    const { rows } = await pool.query('SELECT * FROM expenses WHERE id = $1 LIMIT 1', [id]);
    return mapExpense(rows[0]);
  },

  async create(data) {
    const expenseDate = data.expenseDate || new Date().toISOString().slice(0, 10);
    const { rows } = await pool.query(
      `INSERT INTO expenses (category, amount, description, payment_method, vendor, expense_date)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        data.category,
        data.amount,
        data.description || null,
        data.paymentMethod || 'CASH',
        data.vendor || null,
        expenseDate,
      ]
    );
    return mapExpense(rows[0]);
  },

  async update(id, data) {
    const { rows } = await pool.query(
      `UPDATE expenses SET
         category = $1, amount = $2, description = $3, payment_method = $4, vendor = $5, expense_date = $6
       WHERE id = $7
       RETURNING *`,
      [
        data.category,
        data.amount,
        data.description || null,
        data.paymentMethod || 'CASH',
        data.vendor || null,
        data.expenseDate || new Date().toISOString().slice(0, 10),
        id,
      ]
    );
    return mapExpense(rows[0]);
  },

  async delete(id) {
    const result = await pool.query('DELETE FROM expenses WHERE id = $1', [id]);
    return result.rowCount > 0;
  },
};
