import { pool } from '../config/database.js';
import { SaleItemModel } from './saleItemModel.js';

function mapSale(row, items = []) {
  if (!row) return null;
  return {
    id: row.id,
    saleNumber: row.sale_number,
    customerId: row.customer_id,
    customer: row.customer_id
      ? { id: row.customer_id, name: row.customer_name, phone: row.customer_phone }
      : null,
    userId: row.user_id,
    user: row.user_id ? { id: row.user_id, username: row.user_username } : null,
    subtotal: Number(row.subtotal ?? 0),
    discountAmount: Number(row.discount_amount ?? 0),
    taxAmount: Number(row.tax_amount ?? 0),
    totalAmount: Number(row.total_amount ?? 0),
    paidAmount: Number(row.paid_amount ?? 0),
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    holdStatus: Boolean(row.hold_status),
    notes: row.notes,
    items,
    createdAt: row.created_at,
  };
}

const BASE_SELECT = `
  SELECT s.*,
         c.name AS customer_name, c.phone AS customer_phone,
         u.username AS user_username
  FROM sales s
  LEFT JOIN customers c ON s.customer_id = c.id
  LEFT JOIN users u ON s.user_id = u.id
`;

export const SaleModel = {
  async findAll() {
    const { rows } = await pool.query(`${BASE_SELECT} ORDER BY s.id DESC`);
    const itemsMap = await SaleItemModel.findAllGroupedBySaleId();
    return rows.map((row) => mapSale(row, itemsMap.get(row.id) || []));
  },

  async findHeld() {
    const { rows } = await pool.query(`${BASE_SELECT} WHERE s.hold_status = TRUE ORDER BY s.id DESC`);
    const itemsMap = await SaleItemModel.findAllGroupedBySaleId();
    return rows.map((row) => mapSale(row, itemsMap.get(row.id) || []));
  },

  async findById(id) {
    const { rows } = await pool.query(`${BASE_SELECT} WHERE s.id = $1 LIMIT 1`, [id]);
    if (!rows.length) return null;
    const items = await SaleItemModel.findBySaleId(id);
    return mapSale(rows[0], items);
  },

  async delete(id) {
    const result = await pool.query('DELETE FROM sales WHERE id = $1', [id]);
    return result.rowCount > 0;
  },
};
