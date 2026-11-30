const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');

const frontendPages = [
  'frontend/pages/index.html',
  'frontend/pages/about.html',
  'frontend/pages/contact.html',
  'frontend/pages/gallery.html',
  'frontend/pages/exhibition.html'
];

const adminPages = [
  'admin/pages/index.html',
  'admin/pages/login.html',
  'admin/pages/gallery.html',
  'admin/pages/exhibitions.html',
  'admin/pages/enquiries.html',
  'admin/pages/settings.html'
];

const robotoLinkFrontend = `  <!-- Google Fonts: Roboto & Cinzel -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Roboto:ital,wght@0,300;0,400;0,500;0,700;0,900;1,300;1,400;1,500;1,700&family=Cinzel:wght@400;500;600;700&display=swap" rel="stylesheet">`;

const robotoLinkAdmin = `  <!-- Google Fonts: Roboto & Cinzel -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Roboto:ital,wght@0,300;0,400;0,500;0,700;0,900;1,300;1,400;1,500;1,700&family=Cinzel:wght@400;600&display=swap" rel="stylesheet">`;

// 1. Update Frontend Pages
frontendPages.forEach(fp => {
  const fullPath = path.join(rootDir, fp);
  let html = fs.readFileSync(fullPath, 'utf8');

  // Replace font preconnect & link
  html = html.replace(
    /(?:<!--.*?Google Fonts.*?-->\s*)?<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">[\s\S]*?<link[^>]*href="https:\/\/fonts\.googleapis\.com\/css2\?[^"]*"[^>]*>/,
    robotoLinkFrontend
  );

  // Update footer copyright to wrap Om Thadkar in font-om-thadkar
  html = html.replace(
    /(<p class="mb-0" data-setting="footer_copyright">)\s*© 2026 Om Thadkar\. All rights reserved\. Designed &amp; Developed by <a href="https:\/\/www\.techleaper\.com" target="_blank" rel="noopener noreferrer">TechLeaper<\/a>\.\s*(<\/p>)/g,
    `$1\n          © 2026 <span class="font-om-thadkar">Om Thadkar</span>. All rights reserved. Designed &amp; Developed by <a href="https://www.techleaper.com" target="_blank" rel="noopener noreferrer">TechLeaper</a>.\n        $2`
  );

  // In index.html specific elements
  if (fp.includes('index.html')) {
    html = html.replace(
      /<h1 class="hero-main-title" data-setting="hero_heading">Om Thadkar<\/h1>/,
      `<h1 class="hero-main-title font-om-thadkar" data-setting="hero_heading">Om Thadkar</h1>`
    );
    html = html.replace(
      /<h5 class="font-display mb-1 text-uppercase" data-setting="artist_name">Om Thadkar<\/h5>/,
      `<h5 class="font-display font-om-thadkar mb-1 text-uppercase" data-setting="artist_name">Om Thadkar</h5>`
    );
  }

  // In about.html specific elements
  if (fp.includes('about.html')) {
    html = html.replace(
      /<h1 class="section-title mb-3">About Om Thadkar<\/h1>/,
      `<h1 class="section-title mb-3">About <span class="font-om-thadkar">Om Thadkar</span></h1>`
    );
    html = html.replace(
      /<h5 class="font-display mb-1 text-uppercase text-white" data-setting="artist_name">Om Thadkar<\/h5>/,
      `<h5 class="font-display font-om-thadkar mb-1 text-uppercase text-white" data-setting="artist_name">Om Thadkar</h5>`
    );
  }

  fs.writeFileSync(fullPath, html, 'utf8');
  console.log('Updated font links and Om Thadkar classes in', fp);
});

// 2. Update Admin Pages
adminPages.forEach(ap => {
  const fullPath = path.join(rootDir, ap);
  let html = fs.readFileSync(fullPath, 'utf8');

  html = html.replace(
    /(?:<!--.*?Google Fonts.*?-->\s*)?<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">[\s\S]*?<link[^>]*href="https:\/\/fonts\.googleapis\.com\/css2\?[^"]*"[^>]*>/,
    robotoLinkAdmin
  );

  fs.writeFileSync(fullPath, html, 'utf8');
  console.log('Updated font links in', ap);
});

// 3. Update SQLite Database setting for footer_copyright
const { DatabaseSync } = require('node:sqlite');
const dbPath = path.join(rootDir, 'database', 'om_thadkar.sqlite');
const db = new DatabaseSync(dbPath);
const newFooter = '© 2026 <span class="font-om-thadkar">Om Thadkar</span>. All rights reserved. Designed & Developed by <a href="https://www.techleaper.com" target="_blank" rel="noopener noreferrer">TechLeaper</a>.';
db.prepare("UPDATE website_settings SET setting_value = ? WHERE setting_key = 'footer_copyright'").run(newFooter);
console.log('Updated footer_copyright in SQLite database.');

// 4. Update backend/data/catalogue_fallback.json
const fallbackPath = path.join(rootDir, 'backend', 'data', 'catalogue_fallback.json');
const fallbackData = JSON.parse(fs.readFileSync(fallbackPath, 'utf8'));
const fSet = fallbackData.website_settings.find(s => s.setting_key === 'footer_copyright');
if (fSet) {
  fSet.setting_value = newFooter;
  fs.writeFileSync(fallbackPath, JSON.stringify(fallbackData, null, 2), 'utf8');
  console.log('Updated footer_copyright in catalogue_fallback.json');
}

// 5. Update frontend/js/main.js to also ensure data-setting="artist_name" and data-setting="hero_heading" get font-om-thadkar
const mainJsPath = path.join(rootDir, 'frontend', 'js', 'main.js');
let mainJs = fs.readFileSync(mainJsPath, 'utf8');
mainJs = mainJs.replace(
  /if \(s\.artist_name\) \{[\s\S]*?document\.querySelectorAll\('\[data-setting="artist_name"\]'\)\.forEach\(el => \{[\s\S]*?el\.textContent = s\.artist_name;\s*\}\);\s*\}/,
  `if (s.artist_name) {\n    document.querySelectorAll('[data-setting="artist_name"]').forEach(el => {\n      el.textContent = s.artist_name;\n      el.classList.add('font-om-thadkar');\n    });\n  }`
);
mainJs = mainJs.replace(
  /if \(s\.hero_heading\) \{[\s\S]*?document\.querySelectorAll\('\[data-setting="hero_heading"\]'\)\.forEach\(el => \{[\s\S]*?el\.textContent = s\.hero_heading;\s*\}\);\s*\}/,
  `if (s.hero_heading) {\n    document.querySelectorAll('[data-setting="hero_heading"]').forEach(el => {\n      el.textContent = s.hero_heading;\n      el.classList.add('font-om-thadkar');\n    });\n  }`
);
fs.writeFileSync(mainJsPath, mainJs, 'utf8');
console.log('Updated frontend/js/main.js for dynamic font-om-thadkar setting assignment.');

