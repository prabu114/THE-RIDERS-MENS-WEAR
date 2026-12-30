import { BrandModel } from '../models/brandModel.js';
import { sendError } from '../utils/response.js';

export const BrandController = {
  async getAll(req, res, next) {
    try {
      res.json(await BrandModel.findAll());
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      res.json(await BrandModel.create(req.body));
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const existing = await BrandModel.findById(req.params.id);
      if (!existing) return sendError(res, 404, 'Brand not found');
      res.json(await BrandModel.update(req.params.id, req.body));
    } catch (err) {
      next(err);
    }
  },

  async remove(req, res, next) {
    try {
      const deleted = await BrandModel.delete(req.params.id);
      if (!deleted) return sendError(res, 404, 'Brand not found');
      res.json({ message: 'Brand deleted successfully' });
    } catch (err) {
      next(err);
    }
  },
};
