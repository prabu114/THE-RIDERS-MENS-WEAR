import { pool } from '../config/database.js';

function mapEmployee(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    address: row.address,
    salary: Number(row.salary ?? 0),
    designation: row.designation,
    dateOfJoining: row.date_of_joining,
    status: row.status,
    createdAt: row.created_at,
  };
}

export const EmployeeModel = {
  async findAll() {
    const { rows } = await pool.query('SELECT * FROM employees ORDER BY id DESC');
    return rows.map(mapEmployee);
  },

  async findById(id) {
    const { rows } = await pool.query('SELECT * FROM employees WHERE id = $1 LIMIT 1', [id]);
    return mapEmployee(rows[0]);
  },

  async create(data) {
    const dateOfJoining = data.dateOfJoining || new Date().toISOString().slice(0, 10);
    const { rows } = await pool.query(
      `INSERT INTO employees (name, phone, email, address, salary, designation, date_of_joining, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        data.name,
        data.phone,
        data.email || null,
        data.address || null,
        data.salary ?? 0,
        data.designation || null,
        dateOfJoining,
        data.status || 'ACTIVE',
      ]
    );
    return mapEmployee(rows[0]);
  },

  async update(id, data) {
    const { rows } = await pool.query(
      `UPDATE employees SET
         name = $1, phone = $2, email = $3, address = $4, salary = $5, designation = $6, status = $7
       WHERE id = $8
       RETURNING *`,
      [
        data.name,
        data.phone,
        data.email || null,
        data.address || null,
        data.salary ?? 0,
        data.designation || null,
        data.status || 'ACTIVE',
        id,
      ]
    );
    return mapEmployee(rows[0]);
  },

  async delete(id) {
    const result = await pool.query('DELETE FROM employees WHERE id = $1', [id]);
    return result.rowCount > 0;
  },
};
