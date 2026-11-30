const mysql = require('mysql2/promise');
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.resolve(__dirname, '..', '..', '.env') });

let activePool = null;
let initPromise = null;

// Safe fallback dataset
let fallbackData = null;
try {
  fallbackData = require('../data/catalogue_fallback.json');
} catch (_) {
  fallbackData = { artwork_categories: [], artworks: [], exhibition_categories: [], exhibitions: [], website_settings: [] };
}

function createInMemoryFallbackPool() {
  console.log('[Database] Activating high-resilience in-memory JSON catalogue fallback.');
  
  async function executeQuery(sql, params = []) {
    const s = sql.toLowerCase();
    
    // Website Settings
    if (s.includes('from website_settings')) {
      const rows = fallbackData.website_settings || [];
      return [rows, []];
    }
    
    // Artwork Categories
    if (s.includes('from artwork_categories')) {
      const rows = fallbackData.artwork_categories || [];
      return [rows, []];
    }
    
    // Distinct Years
    if (s.includes('select distinct year') || (s.includes('year') && s.includes('count(*)'))) {
      const counts = {};
      (fallbackData.artworks || []).forEach(a => {
        counts[a.year] = (counts[a.year] || 0) + 1;
      });
      const rows = Object.keys(counts).sort((a,b) => b - a).map(y => ({ year: parseInt(y, 10), count: counts[y] }));
      return [rows, []];
    }
    
    // Artworks
    if (s.includes('from artworks')) {
      let rows = [...(fallbackData.artworks || [])];
      // Attach category info
      const catMap = {};
      (fallbackData.artwork_categories || []).forEach(c => { catMap[c.id] = c; });
      rows = rows.map(a => ({
        ...a,
        category_name: catMap[a.category_id]?.name || 'Charcoal Fine Art',
        category_slug: catMap[a.category_id]?.slug || 'charcoal'
      }));
      return [rows, []];
    }
    
    // Exhibition Categories
    if (s.includes('from exhibition_categories')) {
      const rows = fallbackData.exhibition_categories || [];
      return [rows, []];
    }
    
    // Exhibitions
    if (s.includes('from exhibitions')) {
      let rows = [...(fallbackData.exhibitions || [])];
      const catMap = {};
      (fallbackData.exhibition_categories || []).forEach(c => { catMap[c.id] = c; });
      rows = rows.map(e => ({
        ...e,
        category_name: catMap[e.category_id]?.name || 'Exhibition',
        category_slug: catMap[e.category_id]?.slug || 'solo'
      }));
      return [rows, []];
    }
    
    // Admin query or default
    return [[], []];
  }

  return {
    driver: 'json_fallback',
    isFallback: true,
    query: executeQuery,
    execute: executeQuery,
    getConnection: async () => ({
      query: executeQuery,
      execute: executeQuery,
      beginTransaction: async () => {},
      commit: async () => {},
      rollback: async () => {},
      release: () => {}
    }),
    end: async () => {}
  };
}

function createSqlitePool() {
  let DatabaseSync;
  try {
    const sqliteMod = require('node:sqlite');
    DatabaseSync = sqliteMod.DatabaseSync;
    if (!DatabaseSync) throw new Error('DatabaseSync not found');
  } catch (err) {
    console.warn('[Database Notice] node:sqlite is available on Node >= 22.5. Using structured JSON fallback pool for Node 18/20.');
    return createInMemoryFallbackPool();
  }

  const sqliteFile = path.resolve(__dirname, '..', '..', 'database', 'om_thadkar.sqlite');

  if (!fs.existsSync(sqliteFile)) {
    try {
      const { initSQLite } = require('../../database/init_sqlite');
      initSQLite();
    } catch (e) {
      console.error('[Database] Failed to auto-initialize SQLite:', e);
      return createInMemoryFallbackPool();
    }
  }

  try {
    const db = new DatabaseSync(sqliteFile);
    db.exec('PRAGMA foreign_keys = ON;');
    db.exec('PRAGMA journal_mode = WAL;');

    function normalizeSql(sql) {
      let s = sql;
      s = s.replace(/\bNOW\(\)/gi, "datetime('now', 'localtime')");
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

    async function executeQuery(sql, params = []) {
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

    return {
      driver: 'sqlite',
      isSqlite: true,
      query: executeQuery,
      execute: executeQuery,
      getConnection: async () => ({
        query: executeQuery,
        execute: executeQuery,
        beginTransaction: async () => {},
        commit: async () => {},
        rollback: async () => {},
        release: () => {}
      }),
      end: async () => {
        try { db.close(); } catch (_) {}
      }
    };
  } catch (sqliteErr) {
    console.warn('[Database] SQLite init failed, falling back to JSON data pool:', sqliteErr.message);
    return createInMemoryFallbackPool();
  }
}

async function initDatabase() {
  if (process.env.DB_DRIVER === 'sqlite') {
    activePool = createSqlitePool();
    console.log('[Database] Using SQLite database (configured by DB_DRIVER=sqlite).');
    return activePool;
  }

  // Attempt MySQL connection with generous 15 second timeout for shared hosting
  const poolConfig = {
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : '',
    database: process.env.DB_NAME || 'om_thadkar_db',
    waitForConnections: true,
    connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT || '10', 10),
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000,
    connectTimeout: 15000, // 15 seconds
    charset: 'utf8mb4'
  };

  if (process.env.DB_SOCKET_PATH) {
    poolConfig.socketPath = process.env.DB_SOCKET_PATH;
  } else {
    poolConfig.host = process.env.DB_HOST || '127.0.0.1';
    poolConfig.port = parseInt(process.env.DB_PORT || '3306', 10);
  }

  try {
    const mysqlPool = mysql.createPool(poolConfig);
    const conn = await mysqlPool.getConnection();
    console.log(`[Database] Connected successfully to MySQL (${poolConfig.database})`);
    conn.release();
    mysqlPool.driver = 'mysql';
    activePool = mysqlPool;
    return activePool;
  } catch (err) {
    console.warn(`[Database Warning] MySQL connection attempt failed (${err.message}).`);
    activePool = createSqlitePool();
    return activePool;
  }
}

initPromise = initDatabase();

const poolProxy = {
  async query(sql, params) {
    if (!activePool) await initPromise;
    return activePool.query(sql, params);
  },
  async execute(sql, params) {
    if (!activePool) await initPromise;
    return activePool.execute(sql, params);
  },
  async getConnection() {
    if (!activePool) await initPromise;
    return activePool.getConnection();
  },
  async end() {
    if (!activePool) await initPromise;
    return activePool.end();
  },
  get driver() {
    return activePool ? activePool.driver : 'initializing';
  }
};

module.exports = poolProxy;
