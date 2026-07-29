
// Menswear Product Catalog Generator
// Run: node generate_catalog.js

const XLSX = require('xlsx');

// ─────────────────────────────────────────
// Product Data
// ─────────────────────────────────────────
const products = [
  // SHIRTS
  { id: 'SH001', category: 'Shirt', name: 'Classic Oxford Shirt',      size: 'S',   color: 'White',  sku: 'SH-OXF-S-WHT',  mrp: 799,  selling_price: 699, stock: 50, tax_pct: 5, barcode: '8901001001001', combo: '' },
  { id: 'SH002', category: 'Shirt', name: 'Classic Oxford Shirt',      size: 'M',   color: 'White',  sku: 'SH-OXF-M-WHT',  mrp: 799,  selling_price: 699, stock: 60, tax_pct: 5, barcode: '8901001001002', combo: '' },
  { id: 'SH003', category: 'Shirt', name: 'Classic Oxford Shirt',      size: 'L',   color: 'White',  sku: 'SH-OXF-L-WHT',  mrp: 799,  selling_price: 699, stock: 55, tax_pct: 5, barcode: '8901001001003', combo: '' },
  { id: 'SH004', category: 'Shirt', name: 'Classic Oxford Shirt',      size: 'XL',  color: 'White',  sku: 'SH-OXF-XL-WHT', mrp: 799,  selling_price: 699, stock: 45, tax_pct: 5, barcode: '8901001001004', combo: '' },
  { id: 'SH005', category: 'Shirt', name: 'Slim Fit Check Shirt',      size: 'M',   color: 'Blue',   sku: 'SH-CHK-M-BLU',  mrp: 899,  selling_price: 799, stock: 40, tax_pct: 5, barcode: '8901001001005', combo: '' },
  { id: 'SH006', category: 'Shirt', name: 'Slim Fit Check Shirt',      size: 'L',   color: 'Blue',   sku: 'SH-CHK-L-BLU',  mrp: 899,  selling_price: 799, stock: 40, tax_pct: 5, barcode: '8901001001006', combo: '' },
  { id: 'SH007', category: 'Shirt', name: 'Casual Linen Shirt',        size: 'M',   color: 'Beige',  sku: 'SH-LIN-M-BEI',  mrp: 999,  selling_price: 899, stock: 30, tax_pct: 5, barcode: '8901001001007', combo: '' },
  { id: 'SH008', category: 'Shirt', name: 'Casual Linen Shirt',        size: 'L',   color: 'Beige',  sku: 'SH-LIN-L-BEI',  mrp: 999,  selling_price: 899, stock: 35, tax_pct: 5, barcode: '8901001001008', combo: '' },
  { id: 'SH009', category: 'Shirt', name: 'Casual Linen Shirt',        size: 'XL',  color: 'Beige',  sku: 'SH-LIN-XL-BEI', mrp: 999,  selling_price: 899, stock: 25, tax_pct: 5, barcode: '8901001001009', combo: '' },
  { id: 'SH010', category: 'Shirt', name: 'Formal White Shirt',        size: 'L',   color: 'White',  sku: 'SH-FRM-L-WHT',  mrp: 850,  selling_price: 750, stock: 60, tax_pct: 5, barcode: '8901001001010', combo: '' },

  // SHORTS
  { id: 'ST001', category: 'Shorts', name: 'Cotton Casual Shorts',     size: 'S',   color: 'Navy',   sku: 'ST-COT-S-NVY',  mrp: 350,  selling_price: 299, stock: 80, tax_pct: 5, barcode: '8901001002001', combo: '' },
  { id: 'ST002', category: 'Shorts', name: 'Cotton Casual Shorts',     size: 'M',   color: 'Navy',   sku: 'ST-COT-M-NVY',  mrp: 350,  selling_price: 299, stock: 90, tax_pct: 5, barcode: '8901001002002', combo: '' },
  { id: 'ST003', category: 'Shorts', name: 'Cotton Casual Shorts',     size: 'L',   color: 'Navy',   sku: 'ST-COT-L-NVY',  mrp: 350,  selling_price: 299, stock: 85, tax_pct: 5, barcode: '8901001002003', combo: '' },
  { id: 'ST004', category: 'Shorts', name: 'Sports Running Shorts',    size: 'M',   color: 'Black',  sku: 'ST-SPR-M-BLK',  mrp: 250,  selling_price: 199, stock: 70, tax_pct: 5, barcode: '8901001002004', combo: '' },
  { id: 'ST005', category: 'Shorts', name: 'Sports Running Shorts',    size: 'L',   color: 'Black',  sku: 'ST-SPR-L-BLK',  mrp: 250,  selling_price: 199, stock: 65, tax_pct: 5, barcode: '8901001002005', combo: '' },
  { id: 'ST006', category: 'Shorts', name: 'Denim Cargo Shorts',       size: 'M',   color: 'Grey',   sku: 'ST-DEN-M-GRY',  mrp: 499,  selling_price: 420, stock: 45, tax_pct: 5, barcode: '8901001002006', combo: '' },
  { id: 'ST007', category: 'Shorts', name: 'Denim Cargo Shorts',       size: 'L',   color: 'Grey',   sku: 'ST-DEN-L-GRY',  mrp: 499,  selling_price: 420, stock: 50, tax_pct: 5, barcode: '8901001002007', combo: '' },
  { id: 'ST008', category: 'Shorts', name: 'Beach Printed Shorts',     size: 'M',   color: 'Multi',  sku: 'ST-BCH-M-MLT',  mrp: 299,  selling_price: 249, stock: 60, tax_pct: 5, barcode: '8901001002008', combo: '' },
  { id: 'ST009', category: 'Shorts', name: 'Beach Printed Shorts',     size: 'L',   color: 'Multi',  sku: 'ST-BCH-L-MLT',  mrp: 299,  selling_price: 249, stock: 55, tax_pct: 5, barcode: '8901001002009', combo: '' },
  { id: 'ST010', category: 'Shorts', name: 'Basic Cotton Shorts',      size: 'M',   color: 'White',  sku: 'ST-BAS-M-WHT',  mrp: 199,  selling_price: 150, stock: 100,tax_pct: 5, barcode: '8901001002010', combo: '' },

  // COMBO – 3 SHORTS
  { id: 'CMB001', category: 'Combo', name: 'Any 3 Shorts Combo Pack',  size: 'Mix', color: 'Assorted',sku:'CMB-3SH-MIX',   mrp: 700,  selling_price: 500, stock: 999,tax_pct: 5, barcode: '8901001009001', combo: '3 Shorts @ ₹500' },

  // TRACK PANTS
  { id: 'TR001', category: 'Track', name: 'Dry-Fit Track Pant',        size: 'S',   color: 'Black',  sku: 'TR-DRY-S-BLK',  mrp: 699,  selling_price: 599, stock: 60, tax_pct: 5, barcode: '8901001003001', combo: '' },
  { id: 'TR002', category: 'Track', name: 'Dry-Fit Track Pant',        size: 'M',   color: 'Black',  sku: 'TR-DRY-M-BLK',  mrp: 699,  selling_price: 599, stock: 70, tax_pct: 5, barcode: '8901001003002', combo: '' },
  { id: 'TR003', category: 'Track', name: 'Dry-Fit Track Pant',        size: 'L',   color: 'Black',  sku: 'TR-DRY-L-BLK',  mrp: 699,  selling_price: 599, stock: 65, tax_pct: 5, barcode: '8901001003003', combo: '' },
  { id: 'TR004', category: 'Track', name: 'Fleece Jogger Track Pant',  size: 'M',   color: 'Grey',   sku: 'TR-FLC-M-GRY',  mrp: 899,  selling_price: 799, stock: 40, tax_pct: 5, barcode: '8901001003004', combo: '' },
  { id: 'TR005', category: 'Track', name: 'Fleece Jogger Track Pant',  size: 'L',   color: 'Grey',   sku: 'TR-FLC-L-GRY',  mrp: 899,  selling_price: 799, stock: 45, tax_pct: 5, barcode: '8901001003005', combo: '' },
  { id: 'TR006', category: 'Track', name: 'Slim Fit Track Pant',       size: 'M',   color: 'Navy',   sku: 'TR-SLM-M-NVY',  mrp: 750,  selling_price: 649, stock: 50, tax_pct: 5, barcode: '8901001003006', combo: '' },

  // INNERS (Vests & Briefs)
  { id: 'IN001', category: 'Inners', name: 'Cotton Vest Inner',        size: 'S',   color: 'White',  sku: 'IN-VST-S-WHT',  mrp: 199,  selling_price: 150, stock:120, tax_pct: 5, barcode: '8901001004001', combo: '' },
  { id: 'IN002', category: 'Inners', name: 'Cotton Vest Inner',        size: 'M',   color: 'White',  sku: 'IN-VST-M-WHT',  mrp: 199,  selling_price: 150, stock:130, tax_pct: 5, barcode: '8901001004002', combo: '' },
  { id: 'IN003', category: 'Inners', name: 'Cotton Vest Inner',        size: 'L',   color: 'White',  sku: 'IN-VST-L-WHT',  mrp: 199,  selling_price: 150, stock:110, tax_pct: 5, barcode: '8901001004003', combo: '' },
  { id: 'IN004', category: 'Inners', name: 'Gym Compression Vest',     size: 'M',   color: 'Black',  sku: 'IN-GYM-M-BLK',  mrp: 350,  selling_price: 299, stock: 70, tax_pct: 5, barcode: '8901001004004', combo: '' },
  { id: 'IN005', category: 'Inners', name: 'Gym Compression Vest',     size: 'L',   color: 'Black',  sku: 'IN-GYM-L-BLK',  mrp: 350,  selling_price: 299, stock: 65, tax_pct: 5, barcode: '8901001004005', combo: '' },
  { id: 'IN006', category: 'Inners', name: 'Rib Knit Briefs',          size: 'S',   color: 'White',  sku: 'IN-BRF-S-WHT',  mrp: 199,  selling_price: 170, stock: 90, tax_pct: 5, barcode: '8901001004006', combo: '' },
  { id: 'IN007', category: 'Inners', name: 'Rib Knit Briefs',          size: 'M',   color: 'White',  sku: 'IN-BRF-M-WHT',  mrp: 199,  selling_price: 170, stock: 95, tax_pct: 5, barcode: '8901001004007', combo: '' },

  // PANTS
  { id: 'PT001', category: 'Pants', name: 'Formal Slim Trousers',      size: 'S',   color: 'Black',  sku: 'PT-FRM-S-BLK',  mrp: 999,  selling_price: 899, stock: 30, tax_pct: 5, barcode: '8901001005001', combo: '' },
  { id: 'PT002', category: 'Pants', name: 'Formal Slim Trousers',      size: 'M',   color: 'Black',  sku: 'PT-FRM-M-BLK',  mrp: 999,  selling_price: 899, stock: 35, tax_pct: 5, barcode: '8901001005002', combo: '' },
  { id: 'PT003', category: 'Pants', name: 'Formal Slim Trousers',      size: 'L',   color: 'Black',  sku: 'PT-FRM-L-BLK',  mrp: 999,  selling_price: 899, stock: 40, tax_pct: 5, barcode: '8901001005003', combo: '' },
  { id: 'PT004', category: 'Pants', name: 'Chino Cotton Pants',        size: 'M',   color: 'Khaki',  sku: 'PT-CHN-M-KHK',  mrp: 899,  selling_price: 799, stock: 40, tax_pct: 5, barcode: '8901001005004', combo: '' },
  { id: 'PT005', category: 'Pants', name: 'Chino Cotton Pants',        size: 'L',   color: 'Khaki',  sku: 'PT-CHN-L-KHK',  mrp: 899,  selling_price: 799, stock: 45, tax_pct: 5, barcode: '8901001005005', combo: '' },
  { id: 'PT006', category: 'Pants', name: 'Cargo Utility Pant',        size: 'M',   color: 'Olive',  sku: 'PT-CRG-M-OLV',  mrp: 999,  selling_price: 899, stock: 30, tax_pct: 5, barcode: '8901001005006', combo: '' },
  { id: 'PT007', category: 'Pants', name: 'Cargo Utility Pant',        size: 'L',   color: 'Olive',  sku: 'PT-CRG-L-OLV',  mrp: 999,  selling_price: 899, stock: 35, tax_pct: 5, barcode: '8901001005007', combo: '' },

  // JEANS
  { id: 'JN001', category: 'Jeans', name: 'Slim Fit Stretch Jeans',    size: '28',  color: 'Blue',   sku: 'JN-SLM-28-BLU', mrp: 999,  selling_price: 899, stock: 30, tax_pct: 5, barcode: '8901001006001', combo: '' },
  { id: 'JN002', category: 'Jeans', name: 'Slim Fit Stretch Jeans',    size: '30',  color: 'Blue',   sku: 'JN-SLM-30-BLU', mrp: 999,  selling_price: 899, stock: 35, tax_pct: 5, barcode: '8901001006002', combo: '' },
  { id: 'JN003', category: 'Jeans', name: 'Slim Fit Stretch Jeans',    size: '32',  color: 'Blue',   sku: 'JN-SLM-32-BLU', mrp: 999,  selling_price: 899, stock: 40, tax_pct: 5, barcode: '8901001006003', combo: '' },
  { id: 'JN004', category: 'Jeans', name: 'Regular Fit Dark Jeans',    size: '30',  color: 'Dark Blue',sku:'JN-REG-30-DBL', mrp: 950,  selling_price: 849, stock: 35, tax_pct: 5, barcode: '8901001006004', combo: '' },
  { id: 'JN005', category: 'Jeans', name: 'Regular Fit Dark Jeans',    size: '32',  color: 'Dark Blue',sku:'JN-REG-32-DBL', mrp: 950,  selling_price: 849, stock: 40, tax_pct: 5, barcode: '8901001006005', combo: '' },
  { id: 'JN006', category: 'Jeans', name: 'Skinny Jeans',              size: '30',  color: 'Black',  sku: 'JN-SKN-30-BLK', mrp: 999,  selling_price: 899, stock: 30, tax_pct: 5, barcode: '8901001006006', combo: '' },
  { id: 'JN007', category: 'Jeans', name: 'Skinny Jeans',              size: '32',  color: 'Black',  sku: 'JN-SKN-32-BLK', mrp: 999,  selling_price: 899, stock: 35, tax_pct: 5, barcode: '8901001006007', combo: '' },

  // POLO FIT
  { id: 'PL001', category: 'Polo Fit', name: 'Classic Polo T-Shirt',   size: 'S',   color: 'White',  sku: 'PL-CLS-S-WHT',  mrp: 599,  selling_price: 499, stock: 60, tax_pct: 5, barcode: '8901001007001', combo: '' },
  { id: 'PL002', category: 'Polo Fit', name: 'Classic Polo T-Shirt',   size: 'M',   color: 'White',  sku: 'PL-CLS-M-WHT',  mrp: 599,  selling_price: 499, stock: 70, tax_pct: 5, barcode: '8901001007002', combo: '' },
  { id: 'PL003', category: 'Polo Fit', name: 'Classic Polo T-Shirt',   size: 'L',   color: 'White',  sku: 'PL-CLS-L-WHT',  mrp: 599,  selling_price: 499, stock: 65, tax_pct: 5, barcode: '8901001007003', combo: '' },
  { id: 'PL004', category: 'Polo Fit', name: 'Classic Polo T-Shirt',   size: 'XL',  color: 'White',  sku: 'PL-CLS-XL-WHT', mrp: 599,  selling_price: 499, stock: 55, tax_pct: 5, barcode: '8901001007004', combo: '' },
  { id: 'PL005', category: 'Polo Fit', name: 'Striped Polo T-Shirt',   size: 'M',   color: 'Navy',   sku: 'PL-STR-M-NVY',  mrp: 649,  selling_price: 549, stock: 50, tax_pct: 5, barcode: '8901001007005', combo: '' },
  { id: 'PL006', category: 'Polo Fit', name: 'Striped Polo T-Shirt',   size: 'L',   color: 'Navy',   sku: 'PL-STR-L-NVY',  mrp: 649,  selling_price: 549, stock: 55, tax_pct: 5, barcode: '8901001007006', combo: '' },
  { id: 'PL007', category: 'Polo Fit', name: 'Pique Cotton Polo',      size: 'M',   color: 'Red',    sku: 'PL-PIQ-M-RED',  mrp: 699,  selling_price: 599, stock: 45, tax_pct: 5, barcode: '8901001007007', combo: '' },
  { id: 'PL008', category: 'Polo Fit', name: 'Pique Cotton Polo',      size: 'L',   color: 'Red',    sku: 'PL-PIQ-L-RED',  mrp: 699,  selling_price: 599, stock: 50, tax_pct: 5, barcode: '8901001007008', combo: '' },

  // SHOES
  { id: 'ZH001', category: 'Shoe', name: 'Running Sports Shoe',        size: '6',   color: 'White',  sku: 'ZH-RUN-6-WHT',  mrp: 999,  selling_price: 899, stock: 20, tax_pct: 18,barcode: '8901001008001', combo: '' },
  { id: 'ZH002', category: 'Shoe', name: 'Running Sports Shoe',        size: '7',   color: 'White',  sku: 'ZH-RUN-7-WHT',  mrp: 999,  selling_price: 899, stock: 25, tax_pct: 18,barcode: '8901001008002', combo: '' },
  { id: 'ZH003', category: 'Shoe', name: 'Running Sports Shoe',        size: '8',   color: 'White',  sku: 'ZH-RUN-8-WHT',  mrp: 999,  selling_price: 899, stock: 30, tax_pct: 18,barcode: '8901001008003', combo: '' },
  { id: 'ZH004', category: 'Shoe', name: 'Running Sports Shoe',        size: '9',   color: 'White',  sku: 'ZH-RUN-9-WHT',  mrp: 999,  selling_price: 899, stock: 25, tax_pct: 18,barcode: '8901001008004', combo: '' },
  { id: 'ZH005', category: 'Shoe', name: 'Casual Canvas Shoe',         size: '7',   color: 'Black',  sku: 'ZH-CNV-7-BLK',  mrp: 850,  selling_price: 749, stock: 20, tax_pct: 18,barcode: '8901001008005', combo: '' },
  { id: 'ZH006', category: 'Shoe', name: 'Casual Canvas Shoe',         size: '8',   color: 'Black',  sku: 'ZH-CNV-8-BLK',  mrp: 850,  selling_price: 749, stock: 25, tax_pct: 18,barcode: '8901001008006', combo: '' },
  { id: 'ZH007', category: 'Shoe', name: 'Casual Canvas Shoe',         size: '9',   color: 'Black',  sku: 'ZH-CNV-9-BLK',  mrp: 850,  selling_price: 749, stock: 20, tax_pct: 18,barcode: '8901001008007', combo: '' },
  { id: 'ZH008', category: 'Shoe', name: 'Formal Leather Shoe',        size: '7',   color: 'Brown',  sku: 'ZH-FRM-7-BRN',  mrp: 999,  selling_price: 899, stock: 15, tax_pct: 18,barcode: '8901001008008', combo: '' },
  { id: 'ZH009', category: 'Shoe', name: 'Formal Leather Shoe',        size: '8',   color: 'Brown',  sku: 'ZH-FRM-8-BRN',  mrp: 999,  selling_price: 899, stock: 18, tax_pct: 18,barcode: '8901001008009', combo: '' },
  { id: 'ZH010', category: 'Shoe', name: 'Formal Leather Shoe',        size: '9',   color: 'Brown',  sku: 'ZH-FRM-9-BRN',  mrp: 999,  selling_price: 899, stock: 15, tax_pct: 18,barcode: '8901001008010', combo: '' },
];

