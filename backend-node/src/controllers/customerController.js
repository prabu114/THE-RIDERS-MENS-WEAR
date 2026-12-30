import { CustomerModel } from '../models/customerModel.js';
import { sendError } from '../utils/response.js';

export const CustomerController = {
  async getAll(req, res, next) {
    try {
      res.json(await CustomerModel.findAll());
    } catch (err) {
      next(err);
    }
  },

  async getById(req, res, next) {
    try {
      const customer = await CustomerModel.findById(req.params.id);
      if (!customer) return sendError(res, 404, 'Customer not found');
      res.json(customer);
    } catch (err) {
      next(err);
    }
  },

  async getByPhone(req, res, next) {
    try {
      const customer = await CustomerModel.findByPhone(req.params.phone);
      if (!customer) return sendError(res, 404, 'Customer not found');
      res.json(customer);
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      res.json(await CustomerModel.create(req.body));
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const existing = await CustomerModel.findById(req.params.id);
      if (!existing) return sendError(res, 404, 'Customer not found');
      res.json(await CustomerModel.update(req.params.id, req.body));
    } catch (err) {
      next(err);
    }
  },

  async remove(req, res, next) {
    try {
      const deleted = await CustomerModel.delete(req.params.id);
      if (!deleted) return sendError(res, 404, 'Customer not found');
      res.json({ message: 'Customer deleted successfully' });
    } catch (err) {
      next(err);
    }
  },
};
