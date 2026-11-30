const fs = require('fs');
const path = require('path');

const projectRoot = path.resolve(__dirname, '..');
const cssPath = path.join(projectRoot, 'frontend', 'css', 'style.css');

console.log('1. Fixing frontend/css/style.css...');
let css = fs.readFileSync(cssPath, 'utf8');

// Fix html / body definition
css = css.replace(
  /html \{\s*scroll-behavior: smooth;\s*\}/,
  `html {\n  scroll-behavior: smooth;\n  overflow-x: hidden;\n  max-width: 100%;\n}`
);

// Remove extra closing brace at the bottom if present
css = css.trimEnd();
if (css.endsWith('}\n}') || css.endsWith('}\r\n}') || css.endsWith('}}')) {
  css = css.slice(0, css.lastIndexOf('}'));
}

// Add Mobile Anti-Wobble / Horizontal Overflow Prevention
const antiWobbleCss = `
/* ====================================================================
   MOBILE VIEWPORT & HORIZONTAL OVERFLOW PREVENTION
   Prevents screen from moving or wobbling right-to-left on mobile devices
   ==================================================================== */
html, body {
  overflow-x: hidden !important;
  max-width: 100vw !important;
  width: 100% !important;
  position: relative;
  touch-action: pan-y pinch-zoom; /* Allow only vertical scroll and zoom, no horizontal pan */
}

/* Ensure all media cannot exceed viewport width */
img, svg, video, canvas, audio, iframe, embed, object {
  max-width: 100%;
}

/* Prevent Bootstrap row gutters from breaking past container on mobile screens */
@media (max-width: 768px) {
  body {
    overflow-x: hidden !important;
    position: relative;
  }

  .container,
  .container-fluid {
    padding-left: 1rem !important;
    padding-right: 1rem !important;
    max-width: 100% !important;
    overflow-x: clip;
  }

  /* Cap negative row margins to prevent side overflow */
  .row {
    margin-left: 0 !important;
    margin-right: 0 !important;
  }

  .row.g-5,
  .row.g-4,
  .row.g-3 {
    --bs-gutter-x: 1rem !important;
  }

  .row > * {
    padding-left: 0.5rem !important;
    padding-right: 0.5rem !important;
  }

  /* Hero banner & typography mobile protection */
  .hero-content-banner {
    padding: 3rem 1rem 4rem 1rem !important;
    overflow-x: hidden;
  }

  .hero-subtitle-badge,
  .hero-main-title,
  .section-title,
  .hero-intro-text {
    max-width: 100% !important;
    word-break: break-word;
    overflow-wrap: break-word;
  }

  /* Hero buttons wrap and fit */
  .btn-charcoal-primary,
  .btn-charcoal-outline {
    max-width: 100% !important;
    white-space: normal !important;
    text-align: center;
    padding: 0.75rem 1.4rem !important;
  }

  /* Social icon row wraps neatly */
  .footer-artist .d-flex {
    flex-wrap: wrap !important;
  }
}
`;

css += '\n' + antiWobbleCss;
fs.writeFileSync(cssPath, css, 'utf8');
console.log('   style.css updated with anti-wobble mobile rules.');

// 2. Update HTML pages to ensure footer social icons have flex-wrap
console.log('2. Updating flex-wrap on footer social rows across all HTML pages...');
const htmlPages = [
  'index.html',
  'about.html',
  'contact.html',
  'gallery.html',
  'exhibition.html'
];

htmlPages.forEach(page => {
  const p = path.join(projectRoot, 'frontend', 'pages', page);
  let html = fs.readFileSync(p, 'utf8');
  
  html = html.replace(
    /<div class="d-flex align-items-center gap-3 mt-4">/g,
    '<div class="d-flex flex-wrap align-items-center gap-3 mt-4">'
  );

  fs.writeFileSync(p, html, 'utf8');
  console.log(`   Updated ${page}`);
});

console.log('MOBILE OVERFLOW FIXES COMPLETED!');

