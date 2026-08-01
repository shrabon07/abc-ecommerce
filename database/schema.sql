-- ============================================================
-- ABC Sourcing - E-commerce + POS database
-- New database for the D:\abc\pos project (cPanel/BDIX ready)
-- Compatible with MySQL 5.7+/8 and MariaDB 10.x
-- Import via phpMyAdmin or:  mysql -u root -p < schema.sql
--
-- Existing database migration (profit tracking):
--   ALTER TABLE order_items ADD COLUMN cost DECIMAL(10,2) NOT NULL DEFAULT 0 AFTER price;
-- ============================================================
-- CREATE DATABASE IF NOT EXISTS abcsourcing_pos
--   CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
-- USE abcsourcing_pos;

SET NAMES utf8mb4;

-- ------------------------------------------------------------
-- Users (admin/staff login)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(100) NOT NULL UNIQUE,
  name          VARCHAR(150) NOT NULL,
  email         VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          VARCHAR(50)  NOT NULL DEFAULT 'admin',
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ------------------------------------------------------------
-- Customers
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS customers (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(150) NOT NULL,
  email         VARCHAR(190) DEFAULT NULL UNIQUE,
  phone         VARCHAR(50)  DEFAULT NULL,
  password_hash VARCHAR(255) DEFAULT NULL,
  address       VARCHAR(255) DEFAULT NULL,
  city          VARCHAR(100) DEFAULT NULL,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ------------------------------------------------------------
-- Catalog
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(150) NOT NULL,
  slug       VARCHAR(190) DEFAULT NULL,
  image      VARCHAR(255) DEFAULT NULL,
  sort_order INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS subcategories (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL,
  name        VARCHAR(150) NOT NULL,
  CONSTRAINT fk_sub_cat FOREIGN KEY (category_id)
    REFERENCES categories(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS products (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  name           VARCHAR(255) NOT NULL,
  slug           VARCHAR(255) DEFAULT NULL,
  sku            VARCHAR(100) DEFAULT NULL,
  barcode        VARCHAR(100) DEFAULT NULL,
  category_id    INT          DEFAULT NULL,
  subcategory_id INT          DEFAULT NULL,
  price          DECIMAL(10,2) NOT NULL DEFAULT 0,
  sale_price     DECIMAL(10,2) DEFAULT NULL,
  cost_price     DECIMAL(10,2) NOT NULL DEFAULT 0,
  stock          INT NOT NULL DEFAULT 0,
  unit           VARCHAR(20)  NOT NULL DEFAULT 'pcs',
  description    TEXT,
  image          VARCHAR(255) DEFAULT NULL,
  featured       TINYINT(1) NOT NULL DEFAULT 0,
  status         VARCHAR(20)  NOT NULL DEFAULT 'active',
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_cat (category_id),
  INDEX idx_sub (subcategory_id),
  INDEX idx_barcode (barcode),
  CONSTRAINT fk_prod_cat FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
  CONSTRAINT fk_prod_sub FOREIGN KEY (subcategory_id) REFERENCES subcategories(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ------------------------------------------------------------
-- Orders
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS orders (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  order_no       VARCHAR(40) NOT NULL UNIQUE,
  customer_id    INT DEFAULT NULL,
  name           VARCHAR(150) NOT NULL,
  email          VARCHAR(190) DEFAULT NULL,
  phone          VARCHAR(50)  DEFAULT NULL,
  address        VARCHAR(255) DEFAULT NULL,
  subtotal       DECIMAL(10,2) NOT NULL DEFAULT 0,
  shipping       DECIMAL(10,2) NOT NULL DEFAULT 0,
  discount       DECIMAL(10,2) NOT NULL DEFAULT 0,
  total          DECIMAL(10,2) NOT NULL DEFAULT 0,
  payment_method VARCHAR(20) NOT NULL DEFAULT 'cod',
  txn_id         VARCHAR(100) DEFAULT NULL,
  cash_received  DECIMAL(10,2) DEFAULT NULL,
  source         VARCHAR(20) NOT NULL DEFAULT 'web',
  status         VARCHAR(20) NOT NULL DEFAULT 'pending',
  payment_status VARCHAR(20) NOT NULL DEFAULT 'pending',
  note           VARCHAR(255) DEFAULT NULL,
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_customer (customer_id),
  INDEX idx_created (created_at),
  CONSTRAINT fk_ord_cust FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS order_items (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  order_id   INT NOT NULL,
  product_id INT DEFAULT NULL,
  name       VARCHAR(255) NOT NULL,
  price      DECIMAL(10,2) NOT NULL DEFAULT 0,
  cost       DECIMAL(10,2) NOT NULL DEFAULT 0,
  qty        INT NOT NULL DEFAULT 1,
  total      DECIMAL(10,2) NOT NULL DEFAULT 0,
  CONSTRAINT fk_item_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_item_prod FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ------------------------------------------------------------
-- Stock
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS stock_movements (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  type       VARCHAR(20) NOT NULL DEFAULT 'adjust',
  qty        INT NOT NULL DEFAULT 0,
  balance    INT NOT NULL DEFAULT 0,
  order_id   INT DEFAULT NULL,
  note       VARCHAR(255) DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_prod (product_id),
  CONSTRAINT fk_mov_prod FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  CONSTRAINT fk_mov_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ------------------------------------------------------------
-- Suppliers / Employees / Salaries / Expenses
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS suppliers (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  name           VARCHAR(150) NOT NULL,
  contact_person VARCHAR(150) DEFAULT NULL,
  phone          VARCHAR(50)  DEFAULT NULL,
  email          VARCHAR(190) DEFAULT NULL,
  address        VARCHAR(255) DEFAULT NULL,
  balance        DECIMAL(10,2) NOT NULL DEFAULT 0,
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS employees (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(150) NOT NULL,
  phone      VARCHAR(50)  DEFAULT NULL,
  email      VARCHAR(190) DEFAULT NULL,
  position   VARCHAR(100) DEFAULT NULL,
  salary     DECIMAL(10,2) NOT NULL DEFAULT 0,
  joined_at  DATE DEFAULT NULL,
  status     VARCHAR(20) NOT NULL DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS salaries (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT NOT NULL,
  month       VARCHAR(7) NOT NULL,
  amount      DECIMAL(10,2) NOT NULL DEFAULT 0,
  status      VARCHAR(20) NOT NULL DEFAULT 'pending',
  paid_at     DATETIME DEFAULT NULL,
  note        VARCHAR(255) DEFAULT NULL,
  CONSTRAINT fk_sal_emp FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  UNIQUE KEY uq_emp_month (employee_id, month)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE IF NOT EXISTS expenses (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  title    VARCHAR(255) NOT NULL,
  category VARCHAR(100) DEFAULT NULL,
  amount   DECIMAL(10,2) NOT NULL DEFAULT 0,
  paid_at  DATETIME DEFAULT NULL,
  note     VARCHAR(255) DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ------------------------------------------------------------
-- News / Articles
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS news (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  title        VARCHAR(255) NOT NULL,
  slug         VARCHAR(255) DEFAULT NULL,
  excerpt      VARCHAR(500) DEFAULT NULL,
  body         MEDIUMTEXT,
  image        VARCHAR(255) DEFAULT NULL,
  status       VARCHAR(20) NOT NULL DEFAULT 'published',
  published_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- ============================================================
-- SEED DATA
-- ============================================================

-- Admin login: admin@abcsourcingbd.com / admin123  (username: admin)
INSERT INTO users (username, name, email, password_hash, role) VALUES
('admin', 'Administrator', 'admin@abcsourcingbd.com', '$2b$12$sBExHj5lP7Y8FYl0X8iXLuRmEfrGdpTJG7.OFcUGTzWkzVQP2ZGGG', 'admin');

-- Demo customer: demo@example.com / 123456
INSERT INTO customers (name, email, phone, password_hash, address, city) VALUES
('Demo Customer', 'demo@example.com', '01700000000', '$2b$12$MrR78Jx/TloOI01KtTIPq.9DZT6UXCx4y9Jawyp/auyEZySEZaewK', 'House 12, Road 5, Dhanmondi', 'Dhaka');

-- Categories
INSERT INTO categories (name, slug, sort_order) VALUES
('Men',   'men',   1),
('Women', 'women', 2),
('Boys',  'boys',  3),
('Girls', 'girls', 4);

-- Subcategories
INSERT INTO subcategories (category_id, name) VALUES
(1, 'T-Shirt'), (1, 'Shirt'), (1, 'Pant'), (1, 'Panjabi'),
(2, 'Saree'), (2, 'Kameez'), (2, 'Abaya'), (2, 'Hijab'),
(3, 'Fashion T-Shirt'), (3, 'Polo Shirt'), (3, 'Shorts'),
(4, 'Maxi'), (4, 'Leggings'), (4, 'Dress');

-- Products (image files live in backend/uploads/)
INSERT INTO products (name, sku, barcode, category_id, subcategory_id, price, sale_price, cost_price, stock, unit, description, image, featured, status) VALUES
('Men Premium Cotton T-Shirt', 'SKU-1001', 'SKU-1001', 1, 1, 650.00, 550.00, 420.00, 120, 'pcs', 'Soft premium cotton t-shirt, regular fit, available in multiple colors.', 'uploads/product_1.jpg', 1, 'active'),
('Men Classic Check Shirt',   'SKU-1002', 'SKU-1002', 1, 2, 1250.00, 1100.00, 820.00, 80,  'pcs', 'Classic checked casual shirt with full sleeve and premium stitching.', 'uploads/product_2.jpg', 1, 'active'),
('Men Slim Fit Chino Pant',   'SKU-1003', 'SKU-1003', 1, 3, 1500.00, 1350.00, 980.00, 60,  'pcs', 'Slim fit chino pant, wrinkle resistant fabric, 5-pocket design.', 'uploads/product_3.jpg', 1, 'active'),
('Men Embroidered Panjabi',   'SKU-1004', 'SKU-1004', 1, 4, 2400.00, NULL, 1650.00, 45,  'pcs', 'Embroidered panjabi for Eidi and festivals, premium fabric.', 'uploads/product_1.jpg', 0, 'active'),
('Men Round Neck T-Shirt',    'SKU-1005', 'SKU-1005', 1, 1, 550.00, 499.00, 380.00, 150, 'pcs', 'Round neck basic t-shirt, 100% combed cotton.', 'uploads/product_2.jpg', 0, 'active'),
('Men Casual Denim Pant',     'SKU-1006', 'SKU-1006', 1, 3, 1800.00, NULL, 1200.00, 55,  'pcs', 'Casual denim pant, stretchable, classic blue wash.', 'uploads/product_3.jpg', 0, 'active'),
('Women Designer Saree',      'SKU-2001', 'SKU-2001', 2, 5, 3200.00, 2800.00, 2100.00, 40,  'pcs', 'Designer saree with hand-finished border, 5.5 meter.', 'uploads/product_2.jpg', 1, 'active'),
('Women Elegant Kameez',      'SKU-2002', 'SKU-2002', 2, 6, 1800.00, 1600.00, 1150.00, 65,  'pcs', 'Elegant three-piece kameez set, fancy embroidered neck.', 'uploads/product_1.jpg', 1, 'active'),
('Women Abaya',               'SKU-2003', 'SKU-2003', 2, 7, 2600.00, NULL, 1750.00, 35,  'pcs', 'Premium full-length abaya with modesty fit.', 'uploads/product_3.jpg', 0, 'active'),
('Women Silk Hijab',          'SKU-2004', 'SKU-2004', 2, 8, 450.00, 390.00, 280.00, 200, 'pcs', 'Soft silk hijab, non-slip, breathable, multiple shades.', 'uploads/product_1.jpg', 0, 'active'),
('Women Georgette Saree',     'SKU-2005', 'SKU-2005', 2, 5, 2800.00, NULL, 1850.00, 30,  'pcs', 'Georgette saree with net border, vibrant colors.', 'uploads/product_2.jpg', 0, 'active'),
('Women Casual Kameez',       'SKU-2006', 'SKU-2006', 2, 6, 1200.00, 1050.00, 780.00, 90,  'pcs', 'Casual printed kameez, comfortable everyday wear.', 'uploads/product_3.jpg', 0, 'active'),
('Boys Fashion T-Shirt',      'SKU-3001', 'SKU-3001', 3, 9,  450.00, 399.00, 290.00, 110, 'pcs', 'Colorful fashion t-shirt for boys, soft fabric.', 'uploads/product_1.jpg', 1, 'active'),
('Boys Polo Shirt',           'SKU-3002', 'SKU-3002', 3, 10, 750.00, NULL, 490.00, 85,  'pcs', 'Polo shirt with collar and contrast piping.', 'uploads/product_2.jpg', 0, 'active'),
('Boys Summer Shorts',        'SKU-3003', 'SKU-3003', 3, 11, 500.00, 450.00, 320.00, 95,  'pcs', 'Comfortable summer shorts, elastic waist.', 'uploads/product_3.jpg', 0, 'active'),
('Girls Maxi Dress',          'SKU-4001', 'SKU-4001', 4, 12, 1350.00, 1200.00, 880.00, 50,  'pcs', 'Flowy maxi dress for girls, printed design.', 'uploads/product_1.jpg', 1, 'active'),
('Girls Leggings',            'SKU-4002', 'SKU-4002', 4, 13, 350.00, 299.00, 210.00, 140, 'pcs', 'Stretchable leggings, mix and match for any top.', 'uploads/product_2.jpg', 0, 'active'),
('Girls Party Dress',         'SKU-4003', 'SKU-4003', 4, 14, 1600.00, NULL, 1050.00, 45,  'pcs', 'Frolic party dress with tulle skirt.', 'uploads/product_3.jpg', 0, 'active');

-- Supplier / Employees / Salaries / Expenses
INSERT INTO suppliers (name, contact_person, phone, email, address, balance) VALUES
('Dhaka Textiles Ltd', 'Rahim Uddin', '01711111111', 'rahim@dhakatextiles.com', 'Tongi, Gazipur', 0);

INSERT INTO employees (name, phone, email, position, salary, joined_at, status) VALUES
('Md. Karim',   '01811111111', 'karim@abcsourcingbd.com', 'Cashier',   15000, '2024-01-15', 'active'),
('Jesmin Akter', '01911111111', 'jesmin@abcsourcingbd.com', 'Sales Staff', 12000, '2024-03-01', 'active');

INSERT INTO salaries (employee_id, month, amount, status, paid_at) VALUES
(1, '2026-07', 15000, 'paid',   '2026-07-30 18:00:00'),
(2, '2026-07', 12000, 'pending', NULL);

INSERT INTO expenses (title, category, amount, paid_at, note) VALUES
('Shop rent - July', 'Rent', 25000, '2026-07-01 10:00:00', 'Monthly shop rent'),
('Electricity bill', 'Utility', 3200, '2026-07-25 12:00:00', 'July electricity');

INSERT INTO news (title, slug, excerpt, body, status, published_at) VALUES
('New Collection Arrived', 'new-collection-arrived', 'Fresh arrivals for men, women and kids are now in stock.',
 'We have just received a fresh batch of premium clothing for men, women and kids. Visit the store or order online and get fast delivery anywhere in Bangladesh. Cash on delivery available nationwide.', 'published', '2026-07-15 09:00:00'),
('Festive Sale - Up to 30% Off', 'festive-sale', 'Big festive discount on selected items across all categories.',
 'Celebrate the season with up to 30% off on selected products. Offer valid while stock lasts. Order online or pay at the counter at our outlet.', 'published', '2026-07-20 11:30:00');
