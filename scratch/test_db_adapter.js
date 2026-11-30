const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

const dbPath = path.resolve(__dirname, '..', 'database', 'om_thadkar.sqlite');
const db = new DatabaseSync(dbPath);

function normalizeSql(sql) {
  let s = sql;
  // Replace MySQL NOW() with datetime('now', 'localtime')
  s = s.replace(/\bNOW\(\)/gi, "datetime('now', 'localtime')");
  // Replace ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)
  s = s.replace(/ON\s+DUPLICATE\s+KEY\s+UPDATE\s+setting_value\s*=\s*VALUES\s*\(\s*setting_value\s*\)/gi,
    "ON CONFLICT(setting_key) DO UPDATE SET setting_value = excluded.setting_value");
  return s;
}

function cleanParams(params) {
  if (!params) return [];
  if (!Array.isArray(params)) params = [params];
  return params.map(p => {
    if (p === undefined) return null;
    if (typeof p === 'boolean') return p ? 1 : 0;
    return p;
  });
}

function query(sql, params = []) {
  const normalized = normalizeSql(sql);
  const cleaned = cleanParams(params);
  const trimmed = normalized.trim();
  const isSelect = /^(SELECT|PRAGMA|WITH)/i.test(trimmed);

  const stmt = db.prepare(normalized);
  if (isSelect) {
    const rows = stmt.all(...cleaned);
    return [rows, []];
  } else {
    const res = stmt.run(...cleaned);
    const resultObj = {
      insertId: Number(res.lastInsertRowid),
      affectedRows: Number(res.changes)
    };
    return [resultObj, []];
  }
}

// Test queries
async function runTests() {
  console.log('Testing Admin.findByUsernameOrEmail:');
  const [adminRows] = query('SELECT * FROM admins WHERE username = ? OR email = ? LIMIT 1', ['admin', 'admin']);
  console.log('Admin found:', adminRows[0]?.username, adminRows[0]?.full_name);

  console.log('\nTesting Artwork list with JOIN:');
  const [artworks] = query(`
    SELECT a.*, c.name AS category_name, c.slug AS category_slug
    FROM artworks a
    LEFT JOIN artwork_categories c ON a.category_id = c.id
    WHERE a.is_visible = ?
    ORDER BY a.display_order ASC
    LIMIT ?
  `, [1, 3]);
  console.log('Artworks (3):', artworks.map(a => `${a.id}: ${a.title} (${a.category_name})`));

  console.log('\nTesting Dashboard Stats [[artRow]]:');
  const [[artRow]] = query('SELECT COUNT(*) AS total_artworks FROM artworks');
  const [[exhRow]] = query('SELECT COUNT(*) AS total_exhibitions FROM exhibitions');
  console.log('Stats:', artRow.total_artworks, exhRow.total_exhibitions);

  console.log('\nTesting Settings set with ON DUPLICATE KEY:');
  const [setRes] = query(`
    INSERT INTO website_settings (setting_key, setting_value, setting_group, description)
    VALUES (?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)
  `, ['test_key', 'test_val', 'general', 'test description']);
  console.log('Setting upserted:', setRes);

  console.log('\nTesting Admin updateLastLogin with NOW():');
  const [loginRes] = query('UPDATE admins SET last_login = NOW() WHERE id = ?', [1]);
  console.log('Admin last login updated:', loginRes);

  // Clean up test setting
  query('DELETE FROM website_settings WHERE setting_key = ?', ['test_key']);
  console.log('\nAll tests passed successfully!');
}

runTests().catch(console.error);

