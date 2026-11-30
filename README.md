# OM THADKAR – PROFESSIONAL CHARCOAL ARTIST PORTFOLIO WEBSITE

A premium, responsive fine art portfolio website and exhibition management platform created for **Om Thadkar**, a contemporary charcoal and graphite pencil artist based in Mumbai.

Built strictly according to the official artist catalogue monograph and handwritten signature references.

---

## 1. TECHNOLOGY STACK

- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+), Bootstrap 5.3, Font Awesome 6
- **Backend**: Node.js, Express.js
- **Database**: MySQL (via `mysql2/promise` with parameterized queries and connection pooling)
- **Authentication**: JSON Web Tokens (JWT) with bcryptjs password hashing
- **File Management**: Multer multipart upload with mime-type validation

---

## 2. THEME & DESIGN PHILOSOPHY

The visual identity is inspired by charcoal pencil drawings and fine art gallery exhibitions:
- **Palette**: Pure black (`#0a0a0a`), deep charcoal (`#121212`, `#1c1c1c`), graphite grey (`#555555`), silver ash (`#888888`), and archival white paper (`#ffffff`, `#fafafa`).
- **Textures**: Subtle paper grain texture overlay and charcoal dust gradients.
- **Typography**: Official Roman inscription serif **Trajan Pro Regular** (and **Trajan Pro Bold**) applied across the entire website and admin panel for headings, navigation, buttons, titles, and body accents, backed by local high-speed self-hosted WOFF files and CDN fallback.
- **Focus**: Pure monochrome elegance with zero unnecessary colors or playful gradients — ensuring the artwork remains the central hero.

---

## 3. OFFICIAL ARTIST LOGO

- Utilizes the authentic **handwritten Om Thadkar signature** extracted directly from the artist's original masterworks.
- Rendered on a **pure white background** with strict adherence to original proportions and clarity.
- Featured consistently in:
  - The sticky header navigation bar (clickable, redirects to Home).
  - The gallery and footer sections.
  - The artist admin login portal.

---

## 4. PUBLIC WEBSITE ARCHITECTURE

### A. Home Page (`/`)
- **Hero Presentation**: Immediately below the navbar, displays the first artwork from the catalogue (the panoramic mountain charcoal drawing) at full width with the title *"The Art of Charcoal & Pencil"*.
- **Short Introduction**: Overview of Om Thadkar's artistic vision and archaic medium revival.
- **Artist Statement**: Featured quote from the official art monograph.
- **About the Artist**: Features Om Thadkar's portrait photo and biography from the PDF catalogue, alongside career milestone stats (15+ Exhibitions, 17+ Masterpieces, Debut in 2012, Worldwide collectors).
- **Selected Artworks**: Curated grid with interactive modal view and acquisition links.
- **Featured Exhibitions**: Spotlight on international and national shows (World Art Dubai, India Art Festival Mumbai/Delhi).
- **Contact Call-to-Action**: Direct acquisition and studio consultation link.
- **Professional Footer**: Handwritten signature logo on white background, studio direct line (`+91 9922885557`), email (`info@omthadkarart.com`), and Instagram QR code (`@OMTHADKAR_ART`).

### B. About Us Page (`/about` / `/about-us`)
- **Comprehensive Biography**: Om Thadkar's journey from early childhood in Maharashtra, turning his friendship with stationery into an acclaimed contemporary career in Mumbai.
- **Archaic Medium Revival**: The history and resurgence of raw charcoal and graphite; mastering chiaroscuro and micro-textures.
- **Substrates & Longevity**: Archival acid-free paper (300 GSM) and primed Belgian linen canvas.
- **Animated Milestone Statistics**: 15+ Exhibitions, 17+ Masterpieces, 2012 Debut, Global Patrons.
- **Curatorial Pillars**: Deep-dive into the 4 core thematic series (*Wild Spirit & Equine*, *Spiritual & Divine*, *Music & Expression*, *Wildlife & Horizons*).
- **Museum & Collector Standards**: Certificates of Authenticity, UV-filtering conservation framing, and worldwide insured crated transit.

