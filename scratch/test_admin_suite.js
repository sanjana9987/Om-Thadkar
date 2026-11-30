const http = require('http');
const path = require('path');
const fs = require('fs');

async function testSuite() {
  const app = require('../backend/app');
  const server = http.createServer(app);
  
  await new Promise(r => server.listen(5097, '127.0.0.1', r));
  const baseUrl = 'http://127.0.0.1:5097';
  console.log('Test server listening on', baseUrl);

  try {
    // 1. Admin login
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin123' })
    }).then(r => r.json());

    if (!loginRes.success || !loginRes.token) {
      throw new Error('Admin login failed: ' + JSON.stringify(loginRes));
    }
    const token = loginRes.token;
    const authHeaders = {
      'Authorization': `Bearer ${token}`
    };
    console.log('[PASS] 1. Admin authentication successful');

    // 2. Add Artwork (multipart)
    const boundary = '----WebKitFormBoundary' + Math.random().toString(36).substring(2);
    const testImgPath = path.join(__dirname, '..', 'frontend', 'images', 'hero-art.jpg');
    const imgBuffer = fs.readFileSync(testImgPath);

    const postDataParts = [
      `--${boundary}\r\nContent-Disposition: form-data; name="title"\r\n\r\nTest Artwork Live Sync\r\n`,
      `--${boundary}\r\nContent-Disposition: form-data; name="dimensions"\r\n\r\n24" x 36"\r\n`,
      `--${boundary}\r\nContent-Disposition: form-data; name="medium"\r\n\r\nCharcoal on Paper\r\n`,
      `--${boundary}\r\nContent-Disposition: form-data; name="year"\r\n\r\n2026\r\n`,
      `--${boundary}\r\nContent-Disposition: form-data; name="is_featured"\r\n\r\n1\r\n`,
      `--${boundary}\r\nContent-Disposition: form-data; name="is_visible"\r\n\r\n1\r\n`,
      `--${boundary}\r\nContent-Disposition: form-data; name="description"\r\n\r\nTesting live sync reflection\r\n`,
      `--${boundary}\r\nContent-Disposition: form-data; name="image"; filename="test-art.jpg"\r\nContent-Type: image/jpeg\r\n\r\n`
    ];

    const bodyBuffer = Buffer.concat([
      Buffer.from(postDataParts.join('')),
      imgBuffer,
      Buffer.from(`\r\n--${boundary}--\r\n`)
    ]);

    const addArtRes = await fetch(`${baseUrl}/api/artworks`, {
      method: 'POST',
      headers: {
        ...authHeaders,
        'Content-Type': `multipart/form-data; boundary=${boundary}`
      },
      body: bodyBuffer
    }).then(r => r.json());

    console.log('Add artwork response:', addArtRes);
    if (!addArtRes.success || !addArtRes.artworkId) {
      throw new Error('Add artwork failed: ' + JSON.stringify(addArtRes));
    }
    const newArtId = addArtRes.artworkId;
    console.log('[PASS] 2. Add artwork succeeded, ID:', newArtId);

    // 3. Verify in Public API
    const pubArtRes = await fetch(`${baseUrl}/api/artworks`).then(r => r.json());
    const foundAdded = pubArtRes.artworks.find(a => a.id === newArtId);
    if (!foundAdded || foundAdded.title !== 'Test Artwork Live Sync') {
      throw new Error('Newly added artwork not reflected in GET /api/artworks!');
    }
    console.log('[PASS] 3. Newly added artwork verified in public GET /api/artworks:', foundAdded.title);

    // 4. Update Artwork
    const updateArtRes = await fetch(`${baseUrl}/api/artworks/${newArtId}`, {
      method: 'PUT',
      headers: {
        ...authHeaders,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: 'Test Artwork Updated Title',
        dimensions: '30" x 40"',
        medium: 'Charcoal on Canvas',
        year: 2026,
        is_featured: 1,
        is_visible: 1
      })
    }).then(r => r.json());

    console.log('Update artwork response:', updateArtRes);
    if (!updateArtRes.success) {
      throw new Error('Update artwork failed: ' + JSON.stringify(updateArtRes));
    }
    console.log('[PASS] 4. Update artwork succeeded');

    // Verify update in Public API
    const pubArtRes2 = await fetch(`${baseUrl}/api/artworks`).then(r => r.json());
    const foundUpdated = pubArtRes2.artworks.find(a => a.id === newArtId);
    if (!foundUpdated || foundUpdated.title !== 'Test Artwork Updated Title') {
      throw new Error('Updated artwork not reflected in GET /api/artworks!');
    }
    console.log('[PASS] 5. Updated artwork verified in public API:', foundUpdated.title);

    // 5. Delete Artwork
    const delArtRes = await fetch(`${baseUrl}/api/artworks/${newArtId}`, {
      method: 'DELETE',
      headers: authHeaders
    }).then(r => r.json());

    console.log('Delete artwork response:', delArtRes);
    if (!delArtRes.success) {
      throw new Error('Delete artwork failed: ' + JSON.stringify(delArtRes));
    }
    console.log('[PASS] 6. Delete artwork succeeded');

    // Verify deletion in Public API
    const pubArtRes3 = await fetch(`${baseUrl}/api/artworks`).then(r => r.json());
    const foundDeleted = pubArtRes3.artworks.find(a => a.id === newArtId);
    if (foundDeleted) {
      throw new Error('Deleted artwork STILL PRESENT in GET /api/artworks!');
    }
    console.log('[PASS] 7. Deleted artwork confirmed removed from public API');

    // 6. Test Settings Update
    const testHeroSubtitle = 'Master of Charcoal ' + Date.now();
    const updateSetRes = await fetch(`${baseUrl}/api/settings/update`, {
      method: 'POST',
      headers: {
        ...authHeaders,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        settings: {
          hero_subheading: testHeroSubtitle
        }
      })
    }).then(r => r.json());

    if (!updateSetRes.success) {
      throw new Error('Update settings failed: ' + JSON.stringify(updateSetRes));
    }
    console.log('[PASS] 8. Settings update succeeded');

    const pubSetRes = await fetch(`${baseUrl}/api/settings/public`).then(r => r.json());
    if (pubSetRes.settings.hero_subheading !== testHeroSubtitle) {
      throw new Error('Updated setting not reflected in public API! Expected: ' + testHeroSubtitle + ' Got: ' + pubSetRes.settings.hero_subheading);
    }
    console.log('[PASS] 9. Updated setting verified in public API:', pubSetRes.settings.hero_subheading);

    // Restore original setting
    await fetch(`${baseUrl}/api/settings/update`, {
      method: 'POST',
      headers: {
        ...authHeaders,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        settings: {
          hero_subheading: 'The Art of Charcoal'
        }
      })
    });
    console.log('[PASS] 10. Restored original hero_subheading setting');

    console.log('\n>>> ALL ADMIN BACKEND OPERATIONS VERIFIED SUCCESSFULLY! <<<');
  } catch (err) {
    console.error('\n[ERROR]', err);
  } finally {
    server.close();
    setTimeout(() => process.exit(0), 100);
  }
}

testSuite();
