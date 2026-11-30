const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');

// 1. UPDATE index.html
const indexPath = path.join(rootDir, 'frontend', 'pages', 'index.html');
let indexHtml = fs.readFileSync(indexPath, 'utf8');

// Update Hero Title
indexHtml = indexHtml.replace(
  /<h1 class="hero-main-title font-om-thadkar" data-setting="hero_heading">[\s\S]*?<\/h1>/,
  `<h1 class="hero-main-title font-om-thadkar" data-setting="hero_heading"><span class="letter-big">O</span><span class="letter-big">M</span> <span class="letter-big">T</span>HADKAR</h1>`
);

// Update Profile Picture in About section:
indexHtml = indexHtml.replace(
  /<h5 class="font-display font-om-thadkar mb-1 text-uppercase" data-setting="artist_name">[\s\S]*?<\/h5>\s*<p class="small text-secondary mb-0">[\s\S]*?<\/p>/,
  `<h5 class="font-display font-om-thadkar mb-1 text-uppercase" data-setting="artist_name"><span class="letter-big">O</span><span class="letter-big">M</span> <span class="letter-big">T</span>HADKAR</h5>\n              <p class="small text-secondary mb-0">Contemporary Charcoal & Graphite Artist</p>`
);

// Update stats 15+ -> 40+, 17+ -> 100+
indexHtml = indexHtml.replace(
  /<div class="stat-number">15\+<\/div>\s*<div class="stat-label">Exhibitions<\/div>/,
  `<div class="stat-number">40+</div>\n                <div class="stat-label">Exhibitions</div>`
);
indexHtml = indexHtml.replace(
  /<div class="stat-number">17\+<\/div>\s*<div class="stat-label">Masterpieces<\/div>/,
  `<div class="stat-number">100+</div>\n                <div class="stat-label">Masterpieces</div>`
);

// Remove year badges from all thumbnails in index.html
indexHtml = indexHtml.replace(/\s*<span class="artwork-badge-year">\d+<\/span>/g, '');

// Extract About section and Selected Artworks section
const aboutMarkerStart = '<!-- ================= ABOUT THE ARTIST SECTION ================= -->';
const aboutMarkerEnd = '<!-- ================= SELECTED ARTWORKS SHOWCASE ================= -->';
const selectedMarkerEnd = '<!-- ================= FEATURED EXHIBITIONS SECTION ================= -->';

const aboutIdx = indexHtml.indexOf(aboutMarkerStart);
const selectedIdx = indexHtml.indexOf(aboutMarkerEnd);
const exhIdx = indexHtml.indexOf(selectedMarkerEnd);

if (aboutIdx !== -1 && selectedIdx !== -1 && exhIdx !== -1) {
  const aboutSection = indexHtml.substring(aboutIdx, selectedIdx).trim();
  const selectedSection = indexHtml.substring(selectedIdx, exhIdx).trim();

  // Re-order: Selected Artworks first, then About the Artist
  indexHtml = indexHtml.substring(0, aboutIdx) +
              selectedSection + '\n\n  ' +
              aboutSection + '\n\n  ' +
              indexHtml.substring(exhIdx);
  console.log('Successfully swapped Selected Artworks above About the Artist in index.html');
} else {
  console.error('Could not locate markers in index.html for section swapping!');
}

fs.writeFileSync(indexPath, indexHtml, 'utf8');
console.log('Updated index.html successfully!');

// 2. UPDATE about.html
const aboutPath = path.join(rootDir, 'frontend', 'pages', 'about.html');
let aboutHtml = fs.readFileSync(aboutPath, 'utf8');

// Profile Picture
aboutHtml = aboutHtml.replace(
  /<h5 class="font-display font-om-thadkar mb-1 text-uppercase text-white" data-setting="artist_name">[\s\S]*?<\/h5>\s*<p class="small text-silver mb-0" data-setting="artist_title">[\s\S]*?<\/p>/,
  `<h5 class="font-display font-om-thadkar mb-1 text-uppercase text-white" data-setting="artist_name"><span class="letter-big">O</span><span class="letter-big">M</span> <span class="letter-big">T</span>HADKAR</h5>\n              <p class="small text-silver mb-0" data-setting="artist_title">Contemporary Charcoal & Graphite Artist</p>`
);

// Stats in about.html: 15+ -> 40+, 17+ -> 100+
aboutHtml = aboutHtml.replace(
  /<div class="stat-number font-display text-white display-5 fw-bold mb-1">15\+<\/div>/,
  `<div class="stat-number font-display text-white display-5 fw-bold mb-1">40+</div>`
);
aboutHtml = aboutHtml.replace(
  /<div class="stat-number font-display text-white display-5 fw-bold mb-1">17\+<\/div>/,
  `<div class="stat-number font-display text-white display-5 fw-bold mb-1">100+</div>`
);

fs.writeFileSync(aboutPath, aboutHtml, 'utf8');
console.log('Updated about.html successfully!');

// 3. UPDATE gallery.html (remove year badges from all pre-rendered cards)
const galleryPath = path.join(rootDir, 'frontend', 'pages', 'gallery.html');
let galleryHtml = fs.readFileSync(galleryPath, 'utf8');
galleryHtml = galleryHtml.replace(/\s*<span class="artwork-badge-year">\d+<\/span>/g, '');
fs.writeFileSync(galleryPath, galleryHtml, 'utf8');
console.log('Updated gallery.html (removed year badges from all thumbnails)!');

// 4. UPDATE frontend/js/gallery.js
const galleryJsPath = path.join(rootDir, 'frontend', 'js', 'gallery.js');
let galleryJs = fs.readFileSync(galleryJsPath, 'utf8');
galleryJs = galleryJs.replace(/\s*<span class="artwork-badge-year">\$\{art\.year\}<\/span>/g, '');
fs.writeFileSync(galleryJsPath, galleryJs, 'utf8');
console.log('Updated frontend/js/gallery.js (removed year badge from template)!');

// 5. UPDATE frontend/js/main.js
const mainJsPath = path.join(rootDir, 'frontend', 'js', 'main.js');
let mainJs = fs.readFileSync(mainJsPath, 'utf8');
mainJs = mainJs.replace(/\s*<span class="artwork-badge-year">\$\{art\.year\}<\/span>/g, '');
fs.writeFileSync(mainJsPath, mainJs, 'utf8');
console.log('Updated frontend/js/main.js (removed year badge from template)!');

// 6. UPDATE scratch/prerender_pages.js
const prerenderScriptPath = path.join(rootDir, 'scratch', 'prerender_pages.js');
let prerenderScript = fs.readFileSync(prerenderScriptPath, 'utf8');
prerenderScript = prerenderScript.replace(/\s*<span class="artwork-badge-year">\$\{art\.year\}<\/span>/g, '');
fs.writeFileSync(prerenderScriptPath, prerenderScript, 'utf8');
console.log('Updated scratch/prerender_pages.js template!');

