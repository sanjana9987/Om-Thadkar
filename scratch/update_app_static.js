const fs = require('fs');
let code = fs.readFileSync('backend/app.js', 'utf8');

const oldStatic = `app.use('/css', express.static(path.join(frontendDir, 'css')));
app.use('/js', express.static(path.join(frontendDir, 'js')));
app.use('/assets', express.static(path.join(frontendDir, 'assets')));
app.use('/fonts', express.static(path.join(frontendDir, 'fonts')));

// Admin Static Assets
app.use('/admin/css', express.static(path.join(adminDir, 'css')));
app.use('/admin/js', express.static(path.join(adminDir, 'js')));`;

const newStatic = `const staticNoCache = {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.js') || filePath.endsWith('.css')) {
      res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    }
  }
};
app.use('/css', express.static(path.join(frontendDir, 'css'), staticNoCache));
app.use('/js', express.static(path.join(frontendDir, 'js'), staticNoCache));
app.use('/assets', express.static(path.join(frontendDir, 'assets')));
app.use('/fonts', express.static(path.join(frontendDir, 'fonts')));

// Admin Static Assets
app.use('/admin/css', express.static(path.join(adminDir, 'css'), staticNoCache));
app.use('/admin/js', express.static(path.join(adminDir, 'js'), staticNoCache));`;

if (code.includes("app.use('/css', express.static(path.join(frontendDir, 'css')));")) {
  code = code.replace(oldStatic, newStatic);
  fs.writeFileSync('backend/app.js', code, 'utf8');
  console.log('Static no-cache headers added to backend/app.js');
} else {
  console.log('Pattern not matched');
}
