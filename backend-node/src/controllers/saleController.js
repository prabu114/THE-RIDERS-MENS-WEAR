import { SaleModel } from '../models/saleModel.js';
import { ReturnModel } from '../models/returnModel.js';
import { SaleService } from '../services/saleService.js';
import { DocumentService } from '../services/documentService.js';
import { sendError } from '../utils/response.js';

export const SaleController = {
  async getAll(req, res, next) {
    try {
      res.json(await SaleModel.findAll());
    } catch (err) {
      next(err);
    }
  },

  async getHeld(req, res, next) {
    try {
      res.json(await SaleModel.findHeld());
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const sale = await SaleModel.findById(req.params.id);
      if (!sale) return sendError(res, 404, 'Sale not found');
      res.json(sale);
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      const sale = await SaleService.createSale(req.body, req.user?.id || null);
      res.json(sale);
    } catch (err) {
      if (err.status === 400) return res.status(400).send(err.message);
      next(err);
    }
  },

  async resume(req, res, next) {
    try {
      const sale = await SaleService.resumeSale(req.params.id, req.body, req.user?.id || null);
      res.json(sale);
    } catch (err) {
      next(err);
    }
  },

  async remove(req, res, next) {
    try {
      const deleted = await SaleModel.delete(req.params.id);
      if (!deleted) return sendError(res, 404, 'Sale not found');
      res.json({ message: 'Sale deleted successfully' });
    } catch (err) {
      next(err);
    }
  },

  async getInvoicePdf(req, res, next) {
    try {
      const sale = await SaleModel.findById(req.params.id);
      if (!sale) return sendError(res, 404, 'Sale not found');
      const pdfBuffer = await DocumentService.generateInvoicePdf(sale);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="invoice-${sale.saleNumber}.pdf"`);
      res.send(pdfBuffer);
    } catch (err) {
      next(err);
    }
  },

  async getReturns(req, res, next) {
    try {
      res.json(await ReturnModel.findAll());
    } catch (err) {
      next(err);
    }
  },

  async processReturn(req, res, next) {
    try {
      const ret = await SaleService.processReturn(req.params.id, req.body);
      res.json(ret);
    } catch (err) {
      next(err);
    }
  },
};
