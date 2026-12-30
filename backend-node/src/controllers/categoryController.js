import { CategoryModel } from '../models/categoryModel.js';
import { sendError } from '../utils/response.js';

export const CategoryController = {
  async getAll(req, res, next) {
    try {
      res.json(await CategoryModel.findAll());
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      res.json(await CategoryModel.create(req.body));
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const existing = await CategoryModel.findById(req.params.id);
      if (!existing) return sendError(res, 404, 'Category not found');
      res.json(await CategoryModel.update(req.params.id, req.body));
    } catch (err) {
      next(err);
    }
  },

  async remove(req, res, next) {
    try {
      const deleted = await CategoryModel.delete(req.params.id);
      if (!deleted) return sendError(res, 404, 'Category not found');
      res.json({ message: 'Category deleted successfully' });
    } catch (err) {
      next(err);
    }
  },
};
