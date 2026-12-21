-- Partner's Cafe database tables (MySQL 5.7+/8, MariaDB 10.4+).
-- You normally DON'T need this file: the site creates these tables by itself on first visit.
-- Use it only if you prefer to create them by hand in Hostinger → Databases → phpMyAdmin → Import.
-- Generated from src/server/schema.ts.

CREATE TABLE IF NOT EXISTS schema_migrations (
  id INT NOT NULL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  applied_at DATETIME(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(40) NOT NULL PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  email VARCHAR(190) NOT NULL,
  email_verified TINYINT(1) NOT NULL DEFAULT 0,
  phone VARCHAR(20) NULL,
  password_hash VARCHAR(255) NULL,
  google_id VARCHAR(64) NULL,
  avatar_url VARCHAR(500) NULL,
  created_at DATETIME(3) NOT NULL,
  UNIQUE KEY uq_users_email (email),
  UNIQUE KEY uq_users_google (google_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS addresses (
  id VARCHAR(40) NOT NULL PRIMARY KEY,
  user_id VARCHAR(40) NOT NULL,
  label VARCHAR(10) NOT NULL,
  name VARCHAR(80) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  line1 VARCHAR(160) NOT NULL,
  line2 VARCHAR(160) NOT NULL,
  landmark VARCHAR(120) NULL,
  city VARCHAR(60) NOT NULL,
  pincode VARCHAR(6) NOT NULL,
  created_at DATETIME(3) NOT NULL,
  KEY ix_addresses_user (user_id),
  CONSTRAINT fk_addresses_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS admins (
  id VARCHAR(40) NOT NULL PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  email VARCHAR(190) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at DATETIME(3) NOT NULL,
  UNIQUE KEY uq_admins_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sessions (
  token_hash CHAR(64) NOT NULL PRIMARY KEY,
  kind VARCHAR(5) NOT NULL,
  subject_id VARCHAR(40) NOT NULL,
  created_at DATETIME(3) NOT NULL,
  expires_at DATETIME(3) NOT NULL,
  KEY ix_sessions_subject (kind, subject_id),
  KEY ix_sessions_expiry (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS menu_categories (
  id VARCHAR(80) NOT NULL PRIMARY KEY,
  position INT NOT NULL,
  title VARCHAR(60) NOT NULL,
  short_title VARCHAR(24) NOT NULL,
  blurb VARCHAR(160) NULL,
  photo LONGTEXT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS menu_products (
  id VARCHAR(120) NOT NULL PRIMARY KEY,
  category_id VARCHAR(80) NOT NULL,
  position INT NOT NULL,
  name VARCHAR(80) NOT NULL,
  diet VARCHAR(8) NULL,
  available TINYINT(1) NOT NULL DEFAULT 1,
  data LONGTEXT NOT NULL,
  KEY ix_products_category (category_id, position)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS photos (
  id VARCHAR(40) NOT NULL PRIMARY KEY,
  mime VARCHAR(20) NOT NULL,
  bytes MEDIUMBLOB NOT NULL,
  width INT NOT NULL,
  height INT NOT NULL,
  created_at DATETIME(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS orders (
  id VARCHAR(24) NOT NULL PRIMARY KEY,
  user_id VARCHAR(40) NOT NULL,
  status VARCHAR(20) NOT NULL,
  fulfilment VARCHAR(10) NOT NULL,
  outlet_id VARCHAR(40) NOT NULL,
  coupon_code VARCHAR(20) NULL,
  grand_total INT NOT NULL,
  data LONGTEXT NOT NULL,
  created_at DATETIME(3) NOT NULL,
  updated_at DATETIME(3) NOT NULL,
  KEY ix_orders_user (user_id, created_at),
  KEY ix_orders_created (created_at),
  KEY ix_orders_status (status),
  KEY ix_orders_coupon (coupon_code, user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS coupons (
  id VARCHAR(40) NOT NULL PRIMARY KEY,
  code VARCHAR(20) NOT NULL,
  description VARCHAR(120) NOT NULL DEFAULT '',
  type VARCHAR(8) NOT NULL,
  value INT NOT NULL,
  max_discount INT NULL,
  min_order INT NULL,
  expires_on DATE NULL,
  once_per_customer TINYINT(1) NOT NULL DEFAULT 0,
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL,
  UNIQUE KEY uq_coupons_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS settings (
  name VARCHAR(60) NOT NULL PRIMARY KEY,
  value LONGTEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS email_outbox (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  to_address VARCHAR(500) NOT NULL,
  subject VARCHAR(200) NOT NULL,
  html MEDIUMTEXT NOT NULL,
  text_body MEDIUMTEXT NOT NULL,
  attempts INT NOT NULL DEFAULT 0,
  last_error VARCHAR(500) NULL,
  created_at DATETIME(3) NOT NULL,
  sent_at DATETIME(3) NULL,
  next_try_at DATETIME(3) NOT NULL,
  KEY ix_outbox_pending (sent_at, next_try_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS rate_limits (
  bucket VARCHAR(190) NOT NULL PRIMARY KEY,
  hits INT NOT NULL,
  window_start DATETIME(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO schema_migrations (id, name, applied_at) VALUES (1, 'initial', NOW(3));