// ─────────────────────────────────────────
// Build workbook
// ─────────────────────────────────────────
const wb = XLSX.utils.book_new();

// ── Sheet 1: Full Catalog ──────────────────
const headers = [
  'Product ID', 'Category', 'Product Name', 'Size', 'Color',
  'SKU / Item Code', 'Barcode', 'MRP (₹)', 'Selling Price (₹)', 'Tax %',
  'Stock Qty', 'Combo Offer'
];

const rows = products.map(p => [
  p.id, p.category, p.name, p.size, p.color,
  p.sku, p.barcode, p.mrp, p.selling_price, p.tax_pct,
  p.stock, p.combo
]);

const ws1Data = [headers, ...rows];
const ws1 = XLSX.utils.aoa_to_sheet(ws1Data);

// Column widths
ws1['!cols'] = [
  {wch:8},{wch:10},{wch:28},{wch:6},{wch:10},
  {wch:18},{wch:16},{wch:10},{wch:14},{wch:7},
  {wch:10},{wch:22}
];

XLSX.utils.book_append_sheet(wb, ws1, 'Product Catalog');

// ── Sheet 2: Combo Offers ──────────────────
const comboHeaders = ['Combo ID','Combo Name','Included Items','Qty','Combo Price (₹)','Savings (₹)','Notes'];
const comboData = [
  comboHeaders,
  ['CMB001','3 Shorts Combo','Any 3 Shorts from catalog',3,500,'~400 saved','Mix any size / color'],
];
const ws2 = XLSX.utils.aoa_to_sheet(comboData);
ws2['!cols'] = [{wch:10},{wch:22},{wch:30},{wch:6},{wch:14},{wch:12},{wch:28}];
XLSX.utils.book_append_sheet(wb, ws2, 'Combo Offers');

