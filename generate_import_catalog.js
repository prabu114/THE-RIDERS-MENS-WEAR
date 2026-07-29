
/**
 * Generates an IMPORT-READY Excel catalog for The Riders Mens Wear POS system.
 * Columns match exactly what DocumentExportService.importProductsExcel() expects:
 *   Col 0  : ID          (leave 0 – backend ignores on import)
 *   Col 1  : Name        ← must not be empty (row-skip guard)
 *   Col 2  : Barcode
 *   Col 3  : SKU
 *   Col 4  : Color
 *   Col 5  : Size
 *   Col 6  : Fabric
 *   Col 7  : Fit Type
 *   Col 8  : Sleeve Type
 *   Col 9  : Pattern
 *   Col 10 : GST %
 *   Col 11 : Purchase Price
 *   Col 12 : Selling Price
 *   Col 13 : MRP
 *   Col 14 : Discount %
 *   Col 15 : Stock
 *   Col 16 : Min Stock
 *   Col 17 : Description
 *   Col 18 : Status
 *
 * Run: node generate_import_catalog.js
 */

const XLSX = require('xlsx');

// ─────────────────────────────────────────────────────────────────────────────
// Product master data
// Fields: name, barcode, sku, color, size, fabric, fitType, sleeveType,
//         pattern, gst, purchasePrice, sellingPrice, mrp, discountPct,
//         stock, minStock, description
// ─────────────────────────────────────────────────────────────────────────────
const products = [

  // ── SHIRTS ──────────────────────────────────────────────────────────────
  { name:'Classic Oxford Shirt',      barcode:'8901001001001', sku:'SH-OXF-S-WHT',  color:'White',     size:'S',  fabric:'Cotton',    fitType:'Regular Fit', sleeveType:'Full Sleeve', pattern:'Solid',   gst:5,  purchase:450, sell:699, mrp:799,  disc:13, stock:50,  minStock:10, desc:'Classic white oxford shirt – formal wear', cat:'Shirt' },
  { name:'Classic Oxford Shirt',      barcode:'8901001001002', sku:'SH-OXF-M-WHT',  color:'White',     size:'M',  fabric:'Cotton',    fitType:'Regular Fit', sleeveType:'Full Sleeve', pattern:'Solid',   gst:5,  purchase:450, sell:699, mrp:799,  disc:13, stock:60,  minStock:10, desc:'Classic white oxford shirt – formal wear', cat:'Shirt' },
  { name:'Classic Oxford Shirt',      barcode:'8901001001003', sku:'SH-OXF-L-WHT',  color:'White',     size:'L',  fabric:'Cotton',    fitType:'Regular Fit', sleeveType:'Full Sleeve', pattern:'Solid',   gst:5,  purchase:450, sell:699, mrp:799,  disc:13, stock:55,  minStock:10, desc:'Classic white oxford shirt – formal wear', cat:'Shirt' },
  { name:'Classic Oxford Shirt',      barcode:'8901001001004', sku:'SH-OXF-XL-WHT', color:'White',     size:'XL', fabric:'Cotton',    fitType:'Regular Fit', sleeveType:'Full Sleeve', pattern:'Solid',   gst:5,  purchase:450, sell:699, mrp:799,  disc:13, stock:45,  minStock:8,  desc:'Classic white oxford shirt – formal wear', cat:'Shirt' },
  { name:'Slim Fit Check Shirt',      barcode:'8901001001005', sku:'SH-CHK-M-BLU',  color:'Blue',      size:'M',  fabric:'Cotton',    fitType:'Slim Fit',    sleeveType:'Full Sleeve', pattern:'Check',   gst:5,  purchase:500, sell:799, mrp:899,  disc:11, stock:40,  minStock:8,  desc:'Blue check slim fit shirt', cat:'Shirt' },
  { name:'Slim Fit Check Shirt',      barcode:'8901001001006', sku:'SH-CHK-L-BLU',  color:'Blue',      size:'L',  fabric:'Cotton',    fitType:'Slim Fit',    sleeveType:'Full Sleeve', pattern:'Check',   gst:5,  purchase:500, sell:799, mrp:899,  disc:11, stock:40,  minStock:8,  desc:'Blue check slim fit shirt', cat:'Shirt' },
  { name:'Casual Linen Shirt',        barcode:'8901001001007', sku:'SH-LIN-M-BEI',  color:'Beige',     size:'M',  fabric:'Linen',     fitType:'Regular Fit', sleeveType:'Full Sleeve', pattern:'Solid',   gst:5,  purchase:550, sell:899, mrp:999,  disc:10, stock:30,  minStock:5,  desc:'Beige linen casual shirt', cat:'Shirt' },
  { name:'Casual Linen Shirt',        barcode:'8901001001008', sku:'SH-LIN-L-BEI',  color:'Beige',     size:'L',  fabric:'Linen',     fitType:'Regular Fit', sleeveType:'Full Sleeve', pattern:'Solid',   gst:5,  purchase:550, sell:899, mrp:999,  disc:10, stock:35,  minStock:5,  desc:'Beige linen casual shirt', cat:'Shirt' },
  { name:'Casual Linen Shirt',        barcode:'8901001001009', sku:'SH-LIN-XL-BEI', color:'Beige',     size:'XL', fabric:'Linen',     fitType:'Regular Fit', sleeveType:'Full Sleeve', pattern:'Solid',   gst:5,  purchase:550, sell:899, mrp:999,  disc:10, stock:25,  minStock:5,  desc:'Beige linen casual shirt', cat:'Shirt' },
  { name:'Formal White Shirt',        barcode:'8901001001010', sku:'SH-FRM-L-WHT',  color:'White',     size:'L',  fabric:'Poly-Cotton',fitType:'Regular Fit',sleeveType:'Full Sleeve', pattern:'Solid',   gst:5,  purchase:420, sell:750, mrp:850,  disc:12, stock:60,  minStock:10, desc:'Office-ready formal white shirt', cat:'Shirt' },

  // ── SHORTS ───────────────────────────────────────────────────────────────
  { name:'Cotton Casual Shorts',      barcode:'8901001002001', sku:'ST-COT-S-NVY',  color:'Navy',      size:'S',  fabric:'Cotton',    fitType:'Regular Fit', sleeveType:'',            pattern:'Solid',   gst:5,  purchase:150, sell:299, mrp:350,  disc:15, stock:80,  minStock:15, desc:'Navy cotton casual shorts', cat:'Shorts' },
  { name:'Cotton Casual Shorts',      barcode:'8901001002002', sku:'ST-COT-M-NVY',  color:'Navy',      size:'M',  fabric:'Cotton',    fitType:'Regular Fit', sleeveType:'',            pattern:'Solid',   gst:5,  purchase:150, sell:299, mrp:350,  disc:15, stock:90,  minStock:15, desc:'Navy cotton casual shorts', cat:'Shorts' },
  { name:'Cotton Casual Shorts',      barcode:'8901001002003', sku:'ST-COT-L-NVY',  color:'Navy',      size:'L',  fabric:'Cotton',    fitType:'Regular Fit', sleeveType:'',            pattern:'Solid',   gst:5,  purchase:150, sell:299, mrp:350,  disc:15, stock:85,  minStock:15, desc:'Navy cotton casual shorts', cat:'Shorts' },
  { name:'Sports Running Shorts',     barcode:'8901001002004', sku:'ST-SPR-M-BLK',  color:'Black',     size:'M',  fabric:'Polyester', fitType:'Regular Fit', sleeveType:'',            pattern:'Solid',   gst:5,  purchase:100, sell:199, mrp:250,  disc:20, stock:70,  minStock:15, desc:'Black sports running shorts', cat:'Shorts' },
  { name:'Sports Running Shorts',     barcode:'8901001002005', sku:'ST-SPR-L-BLK',  color:'Black',     size:'L',  fabric:'Polyester', fitType:'Regular Fit', sleeveType:'',            pattern:'Solid',   gst:5,  purchase:100, sell:199, mrp:250,  disc:20, stock:65,  minStock:15, desc:'Black sports running shorts', cat:'Shorts' },
  { name:'Denim Cargo Shorts',        barcode:'8901001002006', sku:'ST-DEN-M-GRY',  color:'Grey',      size:'M',  fabric:'Denim',     fitType:'Regular Fit', sleeveType:'',            pattern:'Solid',   gst:5,  purchase:250, sell:420, mrp:499,  disc:16, stock:45,  minStock:8,  desc:'Grey denim cargo shorts', cat:'Shorts' },
  { name:'Denim Cargo Shorts',        barcode:'8901001002007', sku:'ST-DEN-L-GRY',  color:'Grey',      size:'L',  fabric:'Denim',     fitType:'Regular Fit', sleeveType:'',            pattern:'Solid',   gst:5,  purchase:250, sell:420, mrp:499,  disc:16, stock:50,  minStock:8,  desc:'Grey denim cargo shorts', cat:'Shorts' },
  { name:'Beach Printed Shorts',      barcode:'8901001002008', sku:'ST-BCH-M-MLT',  color:'Multicolor',size:'M',  fabric:'Cotton',    fitType:'Regular Fit', sleeveType:'',            pattern:'Printed', gst:5,  purchase:130, sell:249, mrp:299,  disc:17, stock:60,  minStock:10, desc:'Beach style printed shorts', cat:'Shorts' },
  { name:'Beach Printed Shorts',      barcode:'8901001002009', sku:'ST-BCH-L-MLT',  color:'Multicolor',size:'L',  fabric:'Cotton',    fitType:'Regular Fit', sleeveType:'',            pattern:'Printed', gst:5,  purchase:130, sell:249, mrp:299,  disc:17, stock:55,  minStock:10, desc:'Beach style printed shorts', cat:'Shorts' },
  { name:'Basic Cotton Shorts',       barcode:'8901001002010', sku:'ST-BAS-M-WHT',  color:'White',     size:'M',  fabric:'Cotton',    fitType:'Regular Fit', sleeveType:'',            pattern:'Solid',   gst:5,  purchase:80,  sell:150, mrp:199,  disc:25, stock:100, minStock:20, desc:'Basic white cotton shorts – min price', cat:'Shorts' },

  // ── COMBO – 3 SHORTS @ ₹500 ────────────────────────────────────────────
  { name:'3 Shorts Combo Pack',       barcode:'8901001009001', sku:'CMB-3SH-MIX',   color:'Assorted',  size:'Mix',fabric:'Mixed',     fitType:'',            sleeveType:'',            pattern:'Assorted',gst:5,  purchase:350, sell:500, mrp:700,  disc:29, stock:999, minStock:5,  desc:'Any 3 Shorts Combo @ Rs.500 | Mix size/color', cat:'Combo' },

  // ── TRACK PANTS ──────────────────────────────────────────────────────────
  { name:'Dry-Fit Track Pant',        barcode:'8901001003001', sku:'TR-DRY-S-BLK',  color:'Black',     size:'S',  fabric:'Polyester', fitType:'Regular Fit', sleeveType:'',            pattern:'Solid',   gst:5,  purchase:320, sell:599, mrp:699,  disc:14, stock:60,  minStock:10, desc:'Black dry-fit track pant', cat:'Track' },
  { name:'Dry-Fit Track Pant',        barcode:'8901001003002', sku:'TR-DRY-M-BLK',  color:'Black',     size:'M',  fabric:'Polyester', fitType:'Regular Fit', sleeveType:'',            pattern:'Solid',   gst:5,  purchase:320, sell:599, mrp:699,  disc:14, stock:70,  minStock:10, desc:'Black dry-fit track pant', cat:'Track' },
  { name:'Dry-Fit Track Pant',        barcode:'8901001003003', sku:'TR-DRY-L-BLK',  color:'Black',     size:'L',  fabric:'Polyester', fitType:'Regular Fit', sleeveType:'',            pattern:'Solid',   gst:5,  purchase:320, sell:599, mrp:699,  disc:14, stock:65,  minStock:10, desc:'Black dry-fit track pant', cat:'Track' },
  { name:'Fleece Jogger Track Pant',  barcode:'8901001003004', sku:'TR-FLC-M-GRY',  color:'Grey',      size:'M',  fabric:'Fleece',    fitType:'Slim Fit',    sleeveType:'',            pattern:'Solid',   gst:5,  purchase:450, sell:799, mrp:899,  disc:11, stock:40,  minStock:8,  desc:'Grey fleece jogger track pant', cat:'Track' },
  { name:'Fleece Jogger Track Pant',  barcode:'8901001003005', sku:'TR-FLC-L-GRY',  color:'Grey',      size:'L',  fabric:'Fleece',    fitType:'Slim Fit',    sleeveType:'',            pattern:'Solid',   gst:5,  purchase:450, sell:799, mrp:899,  disc:11, stock:45,  minStock:8,  desc:'Grey fleece jogger track pant', cat:'Track' },
  { name:'Slim Fit Track Pant',       barcode:'8901001003006', sku:'TR-SLM-M-NVY',  color:'Navy',      size:'M',  fabric:'Cotton Blend',fitType:'Slim Fit',  sleeveType:'',            pattern:'Solid',   gst:5,  purchase:350, sell:649, mrp:750,  disc:13, stock:50,  minStock:8,  desc:'Navy slim fit track pant', cat:'Track' },

  // ── INNERS ───────────────────────────────────────────────────────────────
  { name:'Cotton Vest Inner',         barcode:'8901001004001', sku:'IN-VST-S-WHT',  color:'White',     size:'S',  fabric:'Cotton',    fitType:'Regular Fit', sleeveType:'Sleeveless',  pattern:'Solid',   gst:5,  purchase:80,  sell:150, mrp:199,  disc:25, stock:120, minStock:20, desc:'White cotton vest inner', cat:'Inners' },
  { name:'Cotton Vest Inner',         barcode:'8901001004002', sku:'IN-VST-M-WHT',  color:'White',     size:'M',  fabric:'Cotton',    fitType:'Regular Fit', sleeveType:'Sleeveless',  pattern:'Solid',   gst:5,  purchase:80,  sell:150, mrp:199,  disc:25, stock:130, minStock:20, desc:'White cotton vest inner', cat:'Inners' },
  { name:'Cotton Vest Inner',         barcode:'8901001004003', sku:'IN-VST-L-WHT',  color:'White',     size:'L',  fabric:'Cotton',    fitType:'Regular Fit', sleeveType:'Sleeveless',  pattern:'Solid',   gst:5,  purchase:80,  sell:150, mrp:199,  disc:25, stock:110, minStock:20, desc:'White cotton vest inner', cat:'Inners' },
  { name:'Gym Compression Vest',      barcode:'8901001004004', sku:'IN-GYM-M-BLK',  color:'Black',     size:'M',  fabric:'Spandex',   fitType:'Slim Fit',    sleeveType:'Sleeveless',  pattern:'Solid',   gst:5,  purchase:160, sell:299, mrp:350,  disc:15, stock:70,  minStock:10, desc:'Black gym compression vest', cat:'Inners' },
  { name:'Gym Compression Vest',      barcode:'8901001004005', sku:'IN-GYM-L-BLK',  color:'Black',     size:'L',  fabric:'Spandex',   fitType:'Slim Fit',    sleeveType:'Sleeveless',  pattern:'Solid',   gst:5,  purchase:160, sell:299, mrp:350,  disc:15, stock:65,  minStock:10, desc:'Black gym compression vest', cat:'Inners' },
  { name:'Rib Knit Briefs',           barcode:'8901001004006', sku:'IN-BRF-S-WHT',  color:'White',     size:'S',  fabric:'Cotton',    fitType:'Regular Fit', sleeveType:'',            pattern:'Solid',   gst:5,  purchase:90,  sell:170, mrp:199,  disc:15, stock:90,  minStock:15, desc:'White rib knit briefs', cat:'Inners' },
  { name:'Rib Knit Briefs',           barcode:'8901001004007', sku:'IN-BRF-M-WHT',  color:'White',     size:'M',  fabric:'Cotton',    fitType:'Regular Fit', sleeveType:'',            pattern:'Solid',   gst:5,  purchase:90,  sell:170, mrp:199,  disc:15, stock:95,  minStock:15, desc:'White rib knit briefs', cat:'Inners' },

  // ── PANTS ────────────────────────────────────────────────────────────────
  { name:'Formal Slim Trousers',      barcode:'8901001005001', sku:'PT-FRM-S-BLK',  color:'Black',     size:'S',  fabric:'Poly-Cotton',fitType:'Slim Fit',  sleeveType:'',            pattern:'Solid',   gst:5,  purchase:500, sell:899, mrp:999,  disc:10, stock:30,  minStock:5,  desc:'Black formal slim trousers', cat:'Pants' },
  { name:'Formal Slim Trousers',      barcode:'8901001005002', sku:'PT-FRM-M-BLK',  color:'Black',     size:'M',  fabric:'Poly-Cotton',fitType:'Slim Fit',  sleeveType:'',            pattern:'Solid',   gst:5,  purchase:500, sell:899, mrp:999,  disc:10, stock:35,  minStock:5,  desc:'Black formal slim trousers', cat:'Pants' },
  { name:'Formal Slim Trousers',      barcode:'8901001005003', sku:'PT-FRM-L-BLK',  color:'Black',     size:'L',  fabric:'Poly-Cotton',fitType:'Slim Fit',  sleeveType:'',            pattern:'Solid',   gst:5,  purchase:500, sell:899, mrp:999,  disc:10, stock:40,  minStock:5,  desc:'Black formal slim trousers', cat:'Pants' },
  { name:'Chino Cotton Pants',        barcode:'8901001005004', sku:'PT-CHN-M-KHK',  color:'Khaki',     size:'M',  fabric:'Cotton',    fitType:'Regular Fit', sleeveType:'',            pattern:'Solid',   gst:5,  purchase:420, sell:799, mrp:899,  disc:11, stock:40,  minStock:5,  desc:'Khaki chino cotton pants', cat:'Pants' },
  { name:'Chino Cotton Pants',        barcode:'8901001005005', sku:'PT-CHN-L-KHK',  color:'Khaki',     size:'L',  fabric:'Cotton',    fitType:'Regular Fit', sleeveType:'',            pattern:'Solid',   gst:5,  purchase:420, sell:799, mrp:899,  disc:11, stock:45,  minStock:5,  desc:'Khaki chino cotton pants', cat:'Pants' },
  { name:'Cargo Utility Pant',        barcode:'8901001005006', sku:'PT-CRG-M-OLV',  color:'Olive',     size:'M',  fabric:'Cotton',    fitType:'Regular Fit', sleeveType:'',            pattern:'Solid',   gst:5,  purchase:500, sell:899, mrp:999,  disc:10, stock:30,  minStock:5,  desc:'Olive cargo utility pant', cat:'Pants' },
  { name:'Cargo Utility Pant',        barcode:'8901001005007', sku:'PT-CRG-L-OLV',  color:'Olive',     size:'L',  fabric:'Cotton',    fitType:'Regular Fit', sleeveType:'',            pattern:'Solid',   gst:5,  purchase:500, sell:899, mrp:999,  disc:10, stock:35,  minStock:5,  desc:'Olive cargo utility pant', cat:'Pants' },

  // ── JEANS ────────────────────────────────────────────────────────────────
  { name:'Slim Fit Stretch Jeans',    barcode:'8901001006001', sku:'JN-SLM-28-BLU', color:'Blue',      size:'28', fabric:'Denim',     fitType:'Slim Fit',    sleeveType:'',            pattern:'Solid',   gst:5,  purchase:520, sell:899, mrp:999,  disc:10, stock:30,  minStock:5,  desc:'Blue slim fit stretch jeans W28', cat:'Jeans' },
  { name:'Slim Fit Stretch Jeans',    barcode:'8901001006002', sku:'JN-SLM-30-BLU', color:'Blue',      size:'30', fabric:'Denim',     fitType:'Slim Fit',    sleeveType:'',            pattern:'Solid',   gst:5,  purchase:520, sell:899, mrp:999,  disc:10, stock:35,  minStock:5,  desc:'Blue slim fit stretch jeans W30', cat:'Jeans' },
  { name:'Slim Fit Stretch Jeans',    barcode:'8901001006003', sku:'JN-SLM-32-BLU', color:'Blue',      size:'32', fabric:'Denim',     fitType:'Slim Fit',    sleeveType:'',            pattern:'Solid',   gst:5,  purchase:520, sell:899, mrp:999,  disc:10, stock:40,  minStock:5,  desc:'Blue slim fit stretch jeans W32', cat:'Jeans' },
  { name:'Regular Fit Dark Jeans',    barcode:'8901001006004', sku:'JN-REG-30-DBL', color:'Dark Blue',  size:'30', fabric:'Denim',     fitType:'Regular Fit', sleeveType:'',            pattern:'Solid',   gst:5,  purchase:490, sell:849, mrp:950,  disc:11, stock:35,  minStock:5,  desc:'Dark blue regular fit jeans W30', cat:'Jeans' },
  { name:'Regular Fit Dark Jeans',    barcode:'8901001006005', sku:'JN-REG-32-DBL', color:'Dark Blue',  size:'32', fabric:'Denim',     fitType:'Regular Fit', sleeveType:'',            pattern:'Solid',   gst:5,  purchase:490, sell:849, mrp:950,  disc:11, stock:40,  minStock:5,  desc:'Dark blue regular fit jeans W32', cat:'Jeans' },
  { name:'Skinny Jeans',              barcode:'8901001006006', sku:'JN-SKN-30-BLK', color:'Black',     size:'30', fabric:'Denim',     fitType:'Skinny Fit',  sleeveType:'',            pattern:'Solid',   gst:5,  purchase:520, sell:899, mrp:999,  disc:10, stock:30,  minStock:5,  desc:'Black skinny jeans W30', cat:'Jeans' },
  { name:'Skinny Jeans',              barcode:'8901001006007', sku:'JN-SKN-32-BLK', color:'Black',     size:'32', fabric:'Denim',     fitType:'Skinny Fit',  sleeveType:'',            pattern:'Solid',   gst:5,  purchase:520, sell:899, mrp:999,  disc:10, stock:35,  minStock:5,  desc:'Black skinny jeans W32', cat:'Jeans' },

  // ── POLO FIT ──────────────────────────────────────────────────────────────
  { name:'Classic Polo T-Shirt',      barcode:'8901001007001', sku:'PL-CLS-S-WHT',  color:'White',     size:'S',  fabric:'Pique Cotton',fitType:'Regular Fit',sleeveType:'Half Sleeve', pattern:'Solid',   gst:5,  purchase:260, sell:499, mrp:599,  disc:17, stock:60,  minStock:10, desc:'White classic polo T-shirt', cat:'Polo Fit' },
  { name:'Classic Polo T-Shirt',      barcode:'8901001007002', sku:'PL-CLS-M-WHT',  color:'White',     size:'M',  fabric:'Pique Cotton',fitType:'Regular Fit',sleeveType:'Half Sleeve', pattern:'Solid',   gst:5,  purchase:260, sell:499, mrp:599,  disc:17, stock:70,  minStock:10, desc:'White classic polo T-shirt', cat:'Polo Fit' },
  { name:'Classic Polo T-Shirt',      barcode:'8901001007003', sku:'PL-CLS-L-WHT',  color:'White',     size:'L',  fabric:'Pique Cotton',fitType:'Regular Fit',sleeveType:'Half Sleeve', pattern:'Solid',   gst:5,  purchase:260, sell:499, mrp:599,  disc:17, stock:65,  minStock:10, desc:'White classic polo T-shirt', cat:'Polo Fit' },
  { name:'Classic Polo T-Shirt',      barcode:'8901001007004', sku:'PL-CLS-XL-WHT', color:'White',     size:'XL', fabric:'Pique Cotton',fitType:'Regular Fit',sleeveType:'Half Sleeve', pattern:'Solid',   gst:5,  purchase:260, sell:499, mrp:599,  disc:17, stock:55,  minStock:8,  desc:'White classic polo T-shirt', cat:'Polo Fit' },
  { name:'Striped Polo T-Shirt',      barcode:'8901001007005', sku:'PL-STR-M-NVY',  color:'Navy',      size:'M',  fabric:'Pique Cotton',fitType:'Regular Fit',sleeveType:'Half Sleeve', pattern:'Stripes', gst:5,  purchase:280, sell:549, mrp:649,  disc:15, stock:50,  minStock:8,  desc:'Navy striped polo T-shirt', cat:'Polo Fit' },
  { name:'Striped Polo T-Shirt',      barcode:'8901001007006', sku:'PL-STR-L-NVY',  color:'Navy',      size:'L',  fabric:'Pique Cotton',fitType:'Regular Fit',sleeveType:'Half Sleeve', pattern:'Stripes', gst:5,  purchase:280, sell:549, mrp:649,  disc:15, stock:55,  minStock:8,  desc:'Navy striped polo T-shirt', cat:'Polo Fit' },
  { name:'Pique Cotton Polo',         barcode:'8901001007007', sku:'PL-PIQ-M-RED',  color:'Red',       size:'M',  fabric:'Pique Cotton',fitType:'Slim Fit',   sleeveType:'Half Sleeve', pattern:'Solid',   gst:5,  purchase:310, sell:599, mrp:699,  disc:14, stock:45,  minStock:8,  desc:'Red pique cotton polo', cat:'Polo Fit' },
  { name:'Pique Cotton Polo',         barcode:'8901001007008', sku:'PL-PIQ-L-RED',  color:'Red',       size:'L',  fabric:'Pique Cotton',fitType:'Slim Fit',   sleeveType:'Half Sleeve', pattern:'Solid',   gst:5,  purchase:310, sell:599, mrp:699,  disc:14, stock:50,  minStock:8,  desc:'Red pique cotton polo', cat:'Polo Fit' },

  // ── SHOES (Zhoe) ──────────────────────────────────────────────────────────
  { name:'Running Sports Shoe',       barcode:'8901001008001', sku:'ZH-RUN-6-WHT',  color:'White',     size:'6',  fabric:'Mesh',      fitType:'',            sleeveType:'',            pattern:'Solid',   gst:18, purchase:500, sell:899, mrp:999,  disc:10, stock:20,  minStock:4,  desc:'White running sports shoe Size 6', cat:'Shoe' },
  { name:'Running Sports Shoe',       barcode:'8901001008002', sku:'ZH-RUN-7-WHT',  color:'White',     size:'7',  fabric:'Mesh',      fitType:'',            sleeveType:'',            pattern:'Solid',   gst:18, purchase:500, sell:899, mrp:999,  disc:10, stock:25,  minStock:4,  desc:'White running sports shoe Size 7', cat:'Shoe' },
  { name:'Running Sports Shoe',       barcode:'8901001008003', sku:'ZH-RUN-8-WHT',  color:'White',     size:'8',  fabric:'Mesh',      fitType:'',            sleeveType:'',            pattern:'Solid',   gst:18, purchase:500, sell:899, mrp:999,  disc:10, stock:30,  minStock:4,  desc:'White running sports shoe Size 8', cat:'Shoe' },
  { name:'Running Sports Shoe',       barcode:'8901001008004', sku:'ZH-RUN-9-WHT',  color:'White',     size:'9',  fabric:'Mesh',      fitType:'',            sleeveType:'',            pattern:'Solid',   gst:18, purchase:500, sell:899, mrp:999,  disc:10, stock:25,  minStock:4,  desc:'White running sports shoe Size 9', cat:'Shoe' },
  { name:'Casual Canvas Shoe',        barcode:'8901001008005', sku:'ZH-CNV-7-BLK',  color:'Black',     size:'7',  fabric:'Canvas',    fitType:'',            sleeveType:'',            pattern:'Solid',   gst:18, purchase:400, sell:749, mrp:850,  disc:12, stock:20,  minStock:4,  desc:'Black casual canvas shoe Size 7', cat:'Shoe' },
  { name:'Casual Canvas Shoe',        barcode:'8901001008006', sku:'ZH-CNV-8-BLK',  color:'Black',     size:'8',  fabric:'Canvas',    fitType:'',            sleeveType:'',            pattern:'Solid',   gst:18, purchase:400, sell:749, mrp:850,  disc:12, stock:25,  minStock:4,  desc:'Black casual canvas shoe Size 8', cat:'Shoe' },
  { name:'Casual Canvas Shoe',        barcode:'8901001008007', sku:'ZH-CNV-9-BLK',  color:'Black',     size:'9',  fabric:'Canvas',    fitType:'',            sleeveType:'',            pattern:'Solid',   gst:18, purchase:400, sell:749, mrp:850,  disc:12, stock:20,  minStock:4,  desc:'Black casual canvas shoe Size 9', cat:'Shoe' },
  { name:'Formal Leather Shoe',       barcode:'8901001008008', sku:'ZH-FRM-7-BRN',  color:'Brown',     size:'7',  fabric:'Leather',   fitType:'',            sleeveType:'',            pattern:'Solid',   gst:18, purchase:520, sell:899, mrp:999,  disc:10, stock:15,  minStock:3,  desc:'Brown formal leather shoe Size 7', cat:'Shoe' },
  { name:'Formal Leather Shoe',       barcode:'8901001008009', sku:'ZH-FRM-8-BRN',  color:'Brown',     size:'8',  fabric:'Leather',   fitType:'',            sleeveType:'',            pattern:'Solid',   gst:18, purchase:520, sell:899, mrp:999,  disc:10, stock:18,  minStock:3,  desc:'Brown formal leather shoe Size 8', cat:'Shoe' },
  { name:'Formal Leather Shoe',       barcode:'8901001008010', sku:'ZH-FRM-9-BRN',  color:'Brown',     size:'9',  fabric:'Leather',   fitType:'',            sleeveType:'',            pattern:'Solid',   gst:18, purchase:520, sell:899, mrp:999,  disc:10, stock:15,  minStock:3,  desc:'Brown formal leather shoe Size 9', cat:'Shoe' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Build worksheet rows in the exact column order the backend expects
// ─────────────────────────────────────────────────────────────────────────────
const HEADER_ROW = [
  'ID', 'Name', 'Barcode', 'SKU', 'Color', 'Size', 'Fabric',
  'Fit Type', 'Sleeve Type', 'Pattern', 'GST %',
  'Purchase Price', 'Selling Price', 'MRP', 'Discount %',
  'Stock', 'Min Stock', 'Description', 'Status'
];

const dataRows = products.map((p, idx) => [
  0,                // Col 0  – ID (ignored on import)
  p.name,           // Col 1  – Name
  p.barcode,        // Col 2  – Barcode
  p.sku,            // Col 3  – SKU
  p.color,          // Col 4  – Color
  p.size,           // Col 5  – Size
  p.fabric,         // Col 6  – Fabric
  p.fitType,        // Col 7  – Fit Type
  p.sleeveType,     // Col 8  – Sleeve Type
  p.pattern,        // Col 9  – Pattern
  p.gst,            // Col 10 – GST %
  p.purchase,       // Col 11 – Purchase Price
  p.sell,           // Col 12 – Selling Price
  p.mrp,            // Col 13 – MRP
  p.disc,           // Col 14 – Discount %
  p.stock,          // Col 15 – Stock
  p.minStock,       // Col 16 – Min Stock
  p.desc,           // Col 17 – Description
  'ACTIVE'          // Col 18 – Status
]);

const wb = XLSX.utils.book_new();

// ── Sheet 1: Import-Ready Catalog (this is what you upload via Import Excel) ──
const ws1 = XLSX.utils.aoa_to_sheet([HEADER_ROW, ...dataRows]);
ws1['!cols'] = [
  {wch:4},{wch:26},{wch:16},{wch:20},{wch:12},{wch:6},{wch:14},
  {wch:14},{wch:14},{wch:10},{wch:6},{wch:14},{wch:14},{wch:8},
  {wch:10},{wch:8},{wch:10},{wch:38},{wch:8}
];
XLSX.utils.book_append_sheet(wb, ws1, 'Import-Ready Catalog');

// ── Sheet 2: Combo Offers ──────────────────────────────────────────────────
const comboSheet = XLSX.utils.aoa_to_sheet([
  ['Combo Name',       'Items Included',        'Qty', 'Combo Price (₹)', 'Savings (approx ₹)', 'SKU',        'Notes'],
  ['3 Shorts Combo',   'Any 3 Shorts',           3,     500,               400,                  'CMB-3SH-MIX','Mix any size & color. Already added as single catalog entry.'],
]);
comboSheet['!cols'] = [{wch:18},{wch:20},{wch:5},{wch:16},{wch:20},{wch:14},{wch:48}];
XLSX.utils.book_append_sheet(wb, comboSheet, 'Combo Offers');

// ── Sheet 3: Category Summary ───────────────────────────────────────────────
const cats = [...new Set(products.map(p => p.cat))];
const summaryRows = cats.map(cat => {
  const items = products.filter(p => p.cat === cat);
  return [
    cat,
    items.length,
    Math.min(...items.map(i => i.sell)),
    Math.max(...items.map(i => i.sell)),
    items.reduce((s, i) => s + i.stock, 0)
  ];
});
const ws3 = XLSX.utils.aoa_to_sheet([
  ['Category','Total SKUs','Min Sell Price (₹)','Max Sell Price (₹)','Total Stock'],
  ...summaryRows
]);
ws3['!cols'] = [{wch:12},{wch:12},{wch:20},{wch:20},{wch:14}];
XLSX.utils.book_append_sheet(wb, ws3, 'Category Summary');

// ─────────────────────────────────────────────────────────────────────────────
// Write file
// ─────────────────────────────────────────────────────────────────────────────
const filename = 'Menswear_Import_Catalog.xlsx';
XLSX.writeFile(wb, filename);
console.log('\n✅  File created:', filename);
console.log('📦  Total products:', products.length);
console.log('\n📋  HOW TO IMPORT:');
console.log('    1. Open your POS  →  Clothing Stock');
console.log('    2. Click "Import Excel" button (top right)');
console.log('    3. Select this file: Menswear_Import_Catalog.xlsx');
console.log('    4. Use the "Import-Ready Catalog" sheet (Sheet 1 – auto-selected)');
console.log('    ✔  All 66 products will be added/updated in one shot!\n');
