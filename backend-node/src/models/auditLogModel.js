import { pool } from '../config/database.js';

export const AuditLogModel = {
  async create({ userId, action, targetModule, details, ipAddress = '127.0.0.1' }) {
    await pool.query(
      `INSERT INTO audit_logs (user_id, action, target_module, details, ip_address)
       VALUES ($1, $2, $3, $4, $5)`,
      [userId || null, action, targetModule, details, ipAddress]
    );
  },
};
