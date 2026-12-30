import { AuthService } from '../services/authService.js';

export const AuthController = {
  async login(req, res, next) {
    try {
      const { username, password } = req.body;
      const ipAddress = req.ip || '127.0.0.1';
      const result = await AuthService.login(username, password, ipAddress);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async register(req, res, next) {
    try {
      const ipAddress = req.ip || '127.0.0.1';
      const result = await AuthService.register(req.body, ipAddress);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  },

  async me(req, res) {
    res.json({
      id: req.user.id,
      username: req.user.username,
      email: req.user.email,
      phone: req.user.phone,
      role: req.user.role,
      status: req.user.status,
    });
  },
};
