const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const projectRoot = path.resolve(__dirname, '..');
const sqlitePath = path.join(projectRoot, 'database', 'om_thadkar.sqlite');
const db = new DatabaseSync(sqlitePath);

console.log('1. Updating SQLite database with WhatsApp settings...');
const upsertSetting = db.prepare(`
  INSERT INTO website_settings (setting_key, setting_value, setting_group, description)
  VALUES (?, ?, 'contact', ?)
  ON CONFLICT(setting_key) DO UPDATE SET
    setting_value = excluded.setting_value,
    updated_at = CURRENT_TIMESTAMP
`);

upsertSetting.run('whatsapp_number', '+91 9922233551', 'Artist WhatsApp contact phone number');
upsertSetting.run('whatsapp_url', 'https://wa.me/919922233551', 'Artist WhatsApp direct chat link');

console.log('   WhatsApp settings inserted/updated in SQLite.');

// 2. Update frontend/css/style.css with WhatsApp brand styles
console.log('2. Updating frontend/css/style.css...');
const cssPath = path.join(projectRoot, 'frontend', 'css', 'style.css');
let css = fs.readFileSync(cssPath, 'utf8');

if (!css.includes('.social-whatsapp')) {
  const whatsappCss = `
/* WhatsApp Brand Color */
.social-whatsapp,
.social-whatsapp i,
.text-whatsapp {
  color: #25D366 !important;
}

.social-whatsapp:hover {
  color: #128C7E !important;
  transform: translateY(-2px) scale(1.15);
}
`;
  css = css.replace('.footer-social-icon {', whatsappCss + '\n.footer-social-icon {');
  fs.writeFileSync(cssPath, css, 'utf8');
  console.log('   Added .social-whatsapp and .text-whatsapp to style.css');
} else {
  console.log('   .social-whatsapp already exists in style.css');
}

// 3. Update frontend/js/main.js
console.log('3. Updating frontend/js/main.js...');
const mainJsPath = path.join(projectRoot, 'frontend', 'js', 'main.js');
let mainJs = fs.readFileSync(mainJsPath, 'utf8');

// Fix contact_email to not overwrite icon
const oldContactEmailJs = `  if (s.contact_email) {
    document.querySelectorAll('[data-setting="contact_email"]').forEach(el => {
      el.textContent = s.contact_email;
      if (el.tagName === 'A') el.href = \`mailto:\${s.contact_email}\`;
    });
  }`;

const newContactEmailJs = `  if (s.contact_email) {
    document.querySelectorAll('[data-setting="contact_email"]').forEach(el => {
      if (el.classList.contains('footer-social-icon') || el.classList.contains('social-email') || el.querySelector('i')) {
        if (el.tagName === 'A') el.href = \`mailto:\${s.contact_email}\`;
      } else {
        el.textContent = s.contact_email;
        if (el.tagName === 'A') el.href = \`mailto:\${s.contact_email}\`;
      }
    });
  }

  if (s.whatsapp_url) {
    document.querySelectorAll('[data-setting="whatsapp_url"]').forEach(el => {
      if (el.tagName === 'A') el.href = s.whatsapp_url;
    });
  }

  if (s.whatsapp_number) {
    document.querySelectorAll('[data-setting="whatsapp_number"]').forEach(el => {
      el.textContent = s.whatsapp_number;
      if (el.tagName === 'A') el.href = s.whatsapp_url || \`https://wa.me/\${s.whatsapp_number.replace(/\\D/g, '')}\`;
    });
  }`;

if (mainJs.includes(oldContactEmailJs)) {
  mainJs = mainJs.replace(oldContactEmailJs, newContactEmailJs);
  fs.writeFileSync(mainJsPath, mainJs, 'utf8');
  console.log('   Updated contact_email & added whatsapp handlers in main.js');
} else {
  console.log('   main.js already updated or pattern differs');
}

// 4. Update HTML pages
console.log('4. Updating footer in all HTML pages...');

