const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');

// 1. UPDATE style.css
const stylePath = path.join(rootDir, 'frontend', 'css', 'style.css');
let styleCss = fs.readFileSync(stylePath, 'utf8');

const targetStyleRule = `/* Big Capital Letters for O, M, and T */
.letter-big {
  font-size: 1.25em !important;
  font-weight: 600 !important;
  display: inline-block;
  line-height: 1;
  vertical-align: -0.01em;
}`;

const replacementStyleRule = `/* 'Om Thadkar' Small-Caps Styling:
   O and T are NOT bold (regular weight 400),
   while letters after O and after T visualize smaller in size (~72% height) */
.hero-main-title,
.artist-name,
.font-om-thadkar,
[data-setting="hero_heading"],
[data-setting="artist_name"],
.navbar-brand-name {
  font-family: var(--font-om-thadkar) !important;
  font-weight: 400 !important;
  letter-spacing: 0.08em;
}

.name-sub,
.font-om-thadkar .name-sub {
  font-size: 0.72em !important;
  letter-spacing: 0.09em;
  font-weight: 400 !important;
  vertical-align: baseline;
  display: inline-block;
  line-height: 1;
}

.letter-big {
  font-size: 1em !important;
  font-weight: 400 !important;
}`;

if (styleCss.includes(targetStyleRule)) {
  styleCss = styleCss.replace(targetStyleRule, replacementStyleRule);
} else {
  // If slightly modified, search by .letter-big
  styleCss = styleCss.replace(
    /\/\* Big Capital Letters[\s\S]*?\.letter-big\s*\{[\s\S]*?\}/,
    replacementStyleRule
  );
}

fs.writeFileSync(stylePath, styleCss, 'utf8');
console.log('Updated style.css with name-sub typography.');

// 2. UPDATE main.js
const mainJsPath = path.join(rootDir, 'frontend', 'js', 'main.js');
let mainJs = fs.readFileSync(mainJsPath, 'utf8');
mainJs = mainJs.replace(
  /function formatOmThadkarHeading\(text\) \{[\s\S]*?return text;\s*\}/,
  `function formatOmThadkarHeading(text) {
  if (!text) return '';
  if (/^om\\s+thadkar$/i.test(text.trim())) {
    return 'O<span class="name-sub">M</span> T<span class="name-sub">HADKAR</span>';
  }
  return text;
}`
);
fs.writeFileSync(mainJsPath, mainJs, 'utf8');
console.log('Updated main.js formatOmThadkarHeading.');

// 3. UPDATE frontend pages
const pages = [
  'frontend/pages/index.html',
  'frontend/pages/about.html',
  'frontend/pages/contact.html',
  'frontend/pages/gallery.html',
  'frontend/pages/exhibition.html'
];

pages.forEach(p => {
  const fp = path.join(rootDir, p);
  let html = fs.readFileSync(fp, 'utf8');

  // Replace hero title in index.html
  html = html.replace(
    /<h1 class="hero-main-title font-om-thadkar"[^>]*>[\s\S]*?<\/h1>/,
    `<h1 class="hero-main-title font-om-thadkar" data-setting="hero_heading">O<span class="name-sub">M</span> T<span class="name-sub">HADKAR</span></h1>`
  );

  // Replace portrait name heading
  html = html.replace(
    /<h5 class="font-display font-om-thadkar mb-1 text-uppercase[^"]*" data-setting="artist_name">[\s\S]*?<\/h5>/g,
    `<h5 class="font-display font-om-thadkar mb-1 text-uppercase text-white" data-setting="artist_name">O<span class="name-sub">M</span> T<span class="name-sub">HADKAR</span></h5>`
  );

  // Replace about.html section title
  html = html.replace(
    /<h1 class="section-title mb-3">About <span class="font-om-thadkar">[\s\S]*?<\/span><\/h1>/,
    `<h1 class="section-title mb-3">About <span class="font-om-thadkar">O<span class="name-sub">M</span> T<span class="name-sub">HADKAR</span></span></h1>`
  );

  // Replace footer copyright
  html = html.replace(
    /<span class="font-om-thadkar">[\s\S]*?<\/span>\.\s*All rights reserved/g,
    `<span class="font-om-thadkar">O<span class="name-sub">M</span> T<span class="name-sub">HADKAR</span></span>. All rights reserved`
  );

  fs.writeFileSync(fp, html, 'utf8');
  console.log('Updated Om Thadkar name-sub styling in', p);
});

// 4. UPDATE SQLite setting
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync(path.join(rootDir, 'database', 'om_thadkar.sqlite'));
const newFooter = '© 2026 <span class="font-om-thadkar">O<span class="name-sub">M</span> T<span class="name-sub">HADKAR</span></span>. All rights reserved. Designed & Developed by <a href="https://www.techleaper.com" target="_blank" rel="noopener noreferrer">TechLeaper</a>.';
db.prepare("UPDATE website_settings SET setting_value = ? WHERE setting_key = 'footer_copyright'").run(newFooter);
console.log('Updated footer_copyright in SQLite.');

// 5. UPDATE catalogue_fallback.json
const fbPath = path.join(rootDir, 'backend', 'data', 'catalogue_fallback.json');
const fb = JSON.parse(fs.readFileSync(fbPath, 'utf8'));
const fSet = fb.website_settings.find(s => s.setting_key === 'footer_copyright');
if (fSet) {
  fSet.setting_value = newFooter;
  fs.writeFileSync(fbPath, JSON.stringify(fb, null, 2), 'utf8');
  console.log('Updated footer_copyright in catalogue_fallback.json.');
}

