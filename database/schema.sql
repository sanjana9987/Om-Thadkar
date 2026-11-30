-- ====================================================================
-- OM THADKAR – CONTEMPORARY CHARCOAL ARTIST PORTFOLIO DATABASE SCHEMA
-- ====================================================================

CREATE DATABASE IF NOT EXISTS om_thadkar_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE om_thadkar_db;

-- 1. ADMINS TABLE
CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(60) NOT NULL UNIQUE,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(100) DEFAULT 'Om Thadkar',
  role VARCHAR(20) DEFAULT 'admin',
  last_login DATETIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_admins_username (username),
  INDEX idx_admins_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. ARTWORK CATEGORIES (Folders) TABLE
CREATE TABLE IF NOT EXISTS artwork_categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(120) NOT NULL UNIQUE,
  description TEXT NULL,
  display_order INT DEFAULT 0,
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_artcat_slug (slug),
  INDEX idx_artcat_order (display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. ARTWORKS TABLE
CREATE TABLE IF NOT EXISTS artworks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  slug VARCHAR(180) NOT NULL UNIQUE,
  dimensions VARCHAR(100) NOT NULL,
  medium VARCHAR(150) NOT NULL,
  year INT NOT NULL,
  category_id INT NULL,
  image_url VARCHAR(255) NOT NULL,
  thumbnail_url VARCHAR(255) NULL,
  description TEXT NULL,
  display_order INT DEFAULT 0,
  is_featured TINYINT(1) DEFAULT 0,
  is_visible TINYINT(1) DEFAULT 1,
  views_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_artworks_category
    FOREIGN KEY (category_id) REFERENCES artwork_categories(id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_artworks_year (year),
  INDEX idx_artworks_featured (is_featured),
  INDEX idx_artworks_visible (is_visible),
  INDEX idx_artworks_order (display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. EXHIBITION CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS exhibition_categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(120) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_exhcat_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. EXHIBITIONS TABLE
CREATE TABLE IF NOT EXISTS exhibitions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  venue VARCHAR(180) NOT NULL,
  location VARCHAR(150) NOT NULL,
  event_date VARCHAR(100) NOT NULL,
  year VARCHAR(50) NOT NULL,
  category_id INT NULL,
  poster_url VARCHAR(255) NULL,
  description TEXT NULL,
  is_featured TINYINT(1) DEFAULT 0,
  is_visible TINYINT(1) DEFAULT 1,
  display_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_exhibitions_category
    FOREIGN KEY (category_id) REFERENCES exhibition_categories(id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_exhibitions_year (year),
  INDEX idx_exhibitions_featured (is_featured),
  INDEX idx_exhibitions_visible (is_visible),
  INDEX idx_exhibitions_order (display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. CONTACT MESSAGES / ENQUIRIES TABLE
CREATE TABLE IF NOT EXISTS contact_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(120) NOT NULL,
  phone VARCHAR(40) NULL,
  subject VARCHAR(200) NULL,
  message TEXT NOT NULL,
  artwork_id INT NULL,
  is_read TINYINT(1) DEFAULT 0,
  notes TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_contact_artwork
    FOREIGN KEY (artwork_id) REFERENCES artworks(id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_contact_read (is_read),
  INDEX idx_contact_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. WEBSITE SETTINGS TABLE
CREATE TABLE IF NOT EXISTS website_settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  setting_key VARCHAR(80) NOT NULL UNIQUE,
  setting_value TEXT NOT NULL,
  setting_group VARCHAR(50) DEFAULT 'general',
  description VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_settings_key (setting_key),
  INDEX idx_settings_group (setting_group)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