// Helper to update index.html, contact.html, gallery.html, exhibition.html
function updateStandardFooter(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');

  // Add WhatsApp icon after Instagram icon if not present
  const oldSocialBlock = `<a href="https://www.instagram.com/omthadkar_art/?hl=en" target="_blank" rel="noopener" class="footer-social-icon social-instagram fs-5" title="Instagram" data-setting="instagram_url">
              <i class="fa-brands fa-instagram"></i>
            </a>`;
  const newSocialBlock = `<a href="https://www.instagram.com/omthadkar_art/?hl=en" target="_blank" rel="noopener" class="footer-social-icon social-instagram fs-5" title="Instagram" data-setting="instagram_url">
              <i class="fa-brands fa-instagram"></i>
            </a>
            <a href="https://wa.me/919922233551" target="_blank" rel="noopener" class="footer-social-icon social-whatsapp fs-5" title="WhatsApp" data-setting="whatsapp_url">
              <i class="fa-brands fa-whatsapp"></i>
            </a>`;

  if (html.includes(oldSocialBlock) && !html.includes('whatsapp_url')) {
    html = html.replace(oldSocialBlock, newSocialBlock);
  }

  // Ensure email icon does not have data-setting="contact_email" so it is never overwritten
  html = html.replace(
    /class="footer-social-icon social-email fs-5" title="Email" data-setting="contact_email"/g,
    'class="footer-social-icon social-email fs-5" title="Email"'
  );

  // Replace email line in Studio Direct with WhatsApp
  // Pattern 1: index.html
  html = html.replace(
    /<p class="small text-silver mb-2">\s*<i class="fa-regular fa-envelope me-2 text-white"><\/i>\s*<a href="mailto:info@omthadkarart\.com" class="text-white text-decoration-none"\s*data-setting="contact_email">info@omthadkarart\.com<\/a>\s*<\/p>/,
    `<p class="small text-silver mb-2">
            <i class="fa-brands fa-whatsapp me-2 text-whatsapp"></i>
            <a href="https://wa.me/919922233551" target="_blank" rel="noopener" class="text-silver text-decoration-none" data-setting="whatsapp_number">+91 9922233551</a>
          </p>`
  );

  // Pattern 2: gallery, exhibition, contact
  html = html.replace(
    /<p class="small text-silver mb-2">\s*<i class="fa-regular fa-envelope me-2 text-white"><\/i>\s*<a href="mailto:info@omthadkarart\.com" class="text-(?:silver|white) text-decoration-none" data-setting="contact_email">info@omthadkarart\.com<\/a>\s*<\/p>/,
    `<p class="small text-silver mb-2">
            <i class="fa-brands fa-whatsapp me-2 text-whatsapp"></i> 
            <a href="https://wa.me/919922233551" target="_blank" rel="noopener" class="text-silver text-decoration-none" data-setting="whatsapp_number">+91 9922233551</a>
          </p>`
  );

  fs.writeFileSync(filePath, html, 'utf8');
  console.log(`   Updated: ${path.basename(filePath)}`);
}

updateStandardFooter(path.join(projectRoot, 'frontend', 'pages', 'index.html'));
updateStandardFooter(path.join(projectRoot, 'frontend', 'pages', 'contact.html'));
updateStandardFooter(path.join(projectRoot, 'frontend', 'pages', 'gallery.html'));
updateStandardFooter(path.join(projectRoot, 'frontend', 'pages', 'exhibition.html'));

// Update about.html
const aboutPath = path.join(projectRoot, 'frontend', 'pages', 'about.html');
let aboutHtml = fs.readFileSync(aboutPath, 'utf8');

const oldAboutSocial = `<a href="https://www.instagram.com/omthadkar_art/?hl=en" target="_blank" rel="noopener" class="footer-social-icon social-instagram fs-5" title="Instagram" data-setting="instagram_url">
              <i class="fa-brands fa-instagram"></i>
            </a>`;
const newAboutSocial = `<a href="https://www.instagram.com/omthadkar_art/?hl=en" target="_blank" rel="noopener" class="footer-social-icon social-instagram fs-5" title="Instagram" data-setting="instagram_url">
              <i class="fa-brands fa-instagram"></i>
            </a>
            <a href="https://wa.me/919922233551" target="_blank" rel="noopener" class="footer-social-icon social-whatsapp fs-5" title="WhatsApp" data-setting="whatsapp_url">
              <i class="fa-brands fa-whatsapp"></i>
            </a>`;

if (aboutHtml.includes(oldAboutSocial) && !aboutHtml.includes('whatsapp_url')) {
  aboutHtml = aboutHtml.replace(oldAboutSocial, newAboutSocial);
}

aboutHtml = aboutHtml.replace(
  /class="footer-social-icon social-email fs-5" title="Email" data-setting="contact_email"/g,
  'class="footer-social-icon social-email fs-5" title="Email"'
);

// Replace Inquiries email line with WhatsApp in about.html
aboutHtml = aboutHtml.replace(
  /<p class="text-silver small mb-0">\s*<strong>Inquiries:<\/strong><br>\s*<a href="mailto:info@omthadkarart\.com" class="text-silver text-decoration-none" data-setting="contact_email">info@omthadkarart\.com<\/a>\s*<\/p>/,
  `<p class="text-silver small mb-0">
            <strong>WhatsApp:</strong><br>
            <a href="https://wa.me/919922233551" target="_blank" rel="noopener" class="text-silver text-decoration-none" data-setting="whatsapp_number">+91 9922233551</a>
          </p>`
);

fs.writeFileSync(aboutPath, aboutHtml, 'utf8');
console.log('   Updated: about.html');

console.log('ALL FOOTER UPDATES APPLIED SUCCESSFULLY!');

