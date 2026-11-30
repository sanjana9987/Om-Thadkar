const fs = require('fs');
const http = require('http');

async function testAdminToLiveWebsite() {
  console.log('=== TEST: ADMIN UPDATE -> LIVE WEBSITE REFLECTION ===\n');

  // 1. Authenticate as Admin
  const loginRes = await fetch('http://localhost:5001/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'admin123' })
  }).then(r => r.json());

  console.log('1. Admin Login:', loginRes.success ? 'SUCCESS' : 'FAILED');
  const token = loginRes.token;

  // 2. Target record: ID 160
  const testTitle = 'The Devotion';
  console.log('2. Updating Artwork ID 160 to title:', testTitle);

  const updateRes = await fetch('http://localhost:5001/api/artworks/160', {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      title: testTitle,
      dimensions: '36" x 48"',
      medium: 'Charcoal Pencils on White Paper',
      year: 2020,
      is_featured: 1,
      is_visible: 1
    })
  }).then(r => r.json());

  console.log('   Admin Save Response:', updateRes.success, updateRes.artwork?.title);
  if (!updateRes.success) throw new Error('Admin update failed!');

  // 3. Verify in MySQL Database directly
  const db = require('../backend/config/db');
  const [rows] = await db.query('SELECT id, title, updated_at FROM artworks WHERE id = 160');
  console.log('3. Database Verification (Direct SQL):', rows[0]);
  if (rows[0].title !== testTitle) throw new Error('Database does not have the updated title!');

  // 4. Verify in Public API
  const pubRes = await fetch('http://localhost:5001/api/artworks?t=' + Date.now()).then(r => r.json());
  const foundInPub = pubRes.artworks.find(a => a.id === 160);
  console.log('4. Public API GET /api/artworks:', foundInPub ? foundInPub.title : 'NOT FOUND');
  if (!foundInPub || foundInPub.title !== testTitle) throw new Error('Public API does not return updated title!');

  // 5. Verify on Live Homepage via Chrome
  console.log('\n5. Verifying Live Website Rendering in Chrome (Homepage)...');
  const { execSync } = require('child_process');
  execSync('"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" --headless=new --disable-gpu --dump-dom "http://localhost:5001/" > scratch\\test_rendered_home.html');
  const homeDom = fs.readFileSync('scratch/test_rendered_home.html', 'utf8');
  const homeMatches = homeDom.includes(testTitle);
  console.log('   Homepage rendered updated title in browser DOM:', homeMatches);

  // 6. Verify on Live Gallery Page via Chrome
  console.log('\n6. Verifying Live Website Rendering in Chrome (Gallery Page)...');
  execSync('"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" --headless=new --disable-gpu --dump-dom "http://localhost:5001/gallery" > scratch\\test_rendered_gallery.html');
  const galleryDom = fs.readFileSync('scratch/test_rendered_gallery.html', 'utf8');
  const galleryMatches = galleryDom.includes(testTitle);
  console.log('   Gallery page rendered updated title in browser DOM:', galleryMatches);

  if (homeMatches && galleryMatches) {
    console.log('\n?? SUCCESS: The admin panel change reflected 100% on both the live homepage and live gallery page in the browser!');
  } else {
    throw new Error('Rendered DOM check failed! homeMatches=' + homeMatches + ', galleryMatches=' + galleryMatches);
  }

  process.exit(0);
}

testAdminToLiveWebsite().catch(err => {
  console.error('\n? ERROR:', err.message);
  process.exit(1);
});
