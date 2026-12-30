import { pool } from '../config/database.js';

function mapSaleItem(row) {
  return {
    id: row.id,
    saleId: row.sale_id,
    productId: row.product_id,
    product: row.product_id
      ? {
          id: row.product_id,
          name: row.product_name,
          sku: row.product_sku,
          purchasePrice: Number(row.product_purchase_price ?? 0),
          gstPercentage: Number(row.product_gst_percentage ?? 5),
        }
      : null,
    quantity: Number(row.quantity),
    unitPrice: Number(row.unit_price),
    discount: Number(row.discount ?? 0),
    taxAmount: Number(row.tax_amount ?? 0),
    subtotal: Number(row.subtotal),
  };
}

export const SaleItemModel = {
  async findBySaleId(saleId) {
    const { rows } = await pool.query(
      `SELECT si.*, p.name AS product_name, p.sku AS product_sku,
              p.purchase_price AS product_purchase_price, p.gst_percentage AS product_gst_percentage
       FROM sale_items si
       LEFT JOIN products p ON si.product_id = p.id
       WHERE si.sale_id = $1`,
      [saleId]
    );
    return rows.map(mapSaleItem);
  },

  async findAllGroupedBySaleId() {
    const { rows } = await pool.query(
      `SELECT si.*, p.name AS product_name, p.sku AS product_sku,
              p.purchase_price AS product_purchase_price, p.gst_percentage AS product_gst_percentage
       FROM sale_items si
       LEFT JOIN products p ON si.product_id = p.id`
    );
    const map = new Map();
    for (const row of rows) {
      const item = mapSaleItem(row);
      if (!map.has(row.sale_id)) {
        map.set(row.sale_id, []);
      }
      map.get(row.sale_id).push(item);
    }
    return map;
  },
};
