import { pool } from '../config/database.js';

export function mapProduct(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    barcode: row.barcode,
    sku: row.sku,
    categoryId: row.category_id,
    category: row.category_id ? { id: row.category_id, name: row.category_name } : null,
    brandId: row.brand_id,
    brand: row.brand_id ? { id: row.brand_id, name: row.brand_name } : null,
    color: row.color,
    size: row.size,
    fabric: row.fabric,
    fitType: row.fit_type,
    sleeveType: row.sleeve_type,
    pattern: row.pattern,
    gstPercentage: Number(row.gst_percentage ?? 5),
    purchasePrice: Number(row.purchase_price ?? 0),
    sellingPrice: Number(row.selling_price ?? 0),
    mrp: Number(row.mrp ?? 0),
    discountPercentage: Number(row.discount_percentage ?? 0),
    stock: Number(row.stock ?? 0),
    minimumStock: Number(row.minimum_stock ?? 5),
    supplierId: row.supplier_id,
    supplier: row.supplier_id ? { id: row.supplier_id, name: row.supplier_name } : null,
    description: row.description,
    imageUrl: row.image_url,
    status: row.status || 'ACTIVE',
    createdAt: row.created_at,
  };
}

const BASE_SELECT = `
  SELECT p.*,
         c.name AS category_name,
         b.name AS brand_name,
         s.name AS supplier_name
  FROM products p
  LEFT JOIN categories c ON p.category_id = c.id
  LEFT JOIN brands b ON p.brand_id = b.id
  LEFT JOIN suppliers s ON p.supplier_id = s.id
`;

export const ProductModel = {
  async findAll() {
    const { rows } = await pool.query(`${BASE_SELECT} ORDER BY p.id DESC`);
    return rows.map(mapProduct);
  },

  async search(query) {
    const like = `%${query}%`;
    const { rows } = await pool.query(
      `${BASE_SELECT}
       WHERE p.name ILIKE $1 OR p.barcode ILIKE $1 OR p.sku ILIKE $1 OR c.name ILIKE $1 OR b.name ILIKE $1
       ORDER BY p.id DESC`,
      [like]
    );
    return rows.map(mapProduct);
  },

  async findById(id) {
    const { rows } = await pool.query(`${BASE_SELECT} WHERE p.id = $1 LIMIT 1`, [id]);
    return mapProduct(rows[0]);
  },

  async findByBarcode(barcode) {
    const { rows } = await pool.query(`${BASE_SELECT} WHERE p.barcode = $1 LIMIT 1`, [barcode]);
    return mapProduct(rows[0]);
  },

  async findBySku(sku) {
    const { rows } = await pool.query(`${BASE_SELECT} WHERE p.sku = $1 LIMIT 1`, [sku]);
    return mapProduct(rows[0]);
  },

  async findLowStock() {
    const { rows } = await pool.query(
      `${BASE_SELECT} WHERE p.stock <= p.minimum_stock ORDER BY p.stock ASC`
    );
    return rows.map(mapProduct);
  },

  async create(data) {
    const categoryId = data.categoryId ?? data.category?.id ?? null;
    const brandId = data.brandId ?? data.brand?.id ?? null;
    const supplierId = data.supplierId ?? data.supplier?.id ?? null;

    const { rows } = await pool.query(
      `INSERT INTO products
       (name, barcode, sku, category_id, brand_id, color, size, fabric, fit_type, sleeve_type, pattern,
        gst_percentage, purchase_price, selling_price, mrp, discount_percentage, stock, minimum_stock,
        supplier_id, description, image_url, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22)
       RETURNING id`,
      [
        data.name,
        data.barcode || null,
        data.sku || null,
        categoryId,
        brandId,
        data.color || null,
        data.size || null,
        data.fabric || null,
        data.fitType || null,
        data.sleeveType || null,
        data.pattern || null,
        data.gstPercentage ?? 5.0,
        data.purchasePrice ?? 0,
        data.sellingPrice ?? 0,
        data.mrp ?? data.sellingPrice ?? 0,
        data.discountPercentage ?? 0,
        data.stock ?? 0,
        data.minimumStock ?? 5,
        supplierId,
        data.description || null,
        data.imageUrl || null,
        data.status || 'ACTIVE',
      ]
    );
    return this.findById(rows[0].id);
  },

  async update(id, data) {
    const categoryId = data.categoryId ?? data.category?.id ?? null;
    const brandId = data.brandId ?? data.brand?.id ?? null;
    const supplierId = data.supplierId ?? data.supplier?.id ?? null;

    await pool.query(
      `UPDATE products SET
         name = $1, barcode = $2, sku = $3, category_id = $4, brand_id = $5, color = $6, size = $7,
         fabric = $8, fit_type = $9, sleeve_type = $10, pattern = $11, gst_percentage = $12,
         purchase_price = $13, selling_price = $14, mrp = $15, discount_percentage = $16,
         stock = $17, minimum_stock = $18, supplier_id = $19, description = $20, image_url = $21, status = $22
       WHERE id = $23`,
      [
        data.name,
        data.barcode || null,
        data.sku || null,
        categoryId,
        brandId,
        data.color || null,
        data.size || null,
        data.fabric || null,
        data.fitType || null,
        data.sleeveType || null,
        data.pattern || null,
        data.gstPercentage ?? 5.0,
        data.purchasePrice ?? 0,
        data.sellingPrice ?? 0,
        data.mrp ?? data.sellingPrice ?? 0,
        data.discountPercentage ?? 0,
        data.stock ?? 0,
        data.minimumStock ?? 5,
        supplierId,
        data.description || null,
        data.imageUrl || null,
        data.status || 'ACTIVE',
        id,
      ]
    );
    return this.findById(id);
  },

  async delete(id) {
    const result = await pool.query('DELETE FROM products WHERE id = $1', [id]);
    return result.rowCount > 0;
  },
};
