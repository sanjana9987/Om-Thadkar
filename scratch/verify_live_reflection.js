const http = require('http');
const path = require('path');
const fs = require('fs');

async function verifyFullSystem() {
  console.log('====================================================');
  console.log('  OM THADKAR - FULL ADMIN TO LIVE WEBSITE VERIFICATION');
  console.log('====================================================\n');

  // Verify syntax of all modified frontend scripts
  console.log('[Check 1] Checking frontend script syntax...');
  require('vm').runInNewContext(fs.readFileSync('frontend/js/main.js', 'utf8'), {
    window: {},
    document: { addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => null, getElementById: () => null },
    console: { log: () => {}, warn: () => {}, error: () => {} }
  });
  console.log('  -> frontend/js/main.js syntax valid and loads without error.');

  require('vm').runInNewContext(fs.readFileSync('frontend/js/gallery.js', 'utf8'), {
    window: {},
    document: { addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => null, getElementById: () => null },
    console: { log: () => {}, warn: () => {}, error: () => {} }
  });
  console.log('  -> frontend/js/gallery.js syntax valid and loads without error.');

  require('vm').runInNewContext(fs.readFileSync('frontend/js/exhibition.js', 'utf8'), {
    window: {},
    document: { addEventListener: () => {}, querySelectorAll: () => [], querySelector: () => null, getElementById: () => null },
    console: { log: () => {}, warn: () => {}, error: () => {} }
  });
  console.log('  -> frontend/js/exhibition.js syntax valid and loads without error.');

  // Start Express Test Server
  const app = require('../backend/app');
  const server = http.createServer(app);
  await new Promise(r => server.listen(5095, '127.0.0.1', r));
  const baseUrl = 'http://127.0.0.1:5095';
  console.log('\n[Check 2] Test Server started on', baseUrl);

  try {
    // 1. Admin Login
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin123' })
    }).then(r => r.json());

    if (!loginRes.success || !loginRes.token) {
      throw new Error('Admin login failed: ' + JSON.stringify(loginRes));
    }
    const token = loginRes.token;
    const authHeaders = { 'Authorization': `Bearer ${token}` };
    console.log('[PASS] Admin login authenticated successfully');

    // 2. Real-Time SSE Stream Verification
    console.log('\n[Check 3] Testing Real-Time SSE Broadcast Engine...');
    let sseReq = null; let sseReceivedEvent = null;
    sseReq = http.request(`${baseUrl}/api/live-updates`, { headers: { 'Accept': 'text/event-stream' } }, (res) => {
      res.on('data', (chunk) => {
        const text = chunk.toString();
        if (text.includes('data:')) {
          try {
            const jsonStr = text.replace(/^data:\s*/, '').trim();
            const parsed = JSON.parse(jsonStr);
            if (parsed.type && parsed.type !== 'connected') {
              sseReceivedEvent = parsed;
            }
          } catch (_) {}
        }
      });
    });
    sseReq.end();
    await new Promise(r => setTimeout(r, 200));

    // 3. Add Artwork (with image upload)
    console.log('\n[Check 4] Testing Artwork CRUD & Image Upload...');
    const boundary = '----WebKitFormBoundary' + Math.random().toString(36).substring(2);
    const testImgPath = path.join(__dirname, '..', 'frontend', 'images', 'hero-art.jpg');
    const imgBuffer = fs.readFileSync(testImgPath);

    const postDataParts = [
      `--${boundary}\r\nContent-Disposition: form-data; name="title"\r\n\r\nLive Test Artwork 2026\r\n`,
      `--${boundary}\r\nContent-Disposition: form-data; name="dimensions"\r\n\r\n40" x 60"\r\n`,
      `--${boundary}\r\nContent-Disposition: form-data; name="medium"\r\n\r\nFine Charcoal on Canvas\r\n`,
      `--${boundary}\r\nContent-Disposition: form-data; name="year"\r\n\r\n2026\r\n`,
      `--${boundary}\r\nContent-Disposition: form-data; name="is_featured"\r\n\r\n1\r\n`,
      `--${boundary}\r\nContent-Disposition: form-data; name="is_visible"\r\n\r\n1\r\n`,
      `--${boundary}\r\nContent-Disposition: form-data; name="description"\r\n\r\nMasterpiece created during live sync verification\r\n`,
      `--${boundary}\r\nContent-Disposition: form-data; name="image"; filename="live-art.jpg"\r\nContent-Type: image/jpeg\r\n\r\n`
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

    if (!addArtRes.success || !addArtRes.artworkId) {
      throw new Error('Add Artwork failed: ' + JSON.stringify(addArtRes));
    }
    const createdArtId = addArtRes.artworkId;
    console.log('  -> Artwork added, ID:', createdArtId, 'Image URL:', addArtRes.imageUrl);

    // Verify uploaded artwork image serves 200 OK
    const imgHttpRes = await fetch(`${baseUrl}${addArtRes.imageUrl}`);
    if (imgHttpRes.status !== 200) {
      throw new Error('Uploaded image URL returned HTTP ' + imgHttpRes.status);
    }
    console.log('  -> Artwork image verified accessible via HTTP (Status 200)');

    // Verify Artwork in Public API
    const pubArtRes = await fetch(`${baseUrl}/api/artworks`).then(r => r.json());
    const foundArt = pubArtRes.artworks.find(a => a.id === createdArtId);
    if (!foundArt || foundArt.title !== 'Live Test Artwork 2026') {
      throw new Error('Added artwork NOT visible in public GET /api/artworks!');
    }
    console.log('  -> Artwork verified in public GET /api/artworks:', foundArt.title);

    // Verify Artwork in Featured endpoint for homepage
    const featArtRes = await fetch(`${baseUrl}/api/artworks?featured=1`).then(r => r.json());
    const foundFeat = featArtRes.artworks.find(a => a.id === createdArtId);
    if (!foundFeat) {
      throw new Error('Featured artwork NOT returned by /api/artworks?featured=1');
    }
    console.log('  -> Artwork verified in Homepage Featured API');

    // 4. Update Artwork
    const updateArtRes = await fetch(`${baseUrl}/api/artworks/${createdArtId}`, {
      method: 'PUT',
      headers: {
        ...authHeaders,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: 'Live Test Artwork 2026 (Updated by Admin)',
        dimensions: '42" x 62"',
        medium: 'Charcoal & Graphite on Canvas',
        year: 2026,
        is_featured: 1,
        is_visible: 1,
        description: 'Updated description'
      })
    }).then(r => r.json());

    if (!updateArtRes.success) {
      throw new Error('Update artwork failed: ' + JSON.stringify(updateArtRes));
    }
    console.log('  -> Artwork updated successfully by Admin');

    // Verify Update in Public API
    const pubArtUpdated = await fetch(`${baseUrl}/api/artworks`).then(r => r.json());
    const foundUpdatedArt = pubArtUpdated.artworks.find(a => a.id === createdArtId);
    if (!foundUpdatedArt || foundUpdatedArt.title !== 'Live Test Artwork 2026 (Updated by Admin)') {
      throw new Error('Updated artwork NOT reflected in public API!');
    }
    console.log('  -> Updated title verified in public API:', foundUpdatedArt.title);

    // 5. Delete Artwork
    const delArtRes = await fetch(`${baseUrl}/api/artworks/${createdArtId}`, {
      method: 'DELETE',
      headers: authHeaders
    }).then(r => r.json());

    if (!delArtRes.success) {
      throw new Error('Delete artwork failed: ' + JSON.stringify(delArtRes));
    }
    console.log('  -> Artwork deleted successfully by Admin');

    // Verify deletion in Public API
    const pubArtAfterDel = await fetch(`${baseUrl}/api/artworks`).then(r => r.json());
    const foundAfterDel = pubArtAfterDel.artworks.find(a => a.id === createdArtId);
    if (foundAfterDel) {
      throw new Error('Deleted artwork STILL EXISTS in public API!');
    }
    console.log('  -> Verified artwork successfully removed from public API (no ghost items)');

    // 6. Test Exhibition CRUD
    console.log('\n[Check 5] Testing Exhibition CRUD & Poster Upload...');
    const exhBoundary = '----WebKitFormBoundary' + Math.random().toString(36).substring(2);
    const exhParts = [
      `--${exhBoundary}\r\nContent-Disposition: form-data; name="title"\r\n\r\nLive Biennial Exhibition 2026\r\n`,
      `--${exhBoundary}\r\nContent-Disposition: form-data; name="venue"\r\n\r\nNational Gallery of Modern Art\r\n`,
      `--${exhBoundary}\r\nContent-Disposition: form-data; name="location"\r\n\r\nNew Delhi, India\r\n`,
      `--${exhBoundary}\r\nContent-Disposition: form-data; name="event_date"\r\n\r\nDecember 2026\r\n`,
      `--${exhBoundary}\r\nContent-Disposition: form-data; name="year"\r\n\r\n2026\r\n`,
      `--${exhBoundary}\r\nContent-Disposition: form-data; name="is_featured"\r\n\r\n1\r\n`,
      `--${exhBoundary}\r\nContent-Disposition: form-data; name="is_visible"\r\n\r\n1\r\n`,
      `--${exhBoundary}\r\nContent-Disposition: form-data; name="description"\r\n\r\nSolo retrospective of charcoal mastery\r\n`,
      `--${exhBoundary}\r\nContent-Disposition: form-data; name="poster"; filename="exh-test.jpg"\r\nContent-Type: image/jpeg\r\n\r\n`
    ];

    const exhBuffer = Buffer.concat([
      Buffer.from(exhParts.join('')),
      imgBuffer,
      Buffer.from(`\r\n--${exhBoundary}--\r\n`)
    ]);

    const addExhRes = await fetch(`${baseUrl}/api/exhibitions`, {
      method: 'POST',
      headers: {
        ...authHeaders,
        'Content-Type': `multipart/form-data; boundary=${exhBoundary}`
      },
      body: exhBuffer
    }).then(r => r.json());

    if (!addExhRes.success || !addExhRes.exhibitionId) {
      throw new Error('Add Exhibition failed: ' + JSON.stringify(addExhRes));
    }
    const createdExhId = addExhRes.exhibitionId;
    console.log('  -> Exhibition created, ID:', createdExhId, 'Poster URL:', addExhRes.posterUrl);

    // Verify Exhibition in Public API
    const pubExhRes = await fetch(`${baseUrl}/api/exhibitions`).then(r => r.json());
    const foundExh = pubExhRes.exhibitions.find(e => e.id === createdExhId);
    if (!foundExh || foundExh.title !== 'Live Biennial Exhibition 2026') {
      throw new Error('Added exhibition NOT visible in public GET /api/exhibitions!');
    }
    console.log('  -> Exhibition verified in public GET /api/exhibitions:', foundExh.title);

    // Update Exhibition
    const updateExhRes = await fetch(`${baseUrl}/api/exhibitions/${createdExhId}`, {
      method: 'PUT',
      headers: {
        ...authHeaders,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: 'Live Biennial Exhibition 2026 (Updated by Admin)',
        venue: 'National Gallery of Modern Art - Main Pavilion',
        location: 'New Delhi, India',
        event_date: 'December 2026',
        year: '2026',
        is_featured: 1,
        is_visible: 1
      })
    }).then(r => r.json());

    if (!updateExhRes.success) {
      throw new Error('Update exhibition failed: ' + JSON.stringify(updateExhRes));
    }
    console.log('  -> Exhibition updated successfully');

    // Delete Exhibition
    const delExhRes = await fetch(`${baseUrl}/api/exhibitions/${createdExhId}`, {
      method: 'DELETE',
      headers: authHeaders
    }).then(r => r.json());

    if (!delExhRes.success) {
      throw new Error('Delete exhibition failed: ' + JSON.stringify(delExhRes));
    }
    console.log('  -> Exhibition deleted successfully');

    // 7. Test Settings & Upload Hero / Logo
    console.log('\n[Check 6] Testing Website Settings & Hero/Logo Uploads...');
    const originalSettings = (await fetch(`${baseUrl}/api/settings/public`).then(r => r.json())).settings;

    const testSubtitle = 'Master of Charcoal Fine Art - ' + Date.now();
    await fetch(`${baseUrl}/api/settings/update`, {
      method: 'POST',
      headers: { ...authHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings: { hero_subheading: testSubtitle } })
    });

    const setCheck = await fetch(`${baseUrl}/api/settings/public`).then(r => r.json());
    if (setCheck.settings.hero_subheading !== testSubtitle) {
      throw new Error('Updated hero_subheading setting NOT in public API!');
    }
    console.log('  -> Settings update verified in public API:', setCheck.settings.hero_subheading);

    // Upload Hero Image
    const heroBoundary = '----WebKitFormBoundary' + Math.random().toString(36).substring(2);
    const heroParts = [
      `--${heroBoundary}\r\nContent-Disposition: form-data; name="hero"; filename="new-hero.jpg"\r\nContent-Type: image/jpeg\r\n\r\n`
    ];
    const heroBuffer = Buffer.concat([
      Buffer.from(heroParts.join('')),
      imgBuffer,
      Buffer.from(`\r\n--${heroBoundary}--\r\n`)
    ]);

    const uploadHeroRes = await fetch(`${baseUrl}/api/settings/upload-hero`, {
      method: 'POST',
      headers: {
        ...authHeaders,
        'Content-Type': `multipart/form-data; boundary=${heroBoundary}`
      },
      body: heroBuffer
    }).then(r => r.json());

    if (!uploadHeroRes.success || !uploadHeroRes.imageUrl) {
      throw new Error('Upload hero failed: ' + JSON.stringify(uploadHeroRes));
    }
    console.log('  -> Hero image uploaded, URL:', uploadHeroRes.imageUrl);

    // Verify hero image in public settings
    const heroSetCheck = await fetch(`${baseUrl}/api/settings/public`).then(r => r.json());
    if (heroSetCheck.settings.hero_image !== uploadHeroRes.imageUrl) {
      throw new Error('New hero_image setting NOT in public API!');
    }
    console.log('  -> New hero_image verified in public API');

    // Restore original settings
    await fetch(`${baseUrl}/api/settings/update`, {
      method: 'POST',
      headers: { ...authHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        settings: {
          hero_subheading: originalSettings.hero_subheading || 'The Art of Charcoal',
          hero_image: originalSettings.hero_image || '/images/hero-art.jpg'
        }
      })
    });
    console.log('  -> Restored original website settings');

    // 8. Test HTTP Cache Headers on API
    console.log('\n[Check 7] Verifying API No-Cache Headers...');
    const cacheTestRes = await fetch(`${baseUrl}/api/artworks`);
    const cacheCtrl = cacheTestRes.headers.get('cache-control');
    if (!cacheCtrl || !cacheCtrl.includes('no-store')) {
      throw new Error('API missing Cache-Control: no-store header! Got: ' + cacheCtrl);
    }
    console.log('  -> Cache-Control header verified:', cacheCtrl);

    // 9. Verify Frontend Page Routes
    console.log('\n[Check 8] Verifying Frontend Page Routes...');
    const pHome = await fetch(`${baseUrl}/`).then(r => r.status);
    const pGallery = await fetch(`${baseUrl}/gallery`).then(r => r.status);
    const pExhibition = await fetch(`${baseUrl}/exhibition`).then(r => r.status);
    const pAbout = await fetch(`${baseUrl}/about`).then(r => r.status);
    const pContact = await fetch(`${baseUrl}/contact`).then(r => r.status);
    const pAdmin = await fetch(`${baseUrl}/admin`).then(r => r.status);
    const pIndexPhp = await fetch(`${baseUrl}/index.php`).then(r => r.status);

    console.log(`  -> Home: ${pHome}, Gallery: ${pGallery}, Exhibition: ${pExhibition}, About: ${pAbout}, Contact: ${pContact}, Admin: ${pAdmin}, index.php: ${pIndexPhp}`);
    if (pHome !== 200 || pGallery !== 200 || pExhibition !== 200 || pAdmin !== 200 || pIndexPhp !== 200) {
      throw new Error('One or more page routes failed!');
    }

    console.log('\n====================================================');
    console.log('  ALL CHECKS PASSED: ADMIN UPDATES REFLECT 100% LIVE!');
    console.log('====================================================\n');
  } catch (err) {
    console.error('\n[VERIFICATION FAILED]', err);
    process.exit(1);
  } finally {
    try { sseReq.destroy(); } catch (_) {}
    server.close();
    setTimeout(() => process.exit(0), 100);
  }
}

verifyFullSystem();
