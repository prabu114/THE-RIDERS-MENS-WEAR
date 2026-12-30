import { SupplierModel } from '../models/supplierModel.js';
import { sendError } from '../utils/response.js';

export const SupplierController = {
  async getAll(req, res, next) {
    try {
      res.json(await SupplierModel.findAll());
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      res.json(await SupplierModel.create(req.body));
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const existing = await SupplierModel.findById(req.params.id);
      if (!existing) return sendError(res, 404, 'Supplier not found');
      res.json(await SupplierModel.update(req.params.id, req.body));
    } catch (err) {
      next(err);
    }
  },

  async remove(req, res, next) {
    try {
      const deleted = await SupplierModel.delete(req.params.id);
      if (!deleted) return sendError(res, 404, 'Supplier not found');
      res.json({ message: 'Supplier deleted successfully' });
    } catch (err) {
      next(err);
    }
  },
};
