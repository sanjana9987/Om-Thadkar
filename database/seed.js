const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const DB_CONFIG = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'om_thadkar_db',
  multipleStatements: true
};

async function seedDatabase() {
  console.log('Checking database connection at', DB_CONFIG.host, '...');
  
  let mysqlAvailable = false;
  let conn;

  try {
    const rootConn = await mysql.createConnection({
      host: DB_CONFIG.host,
      port: DB_CONFIG.port,
      user: DB_CONFIG.user,
      password: DB_CONFIG.password,
      connectTimeout: 2000,
      multipleStatements: true
    });
    await rootConn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_CONFIG.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    await rootConn.end();
    conn = await mysql.createConnection(DB_CONFIG);
    mysqlAvailable = true;
    console.log('[MySQL] Connected to MySQL successfully. Applying schema and seed data...');
  } catch (err) {
    console.warn(`[MySQL Warning] Could not connect to MySQL: ${err.message}`);
    console.log('[Database] Falling back to SQLite seeding via database/init_sqlite.js...');
    const { initSQLite } = require('./init_sqlite');
    initSQLite();
    console.log('✅ SQLite database successfully seeded from official dump.');
    return;
  }

  try {
    // 1. Run Schema
    console.log('Applying schema...');
    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
    await conn.query(schemaSql);
    console.log('Schema applied successfully.');

    // 2. Default Admin
    const defaultUser = process.env.ADMIN_DEFAULT_USER || 'admin';
    const defaultPass = process.env.ADMIN_DEFAULT_PASS || 'admin123';
    const defaultEmail = process.env.ADMIN_DEFAULT_EMAIL || 'info@omthadkarart.com';
    const salt = await bcrypt.genSalt(10);
    const passHash = await bcrypt.hash(defaultPass, salt);

    await conn.query(
      `INSERT INTO admins (username, email, password_hash, full_name, role)
       VALUES (?, ?, ?, 'Om Thadkar', 'admin')
       ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), full_name = VALUES(full_name);`,
      [defaultUser, defaultEmail, passHash]
    );
    console.log(`Default admin created: ${defaultUser} / ${defaultPass}`);

    // 3. Artwork Categories
    const categories = [
      { name: 'Spiritual & Divine', slug: 'spiritual-divine', desc: 'Devotional charcoal studies capturing profound faith, sacred tranquility, and cultural spirituality.', order: 1 },
      { name: 'Wild Spirit & Equine', slug: 'wild-spirit-equine', desc: 'Explosive charcoal depictions of stallion power, muscular motion, and untamed kinetic energy.', order: 2 },
      { name: 'Music & Expression', slug: 'music-expression', desc: 'Rhythmic explorations of sound, classical heritage instruments, and expressive emotional moods.', order: 3 },
      { name: 'Nature & Wildlife', slug: 'nature-wildlife', desc: 'Intimate visual poetry of the natural animal kingdom and timeless earthy textures.', order: 4 },
      { name: 'Series & Horizons', slug: 'series-horizons', desc: 'Panoramic mountain horizons, multi-panel compositions, and conceptual spectrum studies.', order: 5 }
    ];

    for (const cat of categories) {
      await conn.query(
        `INSERT INTO artwork_categories (name, slug, description, display_order)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE name=VALUES(name), description=VALUES(description), display_order=VALUES(display_order);`,
        [cat.name, cat.slug, cat.desc, cat.order]
      );
    }
    console.log('Artwork categories seeded.');

    // Fetch category id map
    const [catRows] = await conn.query('SELECT id, name FROM artwork_categories');
    const catMap = {};
    catRows.forEach(r => { catMap[r.name] = r.id; });

    // 4. Seed all 17 Artworks from Om Thadkar Catalogue
    const artworks = [
      {
        title: 'The Devotion',
        slug: 'the-devotion-2020',
        dimensions: '36" x 48"',
        medium: 'Charcoal Pencils on White Paper',
        year: 2020,
        category: 'Spiritual & Divine',
        image: '/uploads/artworks/the-devotion-2020.jpg',
        desc: 'A magnificent devotional composition capturing saintly piety and deep emotional reverence with delicate charcoal light play.',
        featured: 1,
        order: 1
      },
      {
        title: 'Naad',
        slug: 'naad-2017',
        dimensions: '45" x 40"',
        medium: 'Charcoal Pencils on White Paper',
        year: 2017,
        category: 'Music & Expression',
        image: '/uploads/artworks/naad-2017.jpg',
        desc: 'The primordial resonance of rhythm and devotion rendered through delicate strokes of charcoal and graphite.',
        featured: 0,
        order: 2
      },
      {
        title: 'Naaz',
        slug: 'naaz-2019',
        dimensions: '36" x 48"',
        medium: 'Charcoal Pencils on White Paper',
        year: 2019,
        category: 'Music & Expression',
        image: '/uploads/artworks/naaz-2019.jpg',
        desc: 'Graceful aesthetic poise capturing the pride and melodious poise of classical classical performing art.',
        featured: 1,
        order: 3
      },
      {
        title: 'Grace',
        slug: 'grace-2022',
        dimensions: '44" x 34"',
        medium: 'Charcoal Pencils on White Paper',
        year: 2022,
        category: 'Wild Spirit & Equine',
        image: '/uploads/artworks/grace-2022.jpg',
        desc: 'Subtle elegance combined with equine strength, exhibiting refined shading, anatomy, and gentle paper illumination.',
        featured: 1,
        order: 4
      },
      {
        title: 'Mighty Rush',
        slug: 'mighty-rush-2025',
        dimensions: '36" x 48"',
        medium: 'Charcoal Pencils on Linen Canvas',
        year: 2025,
        category: 'Wild Spirit & Equine',
        image: '/uploads/artworks/mighty-rush-2025.png',
        desc: 'Breathtaking dynamism on linen canvas, showcasing charging stallions emerging from atmospheric charcoal smoke.',
        featured: 1,
        order: 5
      },
      {
        title: 'Euphonic',
        slug: 'euphonic-2022',
        dimensions: '36" x 48"',
        medium: 'Charcoal Pencils on White Paper',
        year: 2022,
        category: 'Music & Expression',
        image: '/uploads/artworks/euphonic-2022.jpg',
        desc: 'Visual harmony translating the sweetness of sound and instrumental resonance onto crisp white archival paper.',
        featured: 0,
        order: 6
      },
      {
        title: 'Mauli',
        slug: 'mauli-2018',
        dimensions: '33" x 27"',
        medium: 'Charcoal Pencils on White Paper',
        year: 2018,
        category: 'Spiritual & Divine',
        image: '/uploads/artworks/mauli-2018.jpg',
        desc: 'Vithoba devotee icon depicting the profound Warkari pilgrimage spirit and boundless spiritual surrender.',
        featured: 1,
        order: 7
      },
      {
        title: 'The Stallion',
        slug: 'the-stallion-2023',
        dimensions: '36" x 48"',
        medium: 'Charcoal Pencils on White Paper',
        year: 2023,
        category: 'Wild Spirit & Equine',
        image: '/uploads/artworks/the-stallion-2023.png',
        desc: 'Regal and powerful equine portrait capturing intense eyes, flaring nostrils, and flowing mane in hyper-realism.',
        featured: 1,
        order: 8
      },
      {
        title: 'The Temptation',
        slug: 'the-temptation-2024',
        dimensions: '18" x 18"',
        medium: 'Charcoal Pencils on White Paper',
        year: 2024,
        category: 'Nature & Wildlife',
        image: '/uploads/artworks/the-temptation-2024.jpg',
        desc: 'Subtle and intriguing wildlife vignette examining instinctive curiosity and intimate textures.',
        featured: 0,
        order: 9
      },
      {
        title: 'Haze',
        slug: 'haze-2024',
        dimensions: '24" x 36"',
        medium: 'Charcoal Pencils on Linen Canvas',
        year: 2024,
        category: 'Nature & Wildlife',
        image: '/uploads/artworks/haze-2024.jpg',
        desc: 'Dreamlike atmospheric study on linen canvas exploring soft edge control and enigmatic charcoal gradients.',
        featured: 0,
        order: 10
      },
      {
        title: 'Taal',
        slug: 'taal-2023',
        dimensions: '24" x 36"',
        medium: 'Charcoal Pencils on White Paper',
        year: 2023,
        category: 'Music & Expression',
        image: '/uploads/artworks/taal-2023.png',
        desc: 'The visceral heartbeat of Indian percussion, celebrating the tabla and pakhawaj with intricate textural details.',
        featured: 1,
        order: 11
      },
      {
        title: 'Vigor',
        slug: 'vigor-2024',
        dimensions: '24" x 36"',
        medium: 'Charcoal Pencils on Linen Canvas',
        year: 2024,
        category: 'Wild Spirit & Equine',
        image: '/uploads/artworks/vigor-2024.png',
        desc: 'Raw athletic equine vitality captured with energetic charcoal strokes across durable linen weave.',
        featured: 0,
        order: 12
      },
      {
        title: 'Maharaj',
        slug: 'maharaj-2020',
        dimensions: '36" x 48"',
        medium: 'Charcoal Pencils on White Paper',
        year: 2020,
        category: 'Spiritual & Divine',
        image: '/uploads/artworks/maharaj-2020.jpg',
        desc: 'A majestic and reverent historical tribute capturing regal Maratha valor, wisdom, and compassionate sovereignty.',
        featured: 1,
        order: 13
      },
      {
        title: 'Shambhu',
        slug: 'shambhu-2024',
        dimensions: '24" x 36"',
        medium: 'Charcoal Pencils on White Paper',
        year: 2024,
        category: 'Spiritual & Divine',
        image: '/uploads/artworks/shambhu-2024.jpg',
        desc: 'The eternal yogic presence of Lord Shiva, radiating cosmic stillness and ascetic majesty in pure charcoal shades.',
        featured: 1,
        order: 14
      },
      {
        title: 'Gajraaj',
        slug: 'gajraaj-2024',
        dimensions: '40" x 50"',
        medium: 'Charcoal Pencils on Linen Canvas',
        year: 2024,
        category: 'Nature & Wildlife',
        image: '/uploads/artworks/gajraaj-2024.jpg',
        desc: 'Monumental scale portrait of an elephant, emphasizing the weathered wrinkles of wisdom and gentle strength.',
        featured: 1,
        order: 15
      },
      {
        title: 'Spirit Unbound',
        slug: 'spirit-unbound-2025',
        dimensions: '36" x 36"',
        medium: 'Charcoal Pencils on Linen Canvas',
        year: 2025,
        category: 'Wild Spirit & Equine',
        image: '/uploads/artworks/spirit-unbound-2025.jpg',
        desc: 'A transcendent ode to absolute freedom, featuring an unbridled horse galloping across ethereal charcoal mist.',
        featured: 1,
        order: 16
      },
      {
        title: 'The Diamond Spectrum',
        slug: 'the-diamond-spectrum-2019',
        dimensions: '24" x 36" each',
        medium: 'Charcoal Pencils on White Paper',
        year: 2019,
        category: 'Series & Horizons',
        image: '/uploads/artworks/the-diamond-spectrum-2019.jpg',
        desc: 'An ambitious multi-panel six-part charcoal series exploring light refractions, geometric facets, and tonal continuum.',
        featured: 1,
        order: 17
      }
    ];

    for (const art of artworks) {
      const catId = catMap[art.category] || null;
      await conn.query(
        `INSERT INTO artworks (title, slug, dimensions, medium, year, category_id, image_url, description, display_order, is_featured, is_visible)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
         ON DUPLICATE KEY UPDATE dimensions=VALUES(dimensions), medium=VALUES(medium), year=VALUES(year), category_id=VALUES(category_id), image_url=VALUES(image_url), description=VALUES(description), display_order=VALUES(display_order), is_featured=VALUES(is_featured);`,
        [art.title, art.slug, art.dimensions, art.medium, art.year, catId, art.image, art.desc, art.order, art.featured]
      );
    }
    console.log(`Seeded ${artworks.length} artworks from Om Thadkar catalogue.`);

    // 5. Exhibition Categories
    const exhCats = [
      { name: 'International', slug: 'international' },
      { name: 'National Art Fair', slug: 'national-art-fair' },
      { name: 'Art Fair', slug: 'art-fair' },
      { name: 'Gallery Solo/Group', slug: 'gallery-solo-group' },
      { name: 'Regional & Heritage', slug: 'regional-heritage' },
      { name: 'Corporate & Hospitality', slug: 'corporate-hospitality' },
      { name: 'State Exhibition', slug: 'state-exhibition' }
    ];

    for (const ec of exhCats) {
      await conn.query(
        `INSERT INTO exhibition_categories (name, slug)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE name=VALUES(name);`,
        [ec.name, ec.slug]
      );
    }

    const [exhCatRows] = await conn.query('SELECT id, name FROM exhibition_categories');
    const exhCatMap = {};
    exhCatRows.forEach(r => { exhCatMap[r.name] = r.id; });

    // 6. Seed all 15 authentic Exhibitions
    const exhibitionsSeedFile = path.join(__dirname, '..', 'exhibitions_seed.json');
    if (fs.existsSync(exhibitionsSeedFile)) {
      const exhibitionsData = JSON.parse(fs.readFileSync(exhibitionsSeedFile, 'utf-8'));
      let order = 1;
      for (const ex of exhibitionsData) {
        const catId = exhCatMap[ex.category] || null;
        await conn.query(
          `INSERT INTO exhibitions (title, venue, location, event_date, year, category_id, poster_url, description, is_featured, is_visible, display_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
           ON DUPLICATE KEY UPDATE venue=VALUES(venue), location=VALUES(location), event_date=VALUES(event_date), year=VALUES(year), category_id=VALUES(category_id), poster_url=VALUES(poster_url), description=VALUES(description), is_featured=VALUES(is_featured), display_order=VALUES(display_order);`,
          [ex.title, ex.venue, ex.location, ex.date_text, ex.year, catId, ex.poster_url, ex.description, ex.featured, order++]
        );
      }
      console.log(`Seeded ${exhibitionsData.length} authentic exhibitions.`);
    }

    // 7. Website Settings
    const bioText = `Om Thadkar, a contemporary charcoal artist based in Mumbai. The seed of his artistic journey was planted during his early childhood in Maharashtra, his birthplace. The foundation of friendship that he laid down with his stationery stands strong till date as he has turned his passion for art into his mainstream career. It is his hard work and determination which has brought him where he is today. His passion for art is clearly evident in his work that has been displayed in the exhibitions and has buyers from all over. He has brought back the most archaic art medium of charcoal and graphite. Om aims to translate the beauty that captivates his eyes onto paper / canvas, showcasing it to the world. He meticulously captures even the smallest details and emotions of the subject, crafting visual harmony that delights the eyes.`;

    const settings = [
      { key: 'artist_name', val: 'Om Thadkar', group: 'general', desc: 'Official artist name' },
      { key: 'artist_title', val: 'Contemporary Charcoal & Graphite Artist', group: 'general', desc: 'Subtitle / professional title' },
      { key: 'artist_biography', val: bioText, group: 'about', desc: 'Full artist biography from catalogue' },
      { key: 'artist_short_intro', val: 'Translating the archaic beauty of charcoal and graphite into breathtaking hyper-realistic masterpieces that delight the soul.', group: 'general', desc: 'Hero short introduction' },
      { key: 'hero_heading', val: 'Om Thadkar', group: 'hero', desc: 'Homepage hero heading' },
      { key: 'hero_subheading', val: 'The Art of Charcoal', group: 'hero', desc: 'Homepage hero subheading' },
      { key: 'hero_image', val: '/uploads/hero/hero-art.jpg', group: 'hero', desc: 'Hero background artwork image' },
      { key: 'website_logo', val: '/uploads/logo/om-thadkar-signature-logo.png', group: 'general', desc: 'Official handwritten signature logo image' },
      { key: 'artist_portrait', val: '/images/om-thadkar-portrait.jpg', group: 'about', desc: 'Artist portrait photo' },
      { key: 'contact_number', val: '+91 9922885557', group: 'contact', desc: 'Official artist contact phone number' },
      { key: 'contact_email', val: 'info@omthadkarart.com', group: 'contact', desc: 'Official artist email address' },
      { key: 'contact_location', val: 'Mumbai, Maharashtra, India', group: 'contact', desc: 'Artist studio location' },
      { key: 'website_url', val: 'www.omthadkar.com', group: 'contact', desc: 'Official website domain' },
      { key: 'instagram_handle', val: '@OMTHADKAR_ART', group: 'social', desc: 'Instagram handle' },
      { key: 'instagram_url', val: 'https://www.instagram.com/omthadkar_art/?hl=en', group: 'social', desc: 'Instagram profile URL' },
      { key: 'instagram_qr', val: '/images/instagram-qr.jpg', group: 'social', desc: 'Instagram QR code image' },
      { key: 'facebook_url', val: 'https://www.facebook.com/omthadkarart/', group: 'social', desc: 'Facebook page URL' },
      { key: 'linkedin_url', val: 'https://www.linkedin.com/in/om-thadkar-b63204144/', group: 'social', desc: 'LinkedIn profile URL' },
      { key: 'x_url', val: 'https://x.com/omthadkar_art', group: 'social', desc: 'X (Twitter) profile URL' },
      { key: 'footer_about', val: 'Reviving the archaic medium of charcoal and graphite with meticulous emotion, hyper-realistic precision, and visual harmony.', group: 'footer', desc: 'Footer about snippet' },
      { key: 'footer_copyright', val: '© 2026 Om Thadkar. All rights reserved. Designed & Developed by <a href="https://www.techleaper.com" target="_blank" rel="noopener noreferrer">TechLeaper</a>.', group: 'footer', desc: 'Footer copyright notice' }
    ];

    for (const s of settings) {
      await conn.query(
        `INSERT INTO website_settings (setting_key, setting_value, setting_group, description)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value), setting_group=VALUES(setting_group), description=VALUES(description);`,
        [s.key, s.val, s.group, s.desc]
      );
    }
    console.log(`Seeded ${settings.length} website settings.`);

    // 8. Sample enquiries for demonstration
    const sampleMessages = [
      {
        name: 'Vikramaditya Singhania',
        email: 'vikram.singhania@artinvest.in',
        phone: '+91 9820123456',
        subject: 'Acquisition Inquiry for Mighty Rush (2025)',
        message: 'Dear Om Thadkar, I attended your exhibit at India Art Festival Mumbai and was deeply moved by Mighty Rush. I would like to inquire about its availability and acquisition terms for our private gallery collection.',
        is_read: 0
      },
      {
        name: 'Aarti Deshmukh',
        email: 'aarti.deshmukh@architectsstudio.com',
        phone: '+91 9823055443',
        subject: 'Bespoke Charcoal Commission for Luxury Penthouse',
        message: 'Hello Om, we are designing a modern monochrome residence in Worli, Mumbai and would love to commission a bespoke 60" x 40" equine charcoal drawing on linen canvas. Please let us know your current commission schedule.',
        is_read: 1
      },
      {
        name: 'Julian Henderson',
        email: 'julian.henderson@dubaiartgroup.ae',
        phone: '+971 50 123 4567',
        subject: 'World Art Dubai 2027 Curation Invitation',
        message: 'Greetings Om, following your splendid participation in World Art Dubai 2022, we would be delighted to invite you for a prime solo booth showcase in the upcoming contemporary realism wing.',
        is_read: 1
      }
    ];

    for (const msg of sampleMessages) {
      await conn.query(
        `INSERT INTO contact_messages (name, email, phone, subject, message, is_read)
         VALUES (?, ?, ?, ?, ?, ?);`,
        [msg.name, msg.email, msg.phone, msg.subject, msg.message, msg.is_read]
      );
    }
    console.log('Sample enquiries seeded.');

    console.log('✅ DATABASE SEEDING COMPLETED SUCCESSFULLY!');
  } catch (err) {
    console.error('Error during database seeding:', err);
    throw err;
  } finally {
    await conn.end();
  }
}

seedDatabase().catch((err) => {
  console.error(err);
  process.exit(1);
});

