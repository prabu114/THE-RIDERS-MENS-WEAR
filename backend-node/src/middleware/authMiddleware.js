import { verifyToken } from '../utils/jwt.js';
import { pool } from '../config/database.js';
import { sendError } from '../utils/response.js';

export async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || req.headers['x-auth-token'];
    if (!authHeader) {
      return sendError(res, 401, 'Unauthorized: Missing authentication token');
    }

    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : authHeader.trim();

    if (!token) {
      return sendError(res, 401, 'Unauthorized: Empty authentication token');
    }

    const decoded = verifyToken(token);
    const username = decoded.sub;

    const { rows } = await pool.query(
      `SELECT u.id, u.username, u.email, u.phone, u.status, r.id AS role_id, r.name AS role_name
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE u.username = $1 LIMIT 1`,
      [username]
    );

    if (!rows.length) {
      return sendError(res, 401, 'Unauthorized: User not found');
    }

    const user = rows[0];
    if (user.status !== 'ACTIVE') {
      return sendError(res, 403, 'Forbidden: User account is inactive');
    }

    req.user = {
      id: user.id,
      username: user.username,
      email: user.email,
      phone: user.phone,
      roleId: user.role_id,
      role: user.role_name,
      status: user.status,
    };

    next();
  } catch (err) {
    return sendError(res, 401, 'Unauthorized: Invalid or expired token');
  }
}
