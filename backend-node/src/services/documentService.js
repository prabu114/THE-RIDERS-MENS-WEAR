import PDFDocument from 'pdfkit';
import ExcelJS from 'exceljs';

function pdfToBuffer(buildFn) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40, size: 'A4' });
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    buildFn(doc);
    doc.end();
  });
}

export const DocumentService = {
  async generateInvoicePdf(sale) {
    return pdfToBuffer((doc) => {
      doc.fontSize(20).text("THE RIDERS MEN'S WEAR", { align: 'center' });
      doc.fontSize(10).text('Premium Men\'s Wear POS & Inventory', { align: 'center' });
      doc.moveDown();

      doc.fontSize(12).text(`Invoice: ${sale.saleNumber}`);
      doc.fontSize(10).text(`Date: ${new Date(sale.createdAt).toLocaleString()}`);
      doc.text(`Customer: ${sale.customer?.name || 'Walk-in Customer'}`);
      if (sale.customer?.phone) doc.text(`Phone: ${sale.customer.phone}`);
      doc.text(`Payment Method: ${sale.paymentMethod || 'CASH'}`);
      doc.moveDown();

      doc.fontSize(10).text('Item | Qty | Price | Subtotal', { underline: true });
      doc.moveDown(0.5);

      for (const item of sale.items || []) {
        const name = item.product?.name || `Product #${item.productId}`;
        doc.text(
          `${name} | ${item.quantity} | ₹${Number(item.unitPrice).toFixed(2)} | ₹${Number(item.subtotal).toFixed(2)}`
        );
      }

      doc.moveDown();
      doc.text(`Subtotal: ₹${Number(sale.subtotal).toFixed(2)}`, { align: 'right' });
      doc.text(`Discount: ₹${Number(sale.discountAmount).toFixed(2)}`, { align: 'right' });
      doc.text(`Tax: ₹${Number(sale.taxAmount).toFixed(2)}`, { align: 'right' });
      doc.fontSize(12).text(`Total: ₹${Number(sale.totalAmount).toFixed(2)}`, { align: 'right' });
    });
  },

  async generateReportPdf(type, dateRange, rows) {
    return pdfToBuffer((doc) => {
      doc.fontSize(18).text(`THE RIDERS MEN'S WEAR - ${String(type).toUpperCase()} REPORT`, {
        align: 'center',
      });
      doc.fontSize(10).text(`Range: ${dateRange} | Generated: ${new Date().toLocaleString()}`, {
        align: 'center',
      });
      doc.moveDown();

      if (!rows.length) {
        doc.fontSize(11).text('No records found for the selected criteria.');
        return;
      }

      const headers = Object.keys(rows[0]);
      doc.fontSize(9).text(headers.join(' | '), { underline: true });
      doc.moveDown(0.4);

      for (const row of rows) {
        doc.text(headers.map((h) => String(row[h] ?? '')).join(' | '));
      }
    });
  },

  async generateReportExcel(type, rows) {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet(`${String(type).toUpperCase()} Report`);

    if (rows.length > 0) {
      const headers = Object.keys(rows[0]);
      sheet.columns = headers.map((h) => ({ header: h, key: h, width: 18 }));
      sheet.addRows(rows);
    }

    return workbook.xlsx.writeBuffer();
  },

  async exportProductsExcel(products) {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Products');

    sheet.columns = [
      { header: 'ID', key: 'id', width: 10 },
      { header: 'Name', key: 'name', width: 28 },
      { header: 'Barcode', key: 'barcode', width: 18 },
      { header: 'SKU', key: 'sku', width: 16 },
      { header: 'Category', key: 'category', width: 16 },
      { header: 'Brand', key: 'brand', width: 16 },
      { header: 'Color', key: 'color', width: 12 },
      { header: 'Size', key: 'size', width: 10 },
      { header: 'Fabric', key: 'fabric', width: 14 },
      { header: 'Fit Type', key: 'fitType', width: 14 },
      { header: 'Sleeve Type', key: 'sleeveType', width: 14 },
      { header: 'Pattern', key: 'pattern', width: 14 },
      { header: 'GST %', key: 'gstPercentage', width: 10 },
      { header: 'Purchase Price', key: 'purchasePrice', width: 14 },
      { header: 'Selling Price', key: 'sellingPrice', width: 14 },
      { header: 'MRP', key: 'mrp', width: 12 },
      { header: 'Discount %', key: 'discountPercentage', width: 12 },
      { header: 'Stock', key: 'stock', width: 10 },
      { header: 'Min Stock', key: 'minimumStock', width: 10 },
    ];

    for (const p of products) {
      sheet.addRow({
        id: p.id,
        name: p.name,
        barcode: p.barcode,
        sku: p.sku,
        category: p.category?.name || '',
        brand: p.brand?.name || '',
        color: p.color,
        size: p.size,
        fabric: p.fabric,
        fitType: p.fitType,
        sleeveType: p.sleeveType,
        pattern: p.pattern,
        gstPercentage: p.gstPercentage,
        purchasePrice: p.purchasePrice,
        sellingPrice: p.sellingPrice,
        mrp: p.mrp,
        discountPercentage: p.discountPercentage,
        stock: p.stock,
        minimumStock: p.minimumStock,
      });
    }

    return workbook.xlsx.writeBuffer();
  },

  async importProductsExcel(buffer) {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer);
    const sheet = workbook.worksheets[0];
    if (!sheet) return [];

    const products = [];
    sheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return; // skip header
      const name = row.getCell(2).value;
      if (!name) return;

      products.push({
        name: String(name).trim(),
        barcode: row.getCell(3).value ? String(row.getCell(3).value).trim() : null,
        sku: row.getCell(4).value ? String(row.getCell(4).value).trim() : null,
        color: row.getCell(7).value ? String(row.getCell(7).value).trim() : null,
        size: row.getCell(8).value ? String(row.getCell(8).value).trim() : null,
        fabric: row.getCell(9).value ? String(row.getCell(9).value).trim() : null,
        fitType: row.getCell(10).value ? String(row.getCell(10).value).trim() : null,
        sleeveType: row.getCell(11).value ? String(row.getCell(11).value).trim() : null,
        pattern: row.getCell(12).value ? String(row.getCell(12).value).trim() : null,
        gstPercentage: Number(row.getCell(13).value ?? 5),
        purchasePrice: Number(row.getCell(14).value ?? 0),
        sellingPrice: Number(row.getCell(15).value ?? 0),
        mrp: Number(row.getCell(16).value ?? row.getCell(15).value ?? 0),
        discountPercentage: Number(row.getCell(17).value ?? 0),
        stock: Number(row.getCell(18).value ?? 0),
        minimumStock: Number(row.getCell(19).value ?? 5),
      });
    });

    return products;
  },
};