// ── Sheet 3: Category Summary ──────────────
const cats = [...new Set(products.map(p => p.category))].filter(c => c !== 'Combo');
const summaryHeaders = ['Category','Total SKUs','Min Selling Price (₹)','Max Selling Price (₹)','Total Stock'];
const summaryRows = cats.map(cat => {
  const items = products.filter(p => p.category === cat);
  return [
    cat,
    items.length,
    Math.min(...items.map(i => i.selling_price)),
    Math.max(...items.map(i => i.selling_price)),
    items.reduce((s, i) => s + i.stock, 0)
  ];
});
const ws3Data = [summaryHeaders, ...summaryRows];
const ws3 = XLSX.utils.aoa_to_sheet(ws3Data);
ws3['!cols'] = [{wch:12},{wch:12},{wch:22},{wch:22},{wch:14}];
XLSX.utils.book_append_sheet(wb, ws3, 'Category Summary');

// ── Sheet 4: Price List ────────────────────
const priceHeaders = ['Product Name','Category','Size','Color','MRP (₹)','Selling Price (₹)','Discount %'];
const priceRows = products
  .filter(p => p.category !== 'Combo')
  .map(p => [
    p.name, p.category, p.size, p.color,
    p.mrp, p.selling_price,
    Math.round(((p.mrp - p.selling_price) / p.mrp) * 100) + '%'
  ]);
const ws4Data = [priceHeaders, ...priceRows];
const ws4 = XLSX.utils.aoa_to_sheet(ws4Data);
ws4['!cols'] = [{wch:28},{wch:12},{wch:6},{wch:12},{wch:10},{wch:16},{wch:12}];
XLSX.utils.book_append_sheet(wb, ws4, 'Price List');

// ─────────────────────────────────────────
// Write file
// ─────────────────────────────────────────
const filename = 'Menswear_Product_Catalog.xlsx';
XLSX.writeFile(wb, filename);
console.log('✅  Excel file created:', filename);
console.log('📊  Total products:', products.length);
console.log('📋  Sheets: Product Catalog, Combo Offers, Category Summary, Price List');
