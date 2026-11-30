const pool = require('../config/db');

class Settings {
  static async getPublic() {
    const [rows] = await pool.query('SELECT setting_key, setting_value FROM website_settings');
    const settings = {};
    rows.forEach(r => {
      settings[r.setting_key] = r.setting_value;
    });
    return settings;
  }

  static async getAll() {
    const [rows] = await pool.query('SELECT * FROM website_settings ORDER BY setting_group ASC, id ASC');
    return rows;
  }

  static async set(key, value, group = 'general', description = null) {
    const [res] = await pool.query(
      `INSERT INTO website_settings (setting_key, setting_value, setting_group, description)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
      [key, value, group, description]
    );
    return res;
  }
}

module.exports = Settings;

