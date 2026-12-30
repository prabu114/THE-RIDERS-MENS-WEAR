import { ProductModel } from '../models/productModel.js';
import { DocumentService } from '../services/documentService.js';
import { generateBarcodePng } from '../utils/barcode.js';
import { generateQrCodePng } from '../utils/qrCode.js';
import { sendError } from '../utils/response.js';

export const ProductController = {
  async getAll(req, res, next) {
    try {
      const search = req.query.search;
      if (search && String(search).trim()) {
        return res.json(await ProductModel.search(String(search).trim()));
      }
      res.json(await ProductModel.findAll());
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const product = await ProductModel.findById(req.params.id);
      if (!product) return sendError(res, 404, 'Product not found');
      res.json(product);
    } catch (err) {
      next(err);
    }
  },

  async getByBarcode(req, res, next) {
    try {
      const product = await ProductModel.findByBarcode(req.params.barcode);
      if (!product) return sendError(res, 404, 'Product not found');
      res.json(product);
    } catch (err) {
      next(err);
    }
  },

  async getLowStock(req, res, next) {
    try {
      res.json(await ProductModel.findLowStock());
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      res.json(await ProductModel.create(req.body));
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const existing = await ProductModel.findById(req.params.id);
      if (!existing) return sendError(res, 404, 'Product not found');
      res.json(await ProductModel.update(req.params.id, req.body));
    } catch (err) {
      next(err);
    }
  },

  async remove(req, res, next) {
    try {
      const deleted = await ProductModel.delete(req.params.id);
      if (!deleted) return sendError(res, 404, 'Product not found');
      res.json({ message: 'Product deleted successfully' });
    } catch (err) {
      next(err);
    }
  },

  async exportExcel(req, res, next) {
    try {
      const products = await ProductModel.findAll();
      const buffer = await DocumentService.exportProductsExcel(products);
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
      res.setHeader('Content-Disposition', 'attachment; filename="products-catalog.xlsx"');
      res.send(Buffer.from(buffer));
    } catch (err) {
      next(err);
    }
  },

  async importExcel(req, res, next) {
    try {
      if (!req.file) {
        return res.status(400).send('No file uploaded');
      }
      const items = await DocumentService.importProductsExcel(req.file.buffer);
      let count = 0;
      for (const item of items) {
        if (item.sku) {
          const existing = await ProductModel.findBySku(item.sku);
          if (existing) {
            await ProductModel.update(existing.id, { ...existing, ...item });
            count++;
            continue;
          }
        }
        await ProductModel.create(item);
        count++;
      }
      res.send(`Successfully imported ${count} products.`);
    } catch (err) {
      res.status(400).send(`Import failed: ${err.message}`);
    }
  },

  async getBarcodeImage(req, res, next) {
    try {
      const product = await ProductModel.findById(req.params.id);
      if (!product) return sendError(res, 404, 'Product not found');
      const code = product.barcode || product.sku || String(product.id);
      const png = await generateBarcodePng(code);
      res.setHeader('Content-Type', 'image/png');
      res.send(png);
    } catch (err) {
      next(err);
    }
  },

  async getQrCodeImage(req, res, next) {
    try {
      const product = await ProductModel.findById(req.params.id);
      if (!product) return sendError(res, 404, 'Product not found');
      const text = `SKU:${product.sku || product.id} | Name:${product.name} | Price:${Number(
        product.sellingPrice
      ).toFixed(2)}`;
      const png = await generateQrCodePng(text);
      res.setHeader('Content-Type', 'image/png');
      res.send(png);
    } catch (err) {
      next(err);
    }
  },
};
