import { ExpenseModel } from '../models/expenseModel.js';
import { sendError } from '../utils/response.js';

export const ExpenseController = {
  async getAll(req, res, next) {
    try {
      res.json(await ExpenseModel.findAll());
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      res.json(await ExpenseModel.create(req.body));
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const existing = await ExpenseModel.findById(req.params.id);
      if (!existing) return sendError(res, 404, 'Expense not found');
      res.json(await ExpenseModel.update(req.params.id, req.body));
    } catch (err) {
      next(err);
    }
  },

  async remove(req, res, next) {
    try {
      const deleted = await ExpenseModel.delete(req.params.id);
      if (!deleted) return sendError(res, 404, 'Expense not found');
      res.json({ message: 'Expense deleted successfully' });
    } catch (err) {
      next(err);
    }
  },
};