### C. Gallery Page (`/gallery`)
- Displays all **17 original masterpieces** extracted from the PDF catalogue:
  1. *The Devotion* (2020) – 36" x 48" – Charcoal Pencils on White Paper
  2. *Naad* (2017) – 45" x 40" – Charcoal Pencils on White Paper
  3. *Naaz* (2019) – 36" x 48" – Charcoal Pencils on White Paper
  4. *Grace* (2022) – 44" x 34" – Charcoal Pencils on White Paper
  5. *Mighty Rush* (2025) – 36" x 48" – Charcoal Pencils on Linen Canvas
  6. *Euphonic* (2022) – 36" x 48" – Charcoal Pencils on White Paper
  7. *Mauli* (2018) – 33" x 27" – Charcoal Pencils on White Paper
  8. *The Stallion* (2023) – 36" x 48" – Charcoal Pencils on White Paper
  9. *The Temptation* (2024) – 18" x 18" – Charcoal Pencils on White Paper
  10. *Haze* (2024) – 24" x 36" – Charcoal Pencils on Linen Canvas
  11. *Taal* (2023) – 24" x 36" – Charcoal Pencils on White Paper
  12. *Vigor* (2024) – 24" x 36" – Charcoal Pencils on Linen Canvas
  13. *Maharaj* (2020) – 36" x 48" – Charcoal Pencils on White Paper
  14. *Shambhu* (2024) – 24" x 36" – Charcoal Pencils on White Paper
  15. *Gajraaj* (2024) – 40" x 50" – Charcoal Pencils on Linen Canvas
  16. *Spirit Unbound* (2025) – 36" x 36" – Charcoal Pencils on Linen Canvas
  17. *The Diamond Spectrum* (2019) – 24" x 36" each – 6-Panel Series on White Paper
- Dynamic filter by category folder (*Wild Spirit & Equine*, *Spiritual & Divine*, *Music & Expression*, *Nature & Wildlife*, *Series & Horizons*).
- Filter by creation year and real-time live search.
- Interactive Lightbox modal displaying enlarged artwork, medium, dimensions, and an *"Inquire About This Piece"* button that auto-populates the inquiry form.

### C. Exhibition Page (`/exhibition`)
- Displays **15 authentic exhibitions** documented in the artist catalogue (World Art Dubai, India Art Festival Mumbai/Delhi/Hyderabad/Bengaluru, Mumbai Art Fair, Novotel BKC, Balgandharva Art Gallery, DD Neroy Gallery, Latur Art Festival, etc.).
- Dual layout switch: **Cards View** and **Curated Timeline View**.
- Filter by exhibition categories (*International*, *National Art Fair*, *Gallery Solo/Group*, *Regional & Heritage*).

### D. Contact Us Page (`/contact`)
- Direct studio contact:
  - Phone: `+91 9922885557` (Clickable call & WhatsApp)
  - Email: `info@omthadkarart.com`
  - Location: Mumbai, Maharashtra, India
  - Instagram: `@OMTHADKAR_ART` with authentic scanned QR code
- Working contact form connected to MySQL backend. Supports automatic subject pre-fill when arriving from an artwork inquiry.

---

## 5. SEPARATE SECURE ADMIN PANEL (`/admin`)

- **Secure Login** (`/admin/login`): Verified against bcrypt password hashes in MySQL.
- **Admin Dashboard** (`/admin`): Live statistics for total artworks, exhibitions, total enquiries, and unread enquiries, plus category distribution and recent collector messages.
- **Gallery Management** (`/admin/gallery`):
  - Add new artworks with high-resolution image upload via Multer.
  - Edit titles, medium, dimensions, year, description, and replace image.
  - Category / Folder Manager (create, edit, organize artworks into folders).
  - Quick toggle for visibility (show/hide on public site).
  - Inline display order modification.
  - Delete artwork with automatic asset cleanup.
