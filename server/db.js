import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, 'data', 'db.json');

const { Pool } = pg;
let pgPool = null;

// Initialize PostgreSQL if DATABASE_URL is provided in environment
if (process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('your_password')) {
  try {
    pgPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    });
    pgPool.on('error', (err) => {
      console.error('[DB] PostgreSQL pool error, falling back to JSON storage:', err.message);
    });
    console.log('[DB] PostgreSQL driver initialized.');
  } catch (err) {
    console.warn('[DB] PostgreSQL initialization notice:', err.message);
    pgPool = null;
  }
}

// ----------------- JSON FILE FALLBACK HANDLERS -----------------
export const readDB = () => {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const defaultState = { products: [], orders: [], payments: [], customers: [], settings: {}, subscribers: [] };
      fs.writeFileSync(DB_FILE, JSON.stringify(defaultState, null, 2), 'utf8');
      return defaultState;
    }
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('[DB] Error reading db.json:', err.message);
    return { products: [], orders: [], payments: [], customers: [], settings: {}, subscribers: [] };
  }
};

export const writeDB = (data) => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('[DB] Error writing to db.json:', err.message);
    return false;
  }
};

// ----------------- UNIFIED DATA REPOSITORY API -----------------

// 1. PRODUCTS
export const getAllProducts = async () => {
  if (pgPool) {
    try {
      const res = await pgPool.query('SELECT * FROM products ORDER BY created_at DESC');
      return res.rows.map(r => ({
        ...r,
        sizes: typeof r.sizes === 'string' ? JSON.parse(r.sizes) : r.sizes,
        colors: typeof r.colors === 'string' ? JSON.parse(r.colors) : r.colors,
        images: typeof r.images === 'string' ? JSON.parse(r.images) : r.images,
      }));
    } catch (err) {
      console.warn('[DB] Postgres query failed, falling back to JSON:', err.message);
    }
  }
  const db = readDB();
  return db.products || [];
};

export const getProductById = async (id) => {
  if (pgPool) {
    try {
      const res = await pgPool.query('SELECT * FROM products WHERE id = $1', [id]);
      if (res.rows.length) {
        const r = res.rows[0];
        return {
          ...r,
          sizes: typeof r.sizes === 'string' ? JSON.parse(r.sizes) : r.sizes,
          colors: typeof r.colors === 'string' ? JSON.parse(r.colors) : r.colors,
          images: typeof r.images === 'string' ? JSON.parse(r.images) : r.images,
        };
      }
      return null;
    } catch (err) {
      console.warn('[DB] Postgres query failed, falling back to JSON:', err.message);
    }
  }
  const db = readDB();
  return (db.products || []).find(p => p.id === id) || null;
};

// 2. CUSTOMER-SPECIFIC ORDERS
export const getCustomerOrders = async (email) => {
  if (!email) return [];
  const normalized = email.trim().toLowerCase();

  if (pgPool) {
    try {
      const res = await pgPool.query(
        'SELECT * FROM orders WHERE LOWER(email) = $1 ORDER BY created_at DESC',
        [normalized]
      );
      return res.rows;
    } catch (err) {
      console.warn('[DB] Postgres customer orders query failed, falling back to JSON:', err.message);
    }
  }

  const db = readDB();
  return (db.orders || []).filter(o => o.email && o.email.trim().toLowerCase() === normalized);
};

// 3. PUBLIC ORDER TRACKING
export const trackOrder = async (orderId, phoneOrEmail) => {
  if (!orderId) return null;
  const cleanId = orderId.trim().toUpperCase();
  const cleanContact = (phoneOrEmail || '').trim().toLowerCase();

  const db = readDB();
  const order = (db.orders || []).find(o => o.id.toUpperCase() === cleanId);
  if (!order) return null;

  // Verify contact match if provided
  if (cleanContact) {
    const emailMatch = order.email && order.email.toLowerCase().includes(cleanContact);
    const phoneMatch = order.phone && order.phone.replace(/[^0-9]/g, '').includes(cleanContact.replace(/[^0-9]/g, ''));
    if (!emailMatch && !phoneMatch) {
      return { found: true, verified: false, message: 'Contact details do not match order records.' };
    }
  }

  // Return public tracking info
  return {
    found: true,
    verified: true,
    order: {
      id: order.id,
      customer: order.customer,
      date: order.date,
      orderStatus: order.orderStatus,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      city: order.city,
      total: order.total,
      trackingNumber: order.trackingNumber || `DELHIVERY-AIR-${order.id.slice(-4)}`,
      itemsCount: order.items?.length || 1,
      items: (order.items || []).map(i => ({ name: i.name, size: i.size, qty: i.qty }))
    }
  };
};

export default {
  readDB,
  writeDB,
  getAllProducts,
  getProductById,
  getCustomerOrders,
  trackOrder,
};
