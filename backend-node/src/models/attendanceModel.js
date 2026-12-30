import { pool } from '../config/database.js';

function mapAttendance(row) {
  if (!row) return null;
  return {
    id: row.id,
    employeeId: row.employee_id,
    employee: row.employee_name ? { id: row.employee_id, name: row.employee_name } : undefined,
    date: row.date,
    status: row.status,
    checkIn: row.check_in,
    checkOut: row.check_out,
    notes: row.notes,
    createdAt: row.created_at,
  };
}

export const AttendanceModel = {
  async findByDate(date) {
    const { rows } = await pool.query(
      `SELECT a.*, e.name AS employee_name
       FROM attendance a
       LEFT JOIN employees e ON a.employee_id = e.id
       WHERE a.date = $1
       ORDER BY a.id DESC`,
      [date]
    );
    return rows.map(mapAttendance);
  },

  async create(data) {
    const date = data.date || new Date().toISOString().slice(0, 10);
    const employeeId = data.employeeId ?? data.employee?.id;
    const { rows: inserted } = await pool.query(
      `INSERT INTO attendance (employee_id, date, status, check_in, check_out, notes)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [
        employeeId,
        date,
        data.status || 'PRESENT',
        data.checkIn || null,
        data.checkOut || null,
        data.notes || null,
      ]
    );
    const { rows } = await pool.query(
      `SELECT a.*, e.name AS employee_name
       FROM attendance a
       LEFT JOIN employees e ON a.employee_id = e.id
       WHERE a.id = $1 LIMIT 1`,
      [inserted[0].id]
    );
    return mapAttendance(rows[0]);
  },
};