- **Exhibition Management** (`/admin/exhibitions`):
  - Add and update exhibitions with poster uploads, venue, location, dates, and descriptions.
  - Visibility and featured status toggles.
- **Enquiry Management** (`/admin/enquiries`):
  - View all collector enquiries with status filter (All, Unread/New, Read).
  - Full modal viewer showing sender contact details, timestamp, and linked artwork.
  - Mark as read/unread or delete enquiries.
- **Website Settings** (`/admin/settings`):
  - Update artist name, professional title, hero heading, hero introduction, and complete biography text.
  - Update contact phone number, email address, and social links.
  - Upload a new homepage hero artwork image.
  - Upload a replacement official logo image.
  - **Live Reflection**: All changes made here immediately update the public website.

---

## 6. MYSQL DATABASE STRUCTURE

### Database: `om_thadkar_db`

1. **`admins`**: Administrator credentials, bcrypt password hash, roles, and session logs.
2. **`artwork_categories`**: Folders/categories for grouping artworks (*Wild Spirit*, *Spiritual*, *Music*, etc.).
3. **`artworks`**: Title, slug, dimensions, medium, year, category foreign key, image URL, description, display order, visibility, and featured flag.
4. **`exhibition_categories`**: Classification for exhibitions (*International*, *National*, *Solo*).
5. **`exhibitions`**: Title, venue, location, date text, year, category foreign key, poster URL, description, visibility, and featured flag.
6. **`contact_messages`**: Collector inquiries with name, email, phone, subject, message, linked artwork ID, and read status.
7. **`website_settings`**: Key-value pairs for artist biography, hero texts, phone, email, hero image, and logo.

---

## 7. INSTALLATION & SETUP INSTRUCTIONS

### Prerequisites
- Node.js (v18+ or v20+)
- MySQL Server (e.g. via XAMPP or standalone MySQL 8+)

### Step 1: Clone or Navigate to Project
```bash
cd "c:\OM THADKAR – PROFESSIONAL CHARCOAL ARTIST PORTFOLIO WEBSITE"
```

### Step 2: Install Node.js Dependencies
```bash
npm install
```

### Step 3: Configure Environment Variables
Verify or edit `.env`:
```env
PORT=5000
NODE_ENV=development

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=om_thadkar_db

JWT_SECRET=om_thadkar_fine_charcoal_art_exclusive_jwt_secret_key_2026
ADMIN_DEFAULT_USER=admin
ADMIN_DEFAULT_PASS=admin123
ADMIN_DEFAULT_EMAIL=info@omthadkarart.com
```

### Step 4: Seed the Database
Run the automated seed script to generate tables and load all 17 artworks and 15 exhibitions:
```bash
npm run seed
```
*(Alternatively, import `database/schema.sql` and `database/seed.sql` into MySQL).*

### Step 5: Start the Server
```bash
npm start
```

### Step 6: Access the Application
- **Public Portfolio**: [http://localhost:5000](http://localhost:5000)
- **About Us**: [http://localhost:5000/about](http://localhost:5000/about)
- **Gallery**: [http://localhost:5000/gallery](http://localhost:5000/gallery)
- **Exhibitions**: [http://localhost:5000/exhibition](http://localhost:5000/exhibition)
- **Contact Us**: [http://localhost:5000/contact](http://localhost:5000/contact)
- **Admin Panel**: [http://localhost:5000/admin](http://localhost:5000/admin)
- **Default Admin Login**:
  - Username: `admin`
  - Password: `admin123`

---

## 8. SECURITY FEATURES

- Parameterized SQL queries via `mysql2/promise` preventing SQL injection.
- Passwords hashed with bcrypt (cost factor 10).
- Admin routes protected via JWT verification middleware.
- Security headers enforced with Helmet.
- File upload validation restricting file types to safe image formats.
- Content compression for fast delivery of high-resolution charcoal artwork images.

---
© 2026 Om Thadkar. Contemporary Charcoal Fine Art.

