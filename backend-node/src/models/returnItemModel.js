import { pool } from '../config/database.js';

function mapReturnItem(row) {
  return {
    id: row.id,
    returnId: row.return_id,
    productId: row.product_id,
    productName: row.product_name,
    quantity: Number(row.quantity),
    refundAmount: Number(row.refund_amount ?? 0),
  };
}

export const ReturnItemModel = {
  async findByReturnId(returnId) {
    const { rows } = await pool.query(
      `SELECT ri.*, p.name AS product_name
       FROM return_items ri
       LEFT JOIN products p ON ri.product_id = p.id
       WHERE ri.return_id = $1`,
      [returnId]
    );
    return rows.map(mapReturnItem);
  },

  async findAllGroupedByReturnId() {
    const { rows } = await pool.query(
      `SELECT ri.*, p.name AS product_name
       FROM return_items ri
       LEFT JOIN products p ON ri.product_id = p.id`
    );
    const map = new Map();
    for (const row of rows) {
      const item = mapReturnItem(row);
      if (!map.has(row.return_id)) {
        map.set(row.return_id, []);
      }
      map.get(row.return_id).push(item);
    }
    return map;
  },
};
