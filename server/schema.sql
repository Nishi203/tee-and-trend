-- ====================================================================
-- TEE AND TREND — PRODUCTION DATABASE SCHEMA (PostgreSQL)
-- Founder & Owner: Raj Solanki
-- Tagline: WEAR YOUR VIBE.
-- ====================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. CUSTOMERS TABLE
CREATE TABLE IF NOT EXISTS customers (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(32),
    avatar VARCHAR(512),
    google_id VARCHAR(128),
    address TEXT,
    city VARCHAR(128),
    state VARCHAR(128),
    pincode VARCHAR(16),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email);

-- 3. PRODUCT CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(128) UNIQUE NOT NULL,
    slug VARCHAR(128) UNIQUE NOT NULL,
    description TEXT,
    image_url VARCHAR(512),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS products (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(128) NOT NULL,
    fit VARCHAR(128) DEFAULT 'Oversized Fit',
    price NUMERIC(10, 2) NOT NULL,
    original_price NUMERIC(10, 2),
    discount VARCHAR(32) DEFAULT '25% OFF',
    rating NUMERIC(2, 1) DEFAULT 4.9,
    reviews_count INT DEFAULT 1,
    gsm VARCHAR(128) DEFAULT '240 GSM Combed Cotton',
    description TEXT,
    stock INT NOT NULL DEFAULT 20,
    sizes JSONB NOT NULL DEFAULT '["S", "M", "L", "XL", "XXL"]',
    colors JSONB DEFAULT '[{"name": "Standard", "hex": "#111111"}]',
    images JSONB NOT NULL DEFAULT '["/images/tee-f1-beige.jpeg"]',
    is_trending BOOLEAN DEFAULT false,
    is_new_drop BOOLEAN DEFAULT true,
    is_best_seller BOOLEAN DEFAULT false,
    is_limited_edition BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_price ON products(price);
CREATE INDEX IF NOT EXISTS idx_products_stock ON products(stock);

-- 5. ORDERS TABLE
CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(64) PRIMARY KEY,
    customer_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(32) NOT NULL,
    city VARCHAR(255) NOT NULL,
    total NUMERIC(10, 2) NOT NULL,
    payment_method VARCHAR(128) NOT NULL,
    payment_status VARCHAR(64) NOT NULL DEFAULT 'Pending Verification',
    order_status VARCHAR(64) NOT NULL DEFAULT 'Processing',
    tracking_number VARCHAR(128),
    notes TEXT,
    date VARCHAR(64) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_orders_email ON orders(email);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(order_status);
CREATE INDEX IF NOT EXISTS idx_orders_date ON orders(created_at DESC);

-- 6. ORDER ITEMS TABLE
CREATE TABLE IF NOT EXISTS order_items (
    id SERIAL PRIMARY KEY,
    order_id VARCHAR(64) REFERENCES orders(id) ON DELETE CASCADE,
    product_id VARCHAR(64),
    name VARCHAR(255) NOT NULL,
    size VARCHAR(32) NOT NULL,
    qty INT NOT NULL DEFAULT 1,
    price NUMERIC(10, 2) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);

-- 7. PAYMENTS & TRANSACTIONS TABLE
CREATE TABLE IF NOT EXISTS payments (
    id SERIAL PRIMARY KEY,
    ref_id VARCHAR(128) UNIQUE NOT NULL,
    order_id VARCHAR(64) REFERENCES orders(id) ON DELETE CASCADE,
    customer VARCHAR(255) NOT NULL,
    amount NUMERIC(10, 2) NOT NULL,
    gateway VARCHAR(128) NOT NULL,
    utr VARCHAR(128),
    status VARCHAR(64) NOT NULL DEFAULT 'Pending Verification',
    time VARCHAR(64) NOT NULL,
    verified_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_payments_ref_id ON payments(ref_id);
CREATE INDEX IF NOT EXISTS idx_payments_order_id ON payments(order_id);

-- 8. STORE SETTINGS TABLE
CREATE TABLE IF NOT EXISTS settings (
    key VARCHAR(64) PRIMARY KEY,
    value JSONB NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. EMAIL NOTIFICATION LOGS
CREATE TABLE IF NOT EXISTS email_logs (
    id VARCHAR(64) PRIMARY KEY,
    order_id VARCHAR(64),
    recipient VARCHAR(255) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    status VARCHAR(128) NOT NULL,
    amount NUMERIC(10, 2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. ADMIN ACTIVITIES AUDIT TRAIL
CREATE TABLE IF NOT EXISTS admin_activities (
    id SERIAL PRIMARY KEY,
    admin_email VARCHAR(255) NOT NULL,
    action VARCHAR(128) NOT NULL,
    details JSONB,
    ip_address VARCHAR(64),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
