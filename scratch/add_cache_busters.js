const fs = require('fs');
const path = require('path');

const pagesDir = path.resolve('frontend', 'pages');
const pages = ['index.html', 'gallery.html', 'exhibition.html', 'about.html', 'contact.html'];

const v = 'v=20261130_2';

pages.forEach(p => {
  const filePath = path.join(pagesDir, p);
  if (!fs.existsSync(filePath)) return;

  let html = fs.readFileSync(filePath, 'utf8');

  // Replace /js/main.js
  html = html.replace(/src="\/js\/main\.js(\?[^"]*)?"/g, `src="/js/main.js?${v}"`);
  // Replace /js/gallery.js
  html = html.replace(/src="\/js\/gallery\.js(\?[^"]*)?"/g, `src="/js/gallery.js?${v}"`);
  // Replace /js/exhibition.js
  html = html.replace(/src="\/js\/exhibition\.js(\?[^"]*)?"/g, `src="/js/exhibition.js?${v}"`);
  // Replace /js/contact.js
  html = html.replace(/src="\/js\/contact\.js(\?[^"]*)?"/g, `src="/js/contact.js?${v}"`);

  fs.writeFileSync(filePath, html, 'utf8');
  console.log(`Updated cache-buster in ${p}`);
});
