const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const sqlitePath = path.resolve(__dirname, '..', 'database', 'om_thadkar.sqlite');
const db = new DatabaseSync(sqlitePath);

function escapeSqlVal(val) {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') return val.toString();
  if (typeof val === 'boolean') return val ? '1' : '0';
  const s = val.toString()
    .replace(/\\/g, '\\\\')
    .replace(/\0/g, '\\0')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/'/g, "\\'")
    .replace(/"/g, '\\"');
  return `'${s}'`;
}

// Exact 100% MySQL/MariaDB schemas matching the live application data structure
const exactTableSchemas = {
  admins: `CREATE TABLE \`admins\` (
  \`id\` int(11) NOT NULL AUTO_INCREMENT,
  \`username\` varchar(60) NOT NULL,
  \`email\` varchar(120) NOT NULL,
  \`password_hash\` varchar(255) NOT NULL,
  \`full_name\` varchar(100) DEFAULT 'Om Thadkar',
  \`role\` varchar(20) DEFAULT 'admin',
  \`last_login\` datetime DEFAULT NULL,
  \`created_at\` timestamp NOT NULL DEFAULT current_timestamp(),
  \`updated_at\` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`username\` (\`username\`),
  UNIQUE KEY \`email\` (\`email\`),
  KEY \`idx_admins_username\` (\`username\`),
  KEY \`idx_admins_email\` (\`email\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  artwork_categories: `CREATE TABLE \`artwork_categories\` (
  \`id\` int(11) NOT NULL AUTO_INCREMENT,
  \`name\` varchar(100) NOT NULL,
  \`slug\` varchar(120) NOT NULL,
  \`description\` text DEFAULT NULL,
  \`display_order\` int(11) DEFAULT 0,
  \`is_active\` tinyint(1) DEFAULT 1,
  \`created_at\` timestamp NOT NULL DEFAULT current_timestamp(),
  \`updated_at\` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`slug\` (\`slug\`),
  KEY \`idx_artcat_slug\` (\`slug\`),
  KEY \`idx_artcat_order\` (\`display_order\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  artworks: `CREATE TABLE \`artworks\` (
  \`id\` int(11) NOT NULL AUTO_INCREMENT,
  \`title\` varchar(150) NOT NULL,
  \`slug\` varchar(180) NOT NULL,
  \`dimensions\` varchar(100) NOT NULL,
  \`medium\` varchar(150) NOT NULL,
  \`year\` int(11) NOT NULL,
  \`category_id\` int(11) DEFAULT NULL,
  \`image_url\` varchar(255) NOT NULL,
  \`thumbnail_url\` varchar(255) DEFAULT NULL,
  \`description\` text DEFAULT NULL,
  \`display_order\` int(11) DEFAULT 0,
  \`is_featured\` tinyint(1) DEFAULT 0,
  \`is_visible\` tinyint(1) DEFAULT 1,
  \`views_count\` int(11) DEFAULT 0,
  \`created_at\` timestamp NOT NULL DEFAULT current_timestamp(),
  \`updated_at\` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`slug\` (\`slug\`),
  KEY \`idx_artworks_slug\` (\`slug\`),
  KEY \`idx_artworks_featured\` (\`is_featured\`),
  KEY \`idx_artworks_visible\` (\`is_visible\`),
  KEY \`idx_artworks_order\` (\`display_order\`),
  KEY \`idx_artworks_year\` (\`year\`),
  KEY \`fk_artworks_category\` (\`category_id\`),
  CONSTRAINT \`fk_artworks_category\` FOREIGN KEY (\`category_id\`) REFERENCES \`artwork_categories\` (\`id\`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  contact_messages: `CREATE TABLE \`contact_messages\` (
  \`id\` int(11) NOT NULL AUTO_INCREMENT,
  \`name\` varchar(120) NOT NULL,
  \`email\` varchar(120) NOT NULL,
  \`phone\` varchar(40) DEFAULT NULL,
  \`subject\` varchar(200) DEFAULT NULL,
  \`message\` text NOT NULL,
  \`artwork_id\` int(11) DEFAULT NULL,
  \`is_read\` tinyint(1) DEFAULT 0,
  \`notes\` text DEFAULT NULL,
  \`created_at\` timestamp NOT NULL DEFAULT current_timestamp(),
  \`updated_at\` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (\`id\`),
  KEY \`idx_contact_email\` (\`email\`),
  KEY \`idx_contact_read\` (\`is_read\`),
  KEY \`idx_contact_created\` (\`created_at\`),
  KEY \`fk_contact_artwork\` (\`artwork_id\`),
  CONSTRAINT \`fk_contact_artwork\` FOREIGN KEY (\`artwork_id\`) REFERENCES \`artworks\` (\`id\`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  exhibition_categories: `CREATE TABLE \`exhibition_categories\` (
  \`id\` int(11) NOT NULL AUTO_INCREMENT,
  \`name\` varchar(100) NOT NULL,
  \`slug\` varchar(120) NOT NULL,
  \`created_at\` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`slug\` (\`slug\`),
  KEY \`idx_exhcat_slug\` (\`slug\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  exhibitions: `CREATE TABLE \`exhibitions\` (
  \`id\` int(11) NOT NULL AUTO_INCREMENT,
  \`title\` varchar(180) NOT NULL,
  \`venue\` varchar(180) NOT NULL,
  \`location\` varchar(150) NOT NULL,
  \`event_date\` varchar(100) NOT NULL,
  \`year\` varchar(50) NOT NULL,
  \`category_id\` int(11) DEFAULT NULL,
  \`poster_url\` varchar(255) DEFAULT NULL,
  \`description\` text DEFAULT NULL,
  \`is_featured\` tinyint(1) DEFAULT 0,
  \`is_visible\` tinyint(1) DEFAULT 1,
  \`display_order\` int(11) DEFAULT 0,
  \`created_at\` timestamp NOT NULL DEFAULT current_timestamp(),
  \`updated_at\` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (\`id\`),
  KEY \`fk_exhibitions_category\` (\`category_id\`),
  KEY \`idx_exhibitions_year\` (\`year\`),
  KEY \`idx_exhibitions_featured\` (\`is_featured\`),
  KEY \`idx_exhibitions_visible\` (\`is_visible\`),
  KEY \`idx_exhibitions_order\` (\`display_order\`),
  CONSTRAINT \`fk_exhibitions_category\` FOREIGN KEY (\`category_id\`) REFERENCES \`exhibition_categories\` (\`id\`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`,

  website_settings: `CREATE TABLE \`website_settings\` (
  \`id\` int(11) NOT NULL AUTO_INCREMENT,
  \`setting_key\` varchar(80) NOT NULL,
  \`setting_value\` text NOT NULL,
  \`setting_group\` varchar(50) DEFAULT 'general',
  \`description\` varchar(255) DEFAULT NULL,
  \`created_at\` timestamp NOT NULL DEFAULT current_timestamp(),
  \`updated_at\` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`setting_key\` (\`setting_key\`),
  KEY \`idx_settings_key\` (\`setting_key\`),
  KEY \`idx_settings_group\` (\`setting_group\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`
};

const tables = [
  'admins',
  'artwork_categories',
  'artworks',
  'contact_messages',
  'exhibition_categories',
  'exhibitions',
  'website_settings'
];

let sql = `-- ====================================================================
-- OM THADKAR – CONTEMPORARY CHARCOAL ARTIST PORTFOLIO
-- LATEST COMPLETE DATABASE EXPORT (MySQL / MariaDB Compatible)
-- Generated on: ${new Date().toISOString()}
-- ====================================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";
SET FOREIGN_KEY_CHECKS = 0;

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

-- --------------------------------------------------------
-- Safely drop all tables beforehand to prevent column mismatches
-- --------------------------------------------------------
DROP TABLE IF EXISTS \`contact_messages\`;
DROP TABLE IF EXISTS \`exhibitions\`;
DROP TABLE IF EXISTS \`artworks\`;
DROP TABLE IF EXISTS \`exhibition_categories\`;
DROP TABLE IF EXISTS \`artwork_categories\`;
DROP TABLE IF EXISTS \`website_settings\`;
DROP TABLE IF EXISTS \`admins\`;


`;

for (const tableName of tables) {
  sql += `-- --------------------------------------------------------\n`;
  sql += `-- Table: \`${tableName}\`\n`;
  sql += `-- --------------------------------------------------------\n`;
  sql += `DROP TABLE IF EXISTS \`${tableName}\`;\n`;
  sql += `${exactTableSchemas[tableName]}\n\n`;

  const rows = db.prepare(`SELECT * FROM \`${tableName}\``).all();
  if (rows.length > 0) {
    const cols = Object.keys(rows[0]);
    const colList = cols.map(c => `\`${c}\``).join(', ');

    sql += `INSERT INTO \`${tableName}\` (${colList}) VALUES\n`;
    const valRows = rows.map((r, idx) => {
      const vals = cols.map(c => escapeSqlVal(r[c])).join(', ');
      return `(${vals})`;
    });

    sql += valRows.join(',\n') + ';\n\n';
  }
}

sql += `SET FOREIGN_KEY_CHECKS = 1;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
`;

const exportPath1 = path.resolve(__dirname, '..', 'database', 'om_thadkar_latest_export.sql');
const exportPath2 = path.resolve(__dirname, '..', 'database', 'om_thadkar_db.sql');
const exportPath3 = path.resolve(__dirname, '..', 'database', 'cpanel_database.sql');

fs.writeFileSync(exportPath1, sql, 'utf8');
fs.writeFileSync(exportPath2, sql, 'utf8');
fs.writeFileSync(exportPath3, sql, 'utf8');

console.log('Database export generated successfully with exact schemas!');
console.log(' - ' + exportPath1 + ' (' + fs.statSync(exportPath1).size + ' bytes)');
console.log(' - ' + exportPath2 + ' (' + fs.statSync(exportPath2).size + ' bytes)');
console.log(' - ' + exportPath3 + ' (' + fs.statSync(exportPath3).size + ' bytes)');
