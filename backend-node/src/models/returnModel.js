import { pool } from '../config/database.js';
import { ReturnItemModel } from './returnItemModel.js';

function mapReturn(row, items = []) {
  if (!row) return null;
  return {
    id: row.id,
    saleId: row.sale_id,
    saleNumber: row.sale_number,
    customerId: row.customer_id,
    customerName: row.customer_name,
    returnDate: row.return_date,
    reason: row.reason,
    refundAmount: Number(row.refund_amount ?? 0),
    status: row.status,
    items,
    createdAt: row.created_at,
  };
}

export const ReturnModel = {
  async findAll() {
    const { rows } = await pool.query(
      `SELECT r.*, s.sale_number, c.name AS customer_name
       FROM returns r
       LEFT JOIN sales s ON r.sale_id = s.id
       LEFT JOIN customers c ON r.customer_id = c.id
       ORDER BY r.id DESC`
    );
    const itemsMap = await ReturnItemModel.findAllGroupedByReturnId();
    return rows.map((row) => mapReturn(row, itemsMap.get(row.id) || []));
  },

  async findById(id) {
    const { rows } = await pool.query(
      `SELECT r.*, s.sale_number, c.name AS customer_name
       FROM returns r
       LEFT JOIN sales s ON r.sale_id = s.id
       LEFT JOIN customers c ON r.customer_id = c.id
       WHERE r.id = $1 LIMIT 1`,
      [id]
    );
    if (!rows.length) return null;
    const items = await ReturnItemModel.findByReturnId(id);
    return mapReturn(rows[0], items);
  },
};
