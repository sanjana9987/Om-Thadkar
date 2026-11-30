const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');

// 1. Files for cpanel_changed_files_only.zip
const changedFiles = [
  'frontend/css/style.css',
  'frontend/pages/index.html',
  'frontend/pages/about.html',
  'frontend/pages/contact.html',
  'frontend/pages/gallery.html',
  'frontend/pages/exhibition.html',
  'frontend/js/main.js',
  'frontend/js/gallery.js',
  'frontend/js/exhibition.js',
  'admin/css/admin.css',
  'admin/pages/index.html',
  'admin/pages/login.html',
  'admin/pages/gallery.html',
  'admin/pages/exhibitions.html',
  'admin/pages/enquiries.html',
  'admin/pages/settings.html',
  'backend/config/db.js',
  'backend/controllers/artworkController.js',
  'backend/controllers/exhibitionController.js',
  'backend/controllers/settingsController.js',
  'backend/data/catalogue_fallback.json',
  'backend/server.js',
  'package.json',
  'database/cpanel_database.sql',
  'database/om_thadkar_latest_export.sql'
];

// Check all files exist
changedFiles.forEach(f => {
  const p = path.join(rootDir, f);
  if (!fs.existsSync(p)) {
    throw new Error('Missing file: ' + f);
  }
});

// Remove old zip if exists
const changedZip = path.join(rootDir, 'cpanel_changed_files_only.zip');
if (fs.existsSync(changedZip)) fs.unlinkSync(changedZip);

const fullZip = path.join(rootDir, 'deploy_cpanel.zip');
if (fs.existsSync(fullZip)) fs.unlinkSync(fullZip);

console.log('Creating cpanel_changed_files_only.zip...');
// Use zip command with preserve structure
const changedFileList = changedFiles.map(f => `"${f}"`).join(' ');
execSync(`zip -r "${changedZip}" ${changedFileList}`, { cwd: rootDir });
console.log('Created cpanel_changed_files_only.zip:', fs.statSync(changedZip).size, 'bytes');

console.log('Creating deploy_cpanel.zip...');
// Exclude scratch, .git, .DS_Store, test files, old zips
const excludeArgs = [
  '-x "*.git*"',
  '-x "*scratch*"',
  '-x "*.DS_Store"',
  '-x "*cpanel_changed_files_only.zip*"',
  '-x "*deploy_cpanel.zip*"',
  '-x "*temp*"'
].join(' ');

execSync(`zip -r "${fullZip}" . ${excludeArgs}`, { cwd: rootDir });
console.log('Created deploy_cpanel.zip:', fs.statSync(fullZip).size, 'bytes');

console.log('ALL ZIP PACKAGES READY!');
