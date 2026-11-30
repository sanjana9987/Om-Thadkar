const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

const dbPath = path.resolve(__dirname, 'om_thadkar.sqlite');

function initSQLite() {
  console.log(`[SQLite Init] Initializing database at ${dbPath}...`);
  const db = new DatabaseSync(dbPath);

  // Enable foreign keys and WAL mode
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA journal_mode = WAL;');

  // 1. Table: admins
  db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      full_name TEXT DEFAULT 'Om Thadkar',
      role TEXT DEFAULT 'admin',
      last_login DATETIME DEFAULT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 2. Table: artwork_categories
  db.exec(`
    CREATE TABLE IF NOT EXISTS artwork_categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT DEFAULT NULL,
      display_order INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 3. Table: artworks
  db.exec(`
    CREATE TABLE IF NOT EXISTS artworks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      dimensions TEXT NOT NULL,
      medium TEXT NOT NULL,
      year INTEGER NOT NULL,
      category_id INTEGER DEFAULT NULL,
      image_url TEXT NOT NULL,
      thumbnail_url TEXT DEFAULT NULL,
      description TEXT DEFAULT NULL,
      display_order INTEGER DEFAULT 0,
      is_featured INTEGER DEFAULT 0,
      is_visible INTEGER DEFAULT 1,
      views_count INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES artwork_categories (id) ON DELETE SET NULL ON UPDATE CASCADE
    );
  `);

  // 4. Table: contact_messages
  db.exec(`
    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT DEFAULT NULL,
      subject TEXT DEFAULT NULL,
      message TEXT NOT NULL,
      artwork_id INTEGER DEFAULT NULL,
      is_read INTEGER DEFAULT 0,
      notes TEXT DEFAULT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (artwork_id) REFERENCES artworks (id) ON DELETE SET NULL ON UPDATE CASCADE
    );
  `);

  // 5. Table: exhibition_categories
  db.exec(`
    CREATE TABLE IF NOT EXISTS exhibition_categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 6. Table: exhibitions
  db.exec(`
    CREATE TABLE IF NOT EXISTS exhibitions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      venue TEXT NOT NULL,
      location TEXT NOT NULL,
      event_date TEXT NOT NULL,
      year TEXT NOT NULL,
      category_id INTEGER DEFAULT NULL,
      poster_url TEXT DEFAULT NULL,
      description TEXT DEFAULT NULL,
      is_featured INTEGER DEFAULT 0,
      is_visible INTEGER DEFAULT 1,
      display_order INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES exhibition_categories (id) ON DELETE SET NULL ON UPDATE CASCADE
    );
  `);

  // 7. Table: website_settings
  db.exec(`
    CREATE TABLE IF NOT EXISTS website_settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      setting_key TEXT NOT NULL UNIQUE,
      setting_value TEXT NOT NULL,
      setting_group TEXT DEFAULT 'general',
      description TEXT DEFAULT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Data Seeding from user dump
  console.log('[SQLite Init] Seeding admins...');
  const insertAdmin = db.prepare(`
    INSERT INTO admins (id, username, email, password_hash, full_name, role, last_login, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      username=excluded.username,
      email=excluded.email,
      password_hash=excluded.password_hash,
      full_name=excluded.full_name,
      role=excluded.role,
      last_login=excluded.last_login,
      updated_at=excluded.updated_at;
  `);
  insertAdmin.run(
    1,
    'admin',
    'info@omthadkarart.com',
    '$2a$10$CHOiWw16Fr7SzrGcJNvwXe3/8oHinYehqONbVUHTzsdqLh6hn7fYS',
    'Om Thadkar',
    'admin',
    '2026-11-20 11:26:28',
    '2026-11-18 07:07:34',
    '2026-11-20 05:56:28'
  );

  console.log('[SQLite Init] Seeding artwork categories...');
  const insertArtCat = db.prepare(`
    INSERT INTO artwork_categories (id, name, slug, description, display_order, is_active, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name=excluded.name,
      slug=excluded.slug,
      description=excluded.description,
      display_order=excluded.display_order,
      is_active=excluded.is_active,
      updated_at=excluded.updated_at;
  `);

  const artCategories = [
    [1, 'Spiritual & Divine', 'spiritual-divine', 'Devotional charcoal studies capturing profound faith, sacred tranquility, and cultural spirituality.', 1, 1, '2026-11-18 07:07:34', '2026-11-18 07:07:34'],
    [2, 'Wild Spirit & Equine', 'wild-spirit-equine', 'Explosive charcoal depictions of stallion power, muscular motion, and untamed kinetic energy.', 2, 1, '2026-11-18 07:07:34', '2026-11-18 07:07:34'],
    [3, 'Music & Expression', 'music-expression', 'Rhythmic explorations of sound, classical heritage instruments, and expressive emotional moods.', 3, 1, '2026-11-18 07:07:34', '2026-11-18 07:07:34'],
    [4, 'Nature & Wildlife', 'nature-wildlife', 'Intimate visual poetry of the natural animal kingdom and timeless earthy textures.', 4, 1, '2026-11-18 07:07:34', '2026-11-18 07:07:34'],
    [5, 'Series & Horizons', 'series-horizons', 'Panoramic mountain horizons, multi-panel compositions, and conceptual spectrum studies.', 5, 1, '2026-11-18 07:07:34', '2026-11-18 07:07:34']
  ];
  for (const cat of artCategories) {
    insertArtCat.run(...cat);
  }

  console.log('[SQLite Init] Seeding artworks...');
  const insertArtwork = db.prepare(`
    INSERT INTO artworks (id, title, slug, dimensions, medium, year, category_id, image_url, thumbnail_url, description, display_order, is_featured, is_visible, views_count, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title=excluded.title,
      slug=excluded.slug,
      dimensions=excluded.dimensions,
      medium=excluded.medium,
      year=excluded.year,
      category_id=excluded.category_id,
      image_url=excluded.image_url,
      thumbnail_url=excluded.thumbnail_url,
      description=excluded.description,
      display_order=excluded.display_order,
      is_featured=excluded.is_featured,
      is_visible=excluded.is_visible,
      views_count=excluded.views_count,
      updated_at=excluded.updated_at;
  `);

  const artworks = [
    [1, 'The Devotion', 'the-devotion-2020', '36" x 48"', 'Charcoal Pencils on White Paper', 2020, 1, '/uploads/artworks/the-devotion-2020.jpg', null, 'A magnificent devotional composition capturing saintly piety and deep emotional reverence with delicate charcoal light play.', 1, 1, 1, 3, '2026-11-18 07:07:34', '2026-11-20 05:16:46'],
    [2, 'Naad', 'naad-2017', '45" x 40"', 'Charcoal Pencils on White Paper', 2017, 3, '/uploads/artworks/naad-2017.jpg', null, 'The primordial resonance of rhythm and devotion rendered through delicate strokes of charcoal and graphite.', 2, 0, 1, 0, '2026-11-18 07:07:34', '2026-11-18 07:07:34'],
    [3, 'Naaz', 'naaz-2019', '36\" x 48\"', 'Charcoal Pencils on White Paper', 2019, 3, '/uploads/artworks/naaz-2019.jpg', null, 'Graceful aesthetic poise capturing the pride and melodious poise of classical classical performing art.', 3, 1, 1, 0, '2026-11-18 07:07:34', '2026-11-18 07:07:34'],
    [4, 'Grace', 'grace-2022', '44\" x 34\"', 'Charcoal Pencils on White Paper', 2022, 2, '/uploads/artworks/grace-2022.jpg', null, 'Subtle elegance combined with equine strength, exhibiting refined shading, anatomy, and gentle paper illumination.', 4, 1, 1, 0, '2026-11-18 07:07:34', '2026-11-18 07:07:34'],
    [5, 'Mighty Rush', 'mighty-rush-2025', '36\" x 48\"', 'Charcoal Pencils on Linen Canvas', 2025, 2, '/uploads/artworks/mighty-rush-2025.png', null, 'Breathtaking dynamism on linen canvas, showcasing charging stallions emerging from atmospheric charcoal smoke.', 5, 1, 1, 0, '2026-11-18 07:07:34', '2026-11-18 07:07:34'],
    [6, 'Euphonic', 'euphonic-2022', '36\" x 48\"', 'Charcoal Pencils on White Paper', 2022, 3, '/uploads/artworks/euphonic-2022.jpg', null, 'Visual harmony translating the sweetness of sound and instrumental resonance onto crisp white archival paper.', 6, 0, 1, 1, '2026-11-18 07:07:34', '2026-11-18 10:26:06'],
    [7, 'Mauli', 'mauli-2018', '33\" x 27\"', 'Charcoal Pencils on White Paper', 2018, 1, '/uploads/artworks/mauli-2018.jpg', null, 'Vithoba devotee icon depicting the profound Warkari pilgrimage spirit and boundless spiritual surrender.', 7, 1, 1, 0, '2026-11-18 07:07:34', '2026-11-18 07:07:34'],
    [8, 'The Stallion', 'the-stallion-2023', '36\" x 48\"', 'Charcoal Pencils on White Paper', 2023, 2, '/uploads/artworks/the-stallion-2023.png', null, 'Regal and powerful equine portrait capturing intense eyes, flaring nostrils, and flowing mane in hyper-realism.', 8, 1, 1, 0, '2026-11-18 07:07:34', '2026-11-18 07:07:34'],
    [9, 'The Temptation', 'the-temptation-2024', '18\" x 18\"', 'Charcoal Pencils on White Paper', 2024, 4, '/uploads/artworks/the-temptation-2024.jpg', null, 'Subtle and intriguing wildlife vignette examining instinctive curiosity and intimate textures.', 9, 0, 1, 0, '2026-11-18 07:07:34', '2026-11-18 07:07:34'],
    [10, 'Haze', 'haze-2024', '24\" x 36\"', 'Charcoal Pencils on Linen Canvas', 2024, 4, '/uploads/artworks/haze-2024.jpg', null, 'Dreamlike atmospheric study on linen canvas exploring soft edge control and enigmatic charcoal gradients.', 10, 0, 1, 1, '2026-11-18 07:07:34', '2026-11-18 07:29:05'],
    [11, 'Taal', 'taal-2023', '24\" x 36\"', 'Charcoal Pencils on White Paper', 2023, 3, '/uploads/artworks/taal-2023.png', null, 'The visceral heartbeat of Indian percussion, celebrating the tabla and pakhawaj with intricate textural details.', 11, 1, 1, 0, '2026-11-18 07:07:34', '2026-11-18 07:07:34'],
    [12, 'Vigor', 'vigor-2024', '24\" x 36\"', 'Charcoal Pencils on Linen Canvas', 2024, 2, '/uploads/artworks/vigor-2024.png', null, 'Raw athletic equine vitality captured with energetic charcoal strokes across durable linen weave.', 12, 0, 1, 0, '2026-11-18 07:07:34', '2026-11-18 07:07:34'],
    [13, 'Maharaj', 'maharaj-2020', '36\" x 48\"', 'Charcoal Pencils on White Paper', 2020, 1, '/uploads/artworks/maharaj-2020.jpg', null, 'A majestic and reverent historical tribute capturing regal Maratha valor, wisdom, and compassionate sovereignty.', 13, 1, 1, 0, '2026-11-18 07:07:34', '2026-11-18 07:07:34'],
    [14, 'Shambhu', 'shambhu-2024', '24\" x 36\"', 'Charcoal Pencils on White Paper', 2024, 1, '/uploads/artworks/shambhu-2024.jpg', null, 'The eternal yogic presence of Lord Shiva, radiating cosmic stillness and ascetic majesty in pure charcoal shades.', 14, 1, 1, 0, '2026-11-18 07:07:34', '2026-11-18 07:07:34'],
    [15, 'Gajraaj', 'gajraaj-2024', '40\" x 50\"', 'Charcoal Pencils on Linen Canvas', 2024, 4, '/uploads/artworks/gajraaj-2024.jpg', null, 'Monumental scale portrait of an elephant, emphasizing the weathered wrinkles of wisdom and gentle strength.', 15, 1, 1, 0, '2026-11-18 07:07:34', '2026-11-18 07:07:34'],
    [16, 'Spirit Unbound', 'spirit-unbound-2025', '36\" x 36\"', 'Charcoal Pencils on Linen Canvas', 2025, 2, '/uploads/artworks/spirit-unbound-2025.jpg', null, 'A transcendent ode to absolute freedom, featuring an unbridled horse galloping across ethereal charcoal mist.', 16, 1, 1, 0, '2026-11-18 07:07:34', '2026-11-18 07:07:34'],
    [17, 'The Diamond Spectrum', 'the-diamond-spectrum-2019', '24\" x 36\" each', 'Charcoal Pencils on White Paper', 2019, 5, '/uploads/artworks/the-diamond-spectrum-2019.jpg', null, 'An ambitious multi-panel six-part charcoal series exploring light refractions, geometric facets, and tonal continuum.', 17, 1, 1, 0, '2026-11-18 07:07:34', '2026-11-18 07:07:34']
  ];
  for (const art of artworks) {
    insertArtwork.run(...art);
  }

  console.log('[SQLite Init] Seeding contact messages...');
  const insertContact = db.prepare(`
    INSERT INTO contact_messages (id, name, email, phone, subject, message, artwork_id, is_read, notes, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name=excluded.name,
      email=excluded.email,
      phone=excluded.phone,
      subject=excluded.subject,
      message=excluded.message,
      artwork_id=excluded.artwork_id,
      is_read=excluded.is_read,
      notes=excluded.notes,
      updated_at=excluded.updated_at;
  `);

  const contactMessages = [
    [1, 'Vikramaditya Singhania', 'vikram.singhania@artinvest.in', '+91 9820123456', 'Acquisition Inquiry for Mighty Rush (2025)', 'Dear Om Thadkar, I attended your exhibit at India Art Festival Mumbai and was deeply moved by Mighty Rush. I would like to inquire about its availability and acquisition terms for our private gallery collection.', null, 1, null, '2026-11-18 07:07:35', '2026-11-18 07:32:59'],
    [2, 'Aarti Deshmukh', 'aarti.deshmukh@architectsstudio.com', '+91 9823055443', 'Bespoke Charcoal Commission for Luxury Penthouse', 'Hello Om, we are designing a modern monochrome residence in Worli, Mumbai and would love to commission a bespoke 60\" x 40\" equine charcoal drawing on linen canvas. Please let us know your current commission schedule.', null, 1, null, '2026-11-18 07:07:35', '2026-11-18 07:33:01'],
    [3, 'Julian Henderson', 'julian.henderson@dubaiartgroup.ae', '+971 50 123 4567', 'World Art Dubai 2027 Curation Invitation', 'Greetings Om, following your splendid participation in World Art Dubai 2022, we would be delighted to invite you for a prime solo booth showcase in the upcoming contemporary realism wing.', null, 1, null, '2026-11-18 07:07:35', '2026-11-18 07:33:02'],
    [4, 'Test Collector', 'collector@test.com', '+91 9999999999', 'Inquiry for Mighty Rush', 'Testing contact submission from automated test script.', null, 0, null, '2026-11-18 07:19:32', '2026-11-20 05:41:49'],
    [5, 'Verification Test', 'test@example.com', null, 'Test Ping', 'Automated test inquiry', null, 0, null, '2026-11-18 08:20:06', '2026-11-18 08:20:06'],
    [6, 'Vikramaditya Singhania', 'vikram.singhania@artinvest.in', '+91 9820123456', 'Acquisition Inquiry for Mighty Rush (2025)', 'Dear Om Thadkar, I attended your exhibit at India Art Festival Mumbai and was deeply moved by Mighty Rush. I would like to inquire about its availability and acquisition terms for our private gallery collection.', null, 0, null, '2026-11-19 07:31:08', '2026-11-19 07:31:08'],
    [7, 'Aarti Deshmukh', 'aarti.deshmukh@architectsstudio.com', '+91 9823055443', 'Bespoke Charcoal Commission for Luxury Penthouse', 'Hello Om, we are designing a modern monochrome residence in Worli, Mumbai and would love to commission a bespoke 60\" x 40\" equine charcoal drawing on linen canvas. Please let us know your current commission schedule.', null, 0, null, '2026-11-19 07:31:08', '2026-11-20 05:25:34'],
    [8, 'Julian Henderson', 'julian.henderson@dubaiartgroup.ae', '+971 50 123 4567', 'World Art Dubai 2027 Curation Invitation', 'Greetings Om, following your splendid participation in World Art Dubai 2022, we would be delighted to invite you for a prime solo booth showcase in the upcoming contemporary realism wing.', null, 0, null, '2026-11-19 07:31:08', '2026-11-20 05:40:38'],
    [9, 'Vikramaditya Singhania', 'vikram.singhania@artinvest.in', '+91 9820123456', 'Acquisition Inquiry for Mighty Rush (2025)', 'Dear Om Thadkar, I attended your exhibit at India Art Festival Mumbai and was deeply moved by Mighty Rush. I would like to inquire about its availability and acquisition terms for our private gallery collection.', null, 0, null, '2026-11-20 05:15:10', '2026-11-20 05:37:19'],
    [10, 'Aarti Deshmukh', 'aarti.deshmukh@architectsstudio.com', '+91 9823055443', 'Bespoke Charcoal Commission for Luxury Penthouse', 'Hello Om, we are designing a modern monochrome residence in Worli, Mumbai and would love to commission a bespoke 60\" x 40\" equine charcoal drawing on linen canvas. Please let us know your current commission schedule.', null, 0, null, '2026-11-20 05:15:10', '2026-11-20 05:25:25'],
    [11, 'Julian Henderson', 'julian.henderson@dubaiartgroup.ae', '+971 50 123 4567', 'World Art Dubai 2027 Curation Invitation', 'Greetings Om, following your splendid participation in World Art Dubai 2022, we would be delighted to invite you for a prime solo booth showcase in the upcoming contemporary realism wing.', null, 0, null, '2026-11-20 05:15:10', '2026-11-20 05:41:04'],
    [12, 'Sanjana Navale', 'sanjanananavale28absoft@gmail.com', '1234567890', 'hii', 'hii', null, 0, null, '2026-11-20 06:17:27', '2026-11-20 06:17:27']
  ];
  for (const msg of contactMessages) {
    insertContact.run(...msg);
  }

  console.log('[SQLite Init] Seeding exhibition categories...');
  const insertExhCat = db.prepare(`
    INSERT INTO exhibition_categories (id, name, slug, created_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name=excluded.name,
      slug=excluded.slug;
  `);

  const exhCategories = [
    [1, 'International', 'international', '2026-11-18 07:07:34'],
    [2, 'National Art Fair', 'national-art-fair', '2026-11-18 07:07:34'],
    [3, 'Art Fair', 'art-fair', '2026-11-18 07:07:34'],
    [4, 'Gallery Solo/Group', 'gallery-solo-group', '2026-11-18 07:07:34'],
    [5, 'Regional & Heritage', 'regional-heritage', '2026-11-18 07:07:34'],
    [6, 'Corporate & Hospitality', 'corporate-hospitality', '2026-11-18 07:07:34'],
    [7, 'State Exhibition', 'state-exhibition', '2026-11-18 07:07:34']
  ];
  for (const cat of exhCategories) {
    insertExhCat.run(...cat);
  }

  console.log('[SQLite Init] Seeding exhibitions...');
  const insertExhibition = db.prepare(`
    INSERT INTO exhibitions (id, title, venue, location, event_date, year, category_id, poster_url, description, is_featured, is_visible, display_order, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title=excluded.title,
      venue=excluded.venue,
      location=excluded.location,
      event_date=excluded.event_date,
      year=excluded.year,
      category_id=excluded.category_id,
      poster_url=excluded.poster_url,
      description=excluded.description,
      is_featured=excluded.is_featured,
      is_visible=excluded.is_visible,
      display_order=excluded.display_order,
      updated_at=excluded.updated_at;
  `);

  const exhibitions = [
    [1, 'World Art Dubai', 'Dubai World Trade Centre', 'Dubai, UAE', 'April 2022', '2022', 1, '/uploads/exhibitions/exhibition-world-art-dubai.jpg', 'Featured presentation of contemporary Indian charcoal fine art at World Art Dubai, showcasing equine vitality and grand scale pencil mastery to global collectors.', 1, 1, 1, '2026-11-18 07:07:34', '2026-11-18 07:07:34'],
    [2, 'India Art Festival Mumbai', 'Nehru Centre, Worli', 'Mumbai, India', 'Annual Edition 2018 – 2025', '2018-2025', 2, '/uploads/exhibitions/exhibition-india-art-festival-mumbai.jpg', 'Multi-year flagship solo and curated booth exhibits at the prestigious India Art Festival Mumbai, engaging connoisseurs, patrons, and architects.', 1, 1, 2, '2026-11-18 07:07:34', '2026-11-20 05:17:15'],
    [3, 'India Art Festival Delhi', 'Thyagaraj Stadium', 'New Delhi, India', 'Annual Edition 2018 – 2025', '2018-2025', 2, '/uploads/exhibitions/exhibition-india-art-festival-delhi.jpg', 'Major national presentation exhibiting large-format charcoal on linen canvas series, drawing art enthusiasts across northern India.', 1, 1, 3, '2026-11-18 07:07:34', '2026-11-18 07:07:34'],
    [4, 'India Art Festival Hyderabad', 'Hitex Exhibition Centre', 'Hyderabad, India', '2024 – 2025', '2024/25', 2, '/uploads/exhibitions/exhibition-india-art-festival-hyderabad.jpg', 'Showcase of spiritual and majestic wildlife charcoal collections at Hyderabad\'s premier contemporary art gathering.', 0, 1, 4, '2026-11-18 07:07:34', '2026-11-18 07:07:34'],
    [5, 'India Art Festival Bengaluru', 'Palace Grounds', 'Bengaluru, India', '2022 – 2024', '2022-2024', 2, '/uploads/exhibitions/exhibition-india-art-festival-bengaluru.jpg', 'Exhibition of dynamic equine compositions and figurative pencil depth in the Silicon Valley of India.', 0, 1, 5, '2026-11-18 07:07:34', '2026-11-18 07:07:34'],
    [6, 'Mumbai Art Fair', 'Nehru Centre, Worli', 'Mumbai, India', '2018 – 2024', '2018-2024', 3, '/uploads/exhibitions/exhibition-mumbai-art-fair.jpg', 'Celebrated annual presence at the Mumbai Art Fair, featuring spiritual iconography, heritage expressions, and archaic charcoal medium revival.', 1, 1, 6, '2026-11-18 07:07:34', '2026-11-18 07:07:34'],
    [7, 'The Haat of Art Mumbai', 'Nesco Exhibition Centre, Goregaon', 'Mumbai, India', 'November 2023', '2023', 3, '/uploads/exhibitions/exhibition-the-haat-of-art-mumbai.jpg', 'Curated selection highlighting rhythm, classical instruments, and melodic soul rendered through hyper-detailed charcoal textures.', 0, 1, 7, '2026-11-18 07:07:35', '2026-11-18 07:07:35'],
    [8, 'Association with Hotel Novotel BKC', 'Hotel Novotel, Bandra Kurla Complex', 'Mumbai, India', '2023', '2023', 6, '/uploads/exhibitions/exhibition-association-with-hotel-novotel-bkc.jpg', 'Exclusive corporate art showcase and luxury lobby gallery collaboration in Mumbai\'s prime business district.', 0, 1, 8, '2026-11-18 07:07:35', '2026-11-18 07:07:35'],
    [9, 'Pandit Bhimsen Joshi Art Gallery', 'Pandit Bhimsen Joshi Kalagram, Aundh', 'Pune, India', '2019', '2019', 4, '/uploads/exhibitions/exhibition-pandit-bhimsen-joshi-art-gallery.jpg', 'Exhibition celebrating musical divinity and Indian classical performing art heritage in Pune\'s cultural center.', 0, 1, 9, '2026-11-18 07:07:35', '2026-11-18 07:07:35'],
    [10, 'Shahu Smarak Bhavan Exhibition', 'Shahu Smarak Bhavan', 'Kolhapur, India', '2019', '2019', 5, '/uploads/exhibitions/exhibition-shahu-smarak-bhavan-exhibition.jpg', 'Special showcase in the historic city of Kolhapur celebrating royal heritage, Maratha legacy, and portraiture.', 0, 1, 10, '2026-11-18 07:07:35', '2026-11-18 07:07:35'],
    [11, 'Balgandharva Art Gallery', 'Balgandharva Rangmandir Complex, JM Road', 'Pune, India', '2018', '2018', 4, '/uploads/exhibitions/exhibition-balgandharva-art-gallery.jpg', 'Renowned exhibition in historic Balgandharva gallery, displaying deep devotion and Saint Tukaram / Vithoba motifs.', 0, 1, 11, '2026-11-18 07:07:35', '2026-11-18 07:07:35'],
    [12, 'Kalavishwa, Raja Ravi Verma Art Gallery', 'Raja Ravi Verma Art Gallery, Ghole Road', 'Pune, India', '2017 – 2018', '2017/18', 4, '/uploads/exhibitions/exhibition-kalavishwa-raja-ravi-verma-art-gallery.jpg', 'Critically acclaimed two-year exhibition series in homage to master Indian realism, presented at Raja Ravi Verma Gallery.', 0, 1, 12, '2026-11-18 07:07:35', '2026-11-18 07:07:35'],
    [13, 'DD Neroy Art Gallery', 'DD Neroy Gallery, Chowpatty', 'Mumbai, India', '2018', '2018', 4, '/uploads/exhibitions/exhibition-dd-neroy-art-gallery.jpg', 'Curated collection of panoramic landscapes and figurative fine art in South Mumbai\'s prestigious arts district.', 0, 1, 13, '2026-11-18 07:07:35', '2026-11-18 07:07:35'],
    [14, 'State Art Gallery Hyderabad', 'Telangana State Art Gallery, Madhapur', 'Hyderabad, India', '2018', '2018', 7, '/uploads/exhibitions/exhibition-state-art-gallery-hyderabad.jpg', 'Prominent state gallery showcase introducing Om Thadkar\'s charcoal fine art to the art community of Hyderabad.', 0, 1, 14, '2026-11-18 07:07:35', '2026-11-18 07:07:35'],
    [15, 'Latur Art Festival', 'Town Hall Cultural Centre', 'Latur, Maharashtra, India', '2012', '2012', 5, '/uploads/exhibitions/exhibition-latur-art-festival.jpg', 'Debut milestone exhibition at the artist\'s birthplace in Latur, marking the genesis of Om Thadkar\'s professional artistic career.', 0, 1, 15, '2026-11-18 07:07:35', '2026-11-18 07:07:35']
  ];
  for (const exh of exhibitions) {
    insertExhibition.run(...exh);
  }

  console.log('[SQLite Init] Seeding website settings...');
  const insertSetting = db.prepare(`
    INSERT INTO website_settings (id, setting_key, setting_value, setting_group, description, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(setting_key) DO UPDATE SET
      setting_value=excluded.setting_value,
      setting_group=excluded.setting_group,
      description=excluded.description,
      updated_at=excluded.updated_at;
  `);

  const settings = [
    [1, 'artist_name', 'Om Thadkar', 'general', 'Official artist name', '2026-11-18 07:07:35', '2026-11-18 07:07:35'],
    [2, 'artist_title', 'Contemporary Charcoal & Graphite Artist', 'general', 'Subtitle / professional title', '2026-11-18 07:07:35', '2026-11-18 07:07:35'],
    [3, 'artist_biography', 'Om Thadkar, a contemporary charcoal artist based in Mumbai. The seed of his artistic journey was planted during his early childhood in Maharashtra, his birthplace. The foundation of friendship that he laid down with his stationery stands strong till date as he has turned his passion for art into his mainstream career. It is his hard work and determination which has brought him where he is today. His passion for art is clearly evident in his work that has been displayed in the exhibitions and has buyers from all over. He has brought back the most archaic art medium of charcoal and graphite. Om aims to translate the beauty that captivates his eyes onto paper / canvas, showcasing it to the world. He meticulously captures even the smallest details and emotions of the subject, crafting visual harmony that delights the eyes.', 'about', 'Full artist biography from catalogue', '2026-11-18 07:07:35', '2026-11-18 07:07:35'],
    [4, 'artist_short_intro', 'Translating the archaic beauty of charcoal and graphite into breathtaking hyper-realistic masterpieces that delight the soul.', 'general', 'Hero short introduction', '2026-11-18 07:07:35', '2026-11-18 07:07:35'],
    [5, 'hero_heading', 'Om Thadkar', 'hero', 'Homepage hero heading', '2026-11-18 07:07:35', '2026-11-18 07:07:35'],
    [6, 'hero_subheading', 'The Art of Charcoal', 'hero', 'Homepage hero subheading', '2026-11-18 07:07:35', '2026-11-18 07:07:35'],
    [7, 'hero_image', '/uploads/hero/hero-art.jpg', 'hero', 'Hero background artwork image', '2026-11-18 07:07:35', '2026-11-18 07:07:35'],
    [8, 'website_logo', '/uploads/logo/om-thadkar-signature-logo.png', 'general', 'Official handwritten signature logo image', '2026-11-18 07:07:35', '2026-11-18 07:07:35'],
    [9, 'artist_portrait', '/images/om-thadkar-portrait.jpg', 'about', 'Artist portrait photo', '2026-11-18 07:07:35', '2026-11-18 07:07:35'],
    [10, 'contact_number', '+91 9922885557', 'contact', 'Official artist contact phone number', '2026-11-18 07:07:35', '2026-11-18 07:07:35'],
    [11, 'contact_email', 'info@omthadkarart.com', 'contact', 'Official artist email address', '2026-11-18 07:07:35', '2026-11-18 07:07:35'],
    [12, 'contact_location', 'Mumbai, Maharashtra, India', 'contact', 'Artist studio location', '2026-11-18 07:07:35', '2026-11-18 07:07:35'],
    [13, 'website_url', 'www.omthadkar.com', 'contact', 'Official website domain', '2026-11-18 07:07:35', '2026-11-18 07:07:35'],
    [14, 'instagram_handle', '@OMTHADKAR_ART', 'social', 'Instagram handle', '2026-11-18 07:07:35', '2026-11-18 07:07:35'],
    [15, 'instagram_url', 'https://www.instagram.com/omthadkar_art/?hl=en', 'social', 'Instagram profile URL', '2026-11-18 07:07:35', '2026-11-18 07:07:35'],
    [16, 'instagram_qr', '/images/instagram-qr.jpg', 'social', 'Instagram QR code image', '2026-11-18 07:07:35', '2026-11-18 07:07:35'],
    [17, 'facebook_url', 'https://www.facebook.com/omthadkarart/', 'social', 'Facebook page URL', '2026-11-18 07:07:35', '2026-11-18 07:07:35'],
    [18, 'linkedin_url', 'https://www.linkedin.com/in/om-thadkar-b63204144/', 'social', 'LinkedIn profile URL', '2026-11-18 07:07:35', '2026-11-18 07:07:35'],
    [21, 'x_url', 'https://x.com/omthadkar_art', 'social', 'X (Twitter) profile URL', '2026-11-20 20:00:00', '2026-11-20 20:00:00'],
    [22, 'whatsapp_number', '+91 9922233551', 'contact', 'Artist WhatsApp contact phone number', '2026-11-22 17:30:00', '2026-11-22 17:30:00'],
    [23, 'whatsapp_url', 'https://wa.me/919922233551', 'contact', 'Artist WhatsApp direct chat link', '2026-11-22 17:30:00', '2026-11-22 17:30:00'],
    [19, 'footer_about', 'Reviving the archaic medium of charcoal and graphite with meticulous emotion, hyper-realistic precision, and visual harmony.', 'footer', 'Footer about snippet', '2026-11-18 07:07:35', '2026-11-18 07:07:35'],
    [20, 'footer_copyright', '© 2026 Om Thadkar. All rights reserved. Designed & Developed by <a href="https://www.techleaper.com" target="_blank" rel="noopener noreferrer">TechLeaper</a>.', 'footer', 'Footer copyright notice', '2026-11-18 07:07:35', '2026-11-18 07:07:35']
  ];
  for (const s of settings) {
    insertSetting.run(...s);
  }

  console.log('[SQLite Init] Database initialized and verified successfully!');
  return db;
}

if (require.main === module) {
  initSQLite();
}

module.exports = { initSQLite, dbPath };

