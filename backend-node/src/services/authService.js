import { UserModel } from '../models/userModel.js';
import { RoleModel } from '../models/roleModel.js';
import { AuditLogModel } from '../models/auditLogModel.js';
import { comparePassword, hashPassword } from '../utils/password.js';
import { generateToken } from '../utils/jwt.js';

export const AuthService = {
  async login(username, password, ipAddress = '127.0.0.1') {
    const user = await UserModel.findByUsername(username);
    if (!user) {
      const err = new Error('Invalid username or password');
      err.status = 401;
      throw err;
    }
    if (user.status !== 'ACTIVE') {
      const err = new Error('Account is inactive');
      err.status = 403;
      throw err;
    }

    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) {
      const err = new Error('Invalid username or password');
      err.status = 401;
      throw err;
    }

    const token = generateToken(user.username, user.role_name);

    await AuditLogModel.create({
      userId: user.id,
      action: 'LOGIN',
      targetModule: 'Authentication',
      details: 'User logged in successfully',
      ipAddress,
    });

    return {
      token,
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role_name,
    };
  },

  async register({ username, email, password, phone }, ipAddress = '127.0.0.1') {
    const existing = await UserModel.findByUsername(username);
    if (existing) {
      const err = new Error('Username is already taken. Please choose another.');
      err.status = 409;
      throw err;
    }

    const defaultRole = await RoleModel.findByName('ROLE_CASHIER');
    if (!defaultRole) {
      throw new Error('Default role ROLE_CASHIER not found');
    }

    const hashedPassword = await hashPassword(password);
    const userId = await UserModel.create({
      username,
      email,
      password: hashedPassword,
      phone,
      roleId: defaultRole.id,
      status: 'ACTIVE',
    });

    const token = generateToken(username, defaultRole.name);

    await AuditLogModel.create({
      userId,
      action: 'REGISTER',
      targetModule: 'Authentication',
      details: 'New user registered and logged in',
      ipAddress,
    });

    return {
      token,
      id: userId,
      username,
      email,
      role: defaultRole.name,
    };
  },
};
