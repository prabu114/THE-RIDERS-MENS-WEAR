import { EmployeeModel } from '../models/employeeModel.js';
import { AttendanceModel } from '../models/attendanceModel.js';
import { sendError } from '../utils/response.js';

export const EmployeeController = {
  async getAll(req, res, next) {
    try {
      res.json(await EmployeeModel.findAll());
    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      res.json(await EmployeeModel.create(req.body));
    } catch (err) {
      next(err);
    }
  },

  async update(req, res, next) {
    try {
      const existing = await EmployeeModel.findById(req.params.id);
      if (!existing) return sendError(res, 404, 'Employee not found');
      res.json(await EmployeeModel.update(req.params.id, req.body));
    } catch (err) {
      next(err);
    }
  },

  async remove(req, res, next) {
    try {
      const deleted = await EmployeeModel.delete(req.params.id);
      if (!deleted) return sendError(res, 404, 'Employee not found');
      res.json({ message: 'Employee deleted successfully' });
    } catch (err) {
      next(err);
    }
  },

  async getAttendance(req, res, next) {
    try {
      const date = req.query.date || new Date().toISOString().slice(0, 10);
      res.json(await AttendanceModel.findByDate(date));
    } catch (err) {
      next(err);
    }
  },

  async markAttendance(req, res, next) {
    try {
      res.json(await AttendanceModel.create(req.body));
    } catch (err) {
      next(err);
    }
  },
};
