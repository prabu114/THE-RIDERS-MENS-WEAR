import { pool } from '../config/database.js';

function mapSetting(row) {
  if (!row) return null;
  return {
    id: row.id,
    settingKey: row.setting_key,
    settingValue: row.setting_value,
    description: row.description,
    updatedAt: row.updated_at,
  };
}

export const SettingModel = {
  async findAll() {
    const { rows } = await pool.query('SELECT * FROM settings ORDER BY id ASC');
    return rows.map(mapSetting);
  },

  async findByKey(settingKey) {
    const { rows } = await pool.query('SELECT * FROM settings WHERE setting_key = $1 LIMIT 1', [
      settingKey,
    ]);
    return mapSetting(rows[0]);
  },

  async upsert({ settingKey, settingValue, description = null }) {
    const { rows } = await pool.query(
      `INSERT INTO settings (setting_key, setting_value, description)
       VALUES ($1, $2, $3)
       ON CONFLICT (setting_key) DO UPDATE
       SET setting_value = EXCLUDED.setting_value,
           description = COALESCE(EXCLUDED.description, settings.description),
           updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [settingKey, settingValue, description]
    );
    return mapSetting(rows[0]);
  },
};
