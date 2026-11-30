const fs = require('fs');

const sql = fs.readFileSync('database/cpanel_database.sql', 'utf8');

// Match table creation and columns
const createRegex = /CREATE TABLE IF NOT EXISTS `(\w+)` \(([\s\S]*?)\) ENGINE/g;
const insertRegex = /INSERT INTO `(\w+)` \(([\s\S]*?)\) VALUES/g;

const tables = {};
let match;
while ((match = createRegex.exec(sql)) !== null) {
  const tableName = match[1];
  const body = match[2];
  const cols = [];
  body.split('\n').forEach(line => {
    const colMatch = line.trim().match(/^`(\w+)`/);
    if (colMatch) cols.push(colMatch[1]);
  });
  tables[tableName] = cols;
}

let allOk = true;
while ((match = insertRegex.exec(sql)) !== null) {
  const tableName = match[1];
  const cols = match[2].split(',').map(s => s.trim().replace(/`/g, ''));
  const declared = tables[tableName] || [];
  const missing = cols.filter(c => !declared.includes(c));
  if (missing.length > 0) {
    console.error(`MISMATCH in ${tableName}: columns in INSERT but not CREATE:`, missing);
    allOk = false;
  } else {
    console.log(`PASS: Table ${tableName} has all ${cols.length} columns matching.`);
  }
}

if (allOk) {
  console.log('ALL TABLES VALIDATED 100% SUCCESSFULLY!');
}

