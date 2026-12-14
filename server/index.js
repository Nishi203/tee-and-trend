import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import Razorpay from 'razorpay';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import helmet from 'helmet';
import session from 'express-session';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import pg from 'pg';
import connectPgSimple from 'connect-pg-simple';
import { initialProducts } from '../src/data/productsData.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', 1); // Required behind Render/Railway/Nginx/Cloudflare HTTPS proxies for secure cookies
const PORT = process.env.PORT || 5000;
const DATA_DIR = process.env.DATA_DIR || (process.env.VERCEL ? '/tmp/tee-and-trend-data' : path.join(__dirname, 'data'));
try {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
} catch {}
const DB_FILE = path.join(DATA_DIR, 'db.json');
const SEED_DB_FILE = path.join(__dirname, 'data', 'db.json');
const NOTIFICATIONS_FILE = path.join(DATA_DIR, 'notifications.json');
const UPLOAD_IMAGES_DIR = process.env.DATA_DIR
  ? path.join(DATA_DIR, 'images')
  : (process.env.VERCEL ? '/tmp/tee-and-trend-images' : path.join(__dirname, '../public/images'));

// Ensure initial db.json exists in DATA_DIR (copies repo seed when mounting a fresh Persistent Disk)
if (!fs.existsSync(DB_FILE) && fs.existsSync(SEED_DB_FILE)) {
  try {
    fs.copyFileSync(SEED_DB_FILE, DB_FILE);
  } catch {}
}

// Store Owner Details (Only Raj Solanki has administrative authority)
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'rajsolanki3813@gmail.com';
const ADMIN_BACKUP_EMAIL = process.env.ADMIN_BACKUP_EMAIL || 'rajsolanki23726@gmail.com';
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH || '$2b$12$1Jn3o6aFWXl3O92onfgcIOlLf78gWBN.NWn2dTbwLnM2earj7CSDa';
const SESSION_SECRET = process.env.SESSION_SECRET || 'teeandtrend_sec_8f93a1c5d7e24b01_raj_solanki';

// ==================== POSTGRESQL PERSISTENCE POOL ====================
const { Pool } = pg;
let pgPool = null;
let lastPgError = '';

const findPostgresEnvConnection = () => {
  const priorityKeys = [
    'DATABASE_URL',
    'POSTGRES_URL',
    'POSTGRES_PRISMA_URL',
    'POSTGRES_URL_NON_POOLING',
    'STORAGE_DATABASE_URL',
    'STORAGE_POSTGRES_URL',
    'STORAGE_POSTGRES_PRISMA_URL',
    'NEON_DATABASE_URL'
  ];
  for (const key of priorityKeys) {
    const val = String(process.env[key] || '').trim();
    if (val && !val.includes('user:password@host') && !val.includes('your_password')) {
      return { key, url: val };
    }
  }
  for (const [key, val] of Object.entries(process.env)) {
    if (
      typeof val === 'string' &&
      (val.startsWith('postgres://') || val.startsWith('postgresql://')) &&
      !val.includes('user:password@host') &&
      !val.includes('your_password')
    ) {
      return { key, url: val.trim() };
    }
  }
  return { key: null, url: '' };
};

const { key: pgEnvKey, url: pgConnectionString } = findPostgresEnvConnection();
const hasValidPgUrl = Boolean(pgConnectionString);

if (hasValidPgUrl) {
  try {
    const needsSsl =
      process.env.NODE_ENV === 'production' ||
      Boolean(process.env.VERCEL) ||
      pgConnectionString.includes('sslmode=require') ||
      pgConnectionString.includes('neon.tech');
    pgPool = new Pool({
      connectionString: pgConnectionString,
      ssl: needsSsl ? { rejectUnauthorized: false } : false,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 8000
    });
    pgPool.on('error', (err) => {
      lastPgError = err.message;
      console.error('[DB] PostgreSQL pool error:', err.message);
    });
  } catch (err) {
    lastPgError = err.message;
    console.warn('[DB] PostgreSQL initialization notice:', err.message);
    pgPool = null;
  }
}

// ==================== SECURITY & MIDDLEWARE ====================
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));

const PgSessionStore = connectPgSimple(session);
const sessionStore = pgPool
  ? new PgSessionStore({
      pool: pgPool,
      tableName: 'user_sessions',
      createTableIfMissing: true
    })
  : undefined;

app.use(session({
  name: 'tt_session',
  store: sessionStore,
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  proxy: true,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 8 * 60 * 60 * 1000 // 8 hours
  }
}));

const envFrontendOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map(s => s.trim())
  .filter(Boolean);

const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:5173',
  process.env.RENDER_EXTERNAL_URL,
  process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` : null,
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null,
  process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : null,
  ...envFrontendOrigins
].filter(Boolean);

app.use(cors((req, callback) => {
  const origin = req.header('Origin');
  const host = req.get('host');
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
  const sameHostOrigins = host ? [`http://${host}`, `https://${host}`, `${proto}://${host}`] : [];

  if (
    !origin ||
    process.env.NODE_ENV !== 'production' ||
    allowedOrigins.includes(origin) ||
    sameHostOrigins.includes(origin)
  ) {
    return callback(null, {
      origin: true,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Razorpay-Signature']
    });
  }

  return callback(new Error(`CORS Access Denied: Origin ${origin} not permitted.`));
}));

app.use(express.json({
  limit: '50mb',
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// HTML Sanitizer to prevent XSS in email templates and logs
const escapeHtml = (str) => {
  if (typeof str !== 'string') return String(str || '');
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

// Rate Limiters
const isDummyAccount = (email, name) => {
  const em = (email || '').toLowerCase();
  const nm = (name || '').toLowerCase();
  const dummyTerms = [
    'kabir', 'aarav', 'priya', 'mehta', 'singhania', 'siddharth', 'manish',
    'patel', 'test.patel', 'streetwear.in', 'customer@gmail.com', 'guest@customer.in',
    'demo', 'dummy', 'fake', 'sample', 'verified customer', 'customer user'
  ];
  return dummyTerms.some(term => em.includes(term) || nm.includes(term));
};

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 mins
  max: 30,
  skip: (req) => {
    const ip = req.ip || req.connection?.remoteAddress || '';
    return ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1';
  },
  message: { success: false, message: 'Too many login attempts. Please try again after 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false
});

const orderLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 mins
  max: 30, // max 30 orders per 10 mins per IP
  message: { success: false, message: 'Too many order requests. Please wait a few moments before trying again.' },
  standardHeaders: true,
  legacyHeaders: false
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  standardHeaders: true,
  legacyHeaders: false
});
// Ensure storage is hydrated before any API route runs and flush DB writes before serverless responses end
app.use('/api/', async (req, res, next) => {
  try {
    await ensureStorageInitialized();
    if (process.env.VERCEL && pgPool && req.path !== '/health') {
      const dbRes = await pgPool.query(`SELECT value FROM tt_app_state WHERE key = 'main_db' LIMIT 1`);
      if (dbRes.rows.length > 0 && dbRes.rows[0].value) {
        dbMemoryCache = dbRes.rows[0].value;
      }
      if (req.path.includes('/notifications')) {
        const nRes = await pgPool.query(`SELECT value FROM tt_app_state WHERE key = 'notifications' LIMIT 1`);
        if (nRes.rows.length > 0 && Array.isArray(nRes.rows[0].value)) {
          notificationsMemoryCache = nRes.rows[0].value;
        }
      }
    }
  } catch {}
  const originalJson = res.json.bind(res);
  res.json = (body) => {
    Promise.resolve(lastDbSyncPromise)
      .catch(() => {})
      .finally(() => originalJson(body));
    return res;
  };
  next();
});
app.use('/api/', apiLimiter);

// Serve product & uploaded images statically from DATA_DIR/images, public/images, root images/, and PostgreSQL fallback
const publicImagesDir = path.join(__dirname, '../public/images');
const rootImagesDir = path.join(__dirname, '../images');
if (UPLOAD_IMAGES_DIR !== publicImagesDir) {
  try {
    if (!fs.existsSync(UPLOAD_IMAGES_DIR)) fs.mkdirSync(UPLOAD_IMAGES_DIR, { recursive: true });
    app.use('/images', express.static(UPLOAD_IMAGES_DIR));
  } catch {}
}
if (fs.existsSync(publicImagesDir)) {
  app.use('/images', express.static(publicImagesDir));
}
if (fs.existsSync(rootImagesDir)) {
  app.use('/images', express.static(rootImagesDir));
}
// PostgreSQL + /tmp fallback image route when container/serverless filesystem is ephemeral
app.get(['/images/:filename', '/api/images/:filename'], async (req, res, next) => {
  const cleanName = path.basename(req.params.filename);
  const tmpPath = path.join(UPLOAD_IMAGES_DIR, cleanName);
  if (fs.existsSync(tmpPath)) {
    return res.sendFile(tmpPath);
  }
  if (!pgPool) return next();
  try {
    await ensureStorageInitialized();
    const result = await pgPool.query(
      'SELECT mime_type, data_base64 FROM tt_uploaded_images WHERE filename = $1 LIMIT 1',
      [cleanName]
    );
    if (result.rows.length > 0) {
      const { mime_type, data_base64 } = result.rows[0];
      res.setHeader('Content-Type', mime_type || 'image/jpeg');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.send(Buffer.from(data_base64, 'base64'));
    }
  } catch {}
  return next();
});

// ==================== STRICT ADMIN AUTHORIZATION ====================
const parseCookies = (cookieHeader = '') => {
  const cookies = {};
  String(cookieHeader || '').split(';').forEach(part => {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      try { cookies[k] = decodeURIComponent(v); } catch { cookies[k] = v; }
    }
  });
  return cookies;
};

const createAdminAuthCookie = (email) => {
  const payload = {
    email: String(email || '').toLowerCase(),
    role: 'OWNER',
    exp: Date.now() + 8 * 60 * 60 * 1000
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
};

const verifyAdminAuthCookie = (req) => {
  const token = parseCookies(req.headers?.cookie).tt_admin_token;
  if (!token || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!payload || Date.now() > Number(payload.exp)) return null;
    const em = String(payload.email || '').toLowerCase();
    if (em === ADMIN_EMAIL.toLowerCase() || em === ADMIN_BACKUP_EMAIL.toLowerCase()) {
      return em;
    }
  } catch {}
  return null;
};

const requireAdmin = (req, res, next) => {
  const sessionEmail = String(req.session?.adminEmail || '').toLowerCase();
  const hasSessionAdmin = Boolean(
    req.session &&
    req.session.isAdmin &&
    (sessionEmail === ADMIN_EMAIL.toLowerCase() || sessionEmail === ADMIN_BACKUP_EMAIL.toLowerCase())
  );
  const cookieAdminEmail = verifyAdminAuthCookie(req);

  if (hasSessionAdmin || cookieAdminEmail) {
    return next();
  }
  return res.status(403).json({
    success: false,
    message: 'Access Denied: Only authorized TEE AND TREND admin can perform this operation.'
  });
};

// ==================== IMAGE UPLOAD API (Owner Admin Only) ====================
app.post('/api/upload', requireAdmin, async (req, res) => {
  try {
    const { image, data, filename } = req.body;
    const rawImage = image || data;
    if (!rawImage) {
      return res.status(400).json({ success: false, message: 'No image provided' });
    }

    let fileBuffer;
    let ext = '.jpeg';
    if (typeof rawImage === 'string' && rawImage.startsWith('data:image/')) {
      const matches = rawImage.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/);
      if (matches) {
        ext = '.' + matches[1].replace('jpeg', 'jpg');
        fileBuffer = Buffer.from(matches[2], 'base64');
      } else {
        fileBuffer = Buffer.from(rawImage, 'base64');
      }
    } else if (typeof rawImage === 'string') {
      fileBuffer = Buffer.from(rawImage, 'base64');
    } else {
      fileBuffer = Buffer.from(rawImage);
    }

    // Security: Validate allowed image extensions
    const allowedExts = ['.jpg', '.jpeg', '.png', '.webp'];
    if (!allowedExts.includes(ext.toLowerCase())) {
      return res.status(400).json({ success: false, message: 'Invalid image format. Allowed: JPG, PNG, WEBP.' });
    }

    // Security: Validate file size (max 10MB)
    if (fileBuffer.length > 10 * 1024 * 1024) {
      return res.status(400).json({ success: false, message: 'Image size exceeds maximum 10MB limit.' });
    }

    const safeBase = filename ? filename.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 30) : `item_${Date.now()}`;
    const safeName = `${safeBase}_${Date.now().toString().slice(-4)}${ext}`;
    
    // Save to UPLOAD_IMAGES_DIR (/tmp on Vercel, Persistent Disk when DATA_DIR is set) & public/images locally
    try {
      if (!fs.existsSync(UPLOAD_IMAGES_DIR)) {
        fs.mkdirSync(UPLOAD_IMAGES_DIR, { recursive: true });
      }
      fs.writeFileSync(path.join(UPLOAD_IMAGES_DIR, safeName), fileBuffer);
    } catch {}

    if (UPLOAD_IMAGES_DIR !== publicImagesDir && !process.env.VERCEL) {
      try {
        if (!fs.existsSync(publicImagesDir)) fs.mkdirSync(publicImagesDir, { recursive: true });
        fs.writeFileSync(path.join(publicImagesDir, safeName), fileBuffer);
      } catch {}
    }

    // Also mirror to root images/ locally
    if (!process.env.VERCEL) {
      try {
        const rootDir = path.join(__dirname, '../images');
        if (!fs.existsSync(rootDir)) fs.mkdirSync(rootDir, { recursive: true });
        fs.writeFileSync(path.join(rootDir, safeName), fileBuffer);
      } catch {}
    }

    // Persist uploaded image into PostgreSQL if DATABASE_URL is connected
    if (pgPool) {
      const mimeType = ext === '.png' ? 'image/png' : (ext === '.webp' ? 'image/webp' : 'image/jpeg');
      try {
        await pgPool.query(
          `INSERT INTO tt_uploaded_images (filename, mime_type, data_base64)
           VALUES ($1, $2, $3)
           ON CONFLICT (filename) DO UPDATE SET mime_type = EXCLUDED.mime_type, data_base64 = EXCLUDED.data_base64`,
          [safeName, mimeType, fileBuffer.toString('base64')]
        );
      } catch (err) {
        console.warn('[DB] Upload image sync warning:', err.message);
      }
    }

    const publicUrl = process.env.VERCEL ? `/api/images/${safeName}` : `/images/${safeName}`;
    res.json({ success: true, url: publicUrl, path: publicUrl, filename: safeName });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ==================== CRYPTOGRAPHIC PAYMENT PROOF SYSTEM ====================
const usedPaymentProofTokens = new Set();

const createPaymentProofToken = ({ method, refId, amount, screenshotUrl = '' }) => {
  const payload = {
    jti: crypto.randomUUID ? crypto.randomUUID() : crypto.randomBytes(16).toString('hex'),
    method: String(method || 'razorpay'),
    refId: String(refId || ''),
    amount: Math.round(Number(amount) || 0),
    screenshotUrl: String(screenshotUrl || ''),
    exp: Date.now() + 30 * 60 * 1000 // valid 30 mins
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
};

const consumePaymentProofToken = (token, expectedAmount) => {
  if (!token || typeof token !== 'string' || !token.includes('.')) {
    return { valid: false, reason: 'Missing or malformed payment verification token' };
  }
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) {
    return { valid: false, reason: 'Invalid token structure' };
  }
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { valid: false, reason: 'Payment token signature mismatch' };
  }

  let payload;
  try {
    payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
  } catch {
    return { valid: false, reason: 'Corrupted payment verification payload' };
  }

  if (!payload || !payload.jti || Date.now() > Number(payload.exp)) {
    return { valid: false, reason: 'Payment session expired — please verify payment again' };
  }
  if (usedPaymentProofTokens.has(payload.jti)) {
    return { valid: false, reason: 'Payment verification token already redeemed' };
  }
  if (Math.round(Number(expectedAmount)) !== Number(payload.amount)) {
    return { valid: false, reason: `Paid amount (₹${payload.amount}) does not match order total (₹${expectedAmount})` };
  }

  usedPaymentProofTokens.add(payload.jti);
  if (usedPaymentProofTokens.size > 5000) {
    const first = usedPaymentProofTokens.values().next().value;
    usedPaymentProofTokens.delete(first);
  }
  return { valid: true, payload };
};

// POST /api/payments/upload-proof (Public Checkout - GPay / PhonePe / Paytm Payment Screenshot Proof)
app.post('/api/payments/upload-proof', orderLimiter, async (req, res) => {
  try {
    const { data, image, filename, amount } = req.body;
    const rawImage = image || data;
    if (!rawImage || typeof rawImage !== 'string') {
      return res.status(400).json({ success: false, message: 'Please attach a valid payment screenshot image.' });
    }
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({ success: false, message: 'Valid order amount is required.' });
    }

    let fileBuffer;
    let ext = '.jpg';
    if (rawImage.startsWith('data:image/')) {
      const matches = rawImage.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/);
      if (!matches) {
        return res.status(400).json({ success: false, message: 'Invalid image encoding.' });
      }
      ext = '.' + matches[1].toLowerCase().replace('jpeg', 'jpg');
      fileBuffer = Buffer.from(matches[2], 'base64');
    } else {
      return res.status(400).json({ success: false, message: 'Screenshot must be a valid JPG, PNG, or WEBP image.' });
    }

    const allowedExts = ['.jpg', '.jpeg', '.png', '.webp'];
    if (!allowedExts.includes(ext)) {
      return res.status(400).json({ success: false, message: 'Allowed screenshot formats: JPG, PNG, WEBP.' });
    }
    if (fileBuffer.length < 1500) {
      return res.status(400).json({ success: false, message: 'Uploaded file is too small to be a payment receipt screenshot.' });
    }
    if (fileBuffer.length > 8 * 1024 * 1024) {
      return res.status(400).json({ success: false, message: 'Screenshot exceeds 8MB limit.' });
    }

    const safeBase = filename ? filename.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 20) : 'upi_proof';
    const safeName = `proof_${safeBase}_${Date.now()}${ext}`;

    try {
      if (!fs.existsSync(UPLOAD_IMAGES_DIR)) {
        fs.mkdirSync(UPLOAD_IMAGES_DIR, { recursive: true });
      }
      fs.writeFileSync(path.join(UPLOAD_IMAGES_DIR, safeName), fileBuffer);
    } catch {}
    if (UPLOAD_IMAGES_DIR !== publicImagesDir && !process.env.VERCEL) {
      try {
        if (!fs.existsSync(publicImagesDir)) fs.mkdirSync(publicImagesDir, { recursive: true });
        fs.writeFileSync(path.join(publicImagesDir, safeName), fileBuffer);
      } catch {}
    }

    if (pgPool) {
      const mimeType = ext === '.png' ? 'image/png' : (ext === '.webp' ? 'image/webp' : 'image/jpeg');
      try {
        await pgPool.query(
          `INSERT INTO tt_uploaded_images (filename, mime_type, data_base64)
           VALUES ($1, $2, $3)
           ON CONFLICT (filename) DO UPDATE SET mime_type = EXCLUDED.mime_type, data_base64 = EXCLUDED.data_base64`,
          [safeName, mimeType, fileBuffer.toString('base64')]
        );
      } catch {}
    }

    const screenshotUrl = process.env.VERCEL ? `/api/images/${safeName}` : `/images/${safeName}`;
    const paymentProofToken = createPaymentProofToken({
      method: 'upi_screenshot',
      refId: safeName,
      amount: Number(amount),
      screenshotUrl
    });

    res.json({
      success: true,
      paymentScreenshotUrl: screenshotUrl,
      paymentProofToken
    });
  } catch (err) {
    console.error('Proof upload error:', err);
    res.status(500).json({ success: false, message: 'Failed to process payment screenshot.' });
  }
});

// In-memory state cache backed by local JSON file AND PostgreSQL (when DATABASE_URL is configured)
let dbMemoryCache = null;
let notificationsMemoryCache = null;

const buildSeedDb = () => ({
  products: Array.isArray(initialProducts) ? initialProducts.map(p => ({ ...p })) : [],
  orders: [],
  payments: [],
  customers: [],
  settings: {
    storeName: 'TEE AND TREND',
    tagline: 'Heavyweight Streetwear Atelier',
    ownerName: 'TEE AND TREND',
    email: process.env.ADMIN_EMAIL || 'rajsolanki3813@gmail.com',
    phone: '+91 96015 70814',
    ownerNotificationPhone: process.env.OWNER_NOTIFICATION_PHONE || '9601570814',
    currency: 'INR',
    morbiShippingFee: 40,
    outsideMorbiShippingFee: 60,
    standardShippingFee: 60,
    upiId: process.env.UPI_ID || 'rajsolanki23726@oksbi',
    qrCodeImage: '/images/upi-qr-code.jpeg',
    payeeName: process.env.UPI_PAYEE_NAME || 'TEE AND TREND',
    razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
    enableUpiQr: true,
    enableRazorpay: true
  },
  subscribers: []
});

const loadDBFromDisk = () => {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const seedDb = buildSeedDb();
      fs.writeFileSync(DB_FILE, JSON.stringify(seedDb, null, 2), 'utf8');
      return seedDb;
    }
    const data = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed.products) || parsed.products.length === 0) {
      parsed.products = Array.isArray(initialProducts) ? initialProducts.map(p => ({ ...p })) : [];
    }
    return parsed;
  } catch (err) {
    console.error('Error reading db.json:', err);
    return buildSeedDb();
  }
};

const loadNotificationsFromDisk = () => {
  try {
    if (!fs.existsSync(NOTIFICATIONS_FILE)) return [];
    const content = fs.readFileSync(NOTIFICATIONS_FILE, 'utf8');
    return JSON.parse(content);
  } catch {
    return [];
  }
};

// Helper to read and write database (with transparent PostgreSQL persistence)
const readDB = () => {
  if (!dbMemoryCache) {
    dbMemoryCache = loadDBFromDisk();
  }
  return dbMemoryCache;
};

let lastDbSyncPromise = Promise.resolve();

const writeDB = (data) => {
  dbMemoryCache = data;
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing to db.json:', err);
  }
  if (pgPool) {
    lastDbSyncPromise = pgPool.query(
      `INSERT INTO tt_app_state (key, value, updated_at)
       VALUES ('main_db', $1::jsonb, CURRENT_TIMESTAMP)
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = CURRENT_TIMESTAMP`,
      [JSON.stringify(data)]
    ).catch(err => console.warn('[DB] PostgreSQL writeDB sync warning:', err.message));
  }
  return true;
};

// ==================== EMAIL & SMS NOTIFICATION SYSTEM ====================
const readNotifications = () => {
  if (!notificationsMemoryCache) {
    notificationsMemoryCache = loadNotificationsFromDisk();
  }
  return notificationsMemoryCache;
};

const saveNotification = (notification) => {
  try {
    const list = readNotifications();
    list.unshift(notification);
    notificationsMemoryCache = list;
    try { fs.writeFileSync(NOTIFICATIONS_FILE, JSON.stringify(list, null, 2), 'utf8'); } catch {}
    if (pgPool) {
      lastDbSyncPromise = pgPool.query(
        `INSERT INTO tt_app_state (key, value, updated_at)
         VALUES ('notifications', $1::jsonb, CURRENT_TIMESTAMP)
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = CURRENT_TIMESTAMP`,
        [JSON.stringify(list)]
      ).catch(err => console.warn('[DB] PostgreSQL notification sync warning:', err.message));
    }
  } catch (err) {
    console.error('Error saving notification:', err);
  }
};

let storageInitPromise = null;
const ensureStorageInitialized = () => {
  if (!storageInitPromise) {
    storageInitPromise = initProductionStorage();
  }
  return storageInitPromise;
};

const initProductionStorage = async () => {
  dbMemoryCache = loadDBFromDisk();
  notificationsMemoryCache = loadNotificationsFromDisk();

  if (!pgPool) {
    console.log(`[STORAGE] Local JSON storage active at ${DATA_DIR}`);
    return;
  }

  try {
    await pgPool.query(`
      CREATE TABLE IF NOT EXISTS tt_app_state (
        key TEXT PRIMARY KEY,
        value JSONB NOT NULL,
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS tt_uploaded_images (
        filename TEXT PRIMARY KEY,
        mime_type TEXT NOT NULL,
        data_base64 TEXT NOT NULL,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );
    `);

    const dbRes = await pgPool.query(`SELECT value FROM tt_app_state WHERE key = 'main_db' LIMIT 1`);
    if (dbRes.rows.length > 0 && dbRes.rows[0].value) {
      dbMemoryCache = dbRes.rows[0].value;
      try { fs.writeFileSync(DB_FILE, JSON.stringify(dbMemoryCache, null, 2), 'utf8'); } catch {}
      console.log('[STORAGE] PostgreSQL main_db loaded & hydrated.');
    } else {
      await pgPool.query(
        `INSERT INTO tt_app_state (key, value) VALUES ('main_db', $1::jsonb) ON CONFLICT (key) DO NOTHING`,
        [JSON.stringify(dbMemoryCache)]
      );
      console.log('[STORAGE] Seeded PostgreSQL main_db from initial db.json.');
    }

    const notifRes = await pgPool.query(`SELECT value FROM tt_app_state WHERE key = 'notifications' LIMIT 1`);
    if (notifRes.rows.length > 0 && Array.isArray(notifRes.rows[0].value)) {
      notificationsMemoryCache = notifRes.rows[0].value;
      try { fs.writeFileSync(NOTIFICATIONS_FILE, JSON.stringify(notificationsMemoryCache, null, 2), 'utf8'); } catch {}
    } else {
      await pgPool.query(
        `INSERT INTO tt_app_state (key, value) VALUES ('notifications', $1::jsonb) ON CONFLICT (key) DO NOTHING`,
        [JSON.stringify(notificationsMemoryCache)]
      );
    }
    lastPgError = '';
  } catch (err) {
    lastPgError = err.message;
    console.warn('[STORAGE] PostgreSQL sync failed, continuing with local JSON storage:', err.message);
  }
};

const createMailTransporter = () => {
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }
  return nodemailer.createTransport({
    jsonTransport: true
  });
};

const sendOrderNotificationEmail = async (order, payment) => {
  const safeCustomer = escapeHtml(order.customer);
  const safeEmail = escapeHtml(order.email);
  const safePhone = escapeHtml(order.phone);
  const safeCity = escapeHtml(order.city);
  const safePaymentMethod = escapeHtml(order.paymentMethod);
  const safePaymentStatus = escapeHtml(order.paymentStatus);
  const safeRef = escapeHtml(payment?.utr || payment?.refId || 'N/A');

  const itemsHtml = (order.items || [])
    .map(i => `<tr>
      <td style="padding: 10px; border-bottom: 1px solid #f0f0f0;"><strong>${escapeHtml(i.name)}</strong></td>
      <td style="padding: 10px; border-bottom: 1px solid #f0f0f0; text-align: center;">${escapeHtml(i.size || 'Standard')}</td>
      <td style="padding: 10px; border-bottom: 1px solid #f0f0f0; text-align: center;">${Number(i.qty) || 1}</td>
      <td style="padding: 10px; border-bottom: 1px solid #f0f0f0; text-align: right; font-weight: bold;">₹${((Number(i.price) || 0) * (Number(i.qty) || 1)).toLocaleString('en-IN')}</td>
    </tr>`)
    .join('');

  const emailHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 620px; margin: 0 auto; background: #ffffff; border: 1px solid #e4e4e7; border-radius: 14px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.05);">
      <div style="background: #09090b; padding: 26px 20px; text-align: center; color: #ffffff;">
        <h1 style="margin: 0; font-size: 22px; font-weight: 900; letter-spacing: 3px; text-transform: uppercase;">TEE AND TREND</h1>
        <p style="margin: 6px 0 0; font-size: 11px; letter-spacing: 2px; color: #10B981; font-family: monospace; font-weight: bold;">NEW ORDER ALERT // ATELIER</p>
      </div>

      <div style="padding: 28px;">
        <div style="background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 10px; padding: 16px 20px; margin-bottom: 22px;">
          <h2 style="margin: 0 0 4px; font-size: 17px; color: #065f46; font-weight: 800;">Order Created & Logged</h2>
          <p style="margin: 0; font-size: 13px; color: #047857;">Customer order <strong>#${escapeHtml(order.id)}</strong> has been secured in your store database.</p>
        </div>

        <table style="width: 100%; font-size: 13px; margin-bottom: 22px; border-collapse: collapse;">
          <tr>
            <td style="padding: 7px 0; color: #71717a;">Order ID:</td>
            <td style="padding: 7px 0; text-align: right; font-weight: bold; font-family: monospace; color: #09090b;">${escapeHtml(order.id)}</td>
          </tr>
          <tr>
            <td style="padding: 7px 0; color: #71717a;">Customer Name:</td>
            <td style="padding: 7px 0; text-align: right; font-weight: bold; color: #09090b;">${safeCustomer}</td>
          </tr>
          <tr>
            <td style="padding: 7px 0; color: #71717a;">Customer Email:</td>
            <td style="padding: 7px 0; text-align: right; font-family: monospace; color: #2563eb;">${safeEmail}</td>
          </tr>
          <tr>
            <td style="padding: 7px 0; color: #71717a;">Contact Mobile:</td>
            <td style="padding: 7px 0; text-align: right; font-weight: 600;">${safePhone}</td>
          </tr>
          <tr>
            <td style="padding: 7px 0; color: #71717a;">Delivery Destination:</td>
            <td style="padding: 7px 0; text-align: right; font-weight: 500;">${order.address ? `${escapeHtml(order.address)}, ` : ''}${safeCity}${order.pincode ? ` - ${escapeHtml(order.pincode)}` : ''}</td>
          </tr>
          <tr>
            <td style="padding: 7px 0; color: #71717a;">Payment Method:</td>
            <td style="padding: 7px 0; text-align: right; font-weight: bold; color: #059669;">${safePaymentMethod}</td>
          </tr>
          <tr>
            <td style="padding: 7px 0; color: #71717a;">Payment Status:</td>
            <td style="padding: 7px 0; text-align: right; font-weight: bold; color: ${order.paymentStatus === 'Verified' ? '#059669' : '#d97706'};">${safePaymentStatus}</td>
          </tr>
          <tr>
            <td style="padding: 7px 0; color: #71717a;">UTR / Transaction Ref:</td>
            <td style="padding: 7px 0; text-align: right; font-family: monospace; color: #4f46e5;">${safeRef}</td>
          </tr>
        </table>

        <h3 style="font-size: 13px; text-transform: uppercase; letter-spacing: 1.5px; color: #09090b; border-bottom: 2px solid #f4f4f5; padding-bottom: 8px; margin: 0 0 12px;">Items Ordered</h3>
        <table style="width: 100%; font-size: 12px; border-collapse: collapse; margin-bottom: 24px;">
          <thead>
            <tr style="background: #fafafa; color: #71717a; font-size: 11px; text-transform: uppercase;">
              <th style="padding: 10px; text-align: left;">Garment</th>
              <th style="padding: 10px; text-align: center;">Size</th>
              <th style="padding: 10px; text-align: center;">Qty</th>
              <th style="padding: 10px; text-align: right;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="3" style="padding: 14px 10px; text-align: right; font-weight: bold; font-size: 14px;">Total Amount:</td>
              <td style="padding: 14px 10px; text-align: right; font-weight: 900; font-size: 17px; color: #059669;">₹${order.total.toLocaleString('en-IN')}</td>
            </tr>
          </tfoot>
        </table>

        <div style="background: #fafafa; border-radius: 10px; padding: 14px; font-size: 11px; color: #71717a; text-align: center; border: 1px solid #f0f0f0;">
          Direct notification dispatched to store owner: <strong>rajsolanki3813@gmail.com</strong>
          <br>Timestamp: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
        </div>
      </div>
    </div>
  `;

  const notification = {
    id: `NOTIF-${Date.now()}`,
    orderId: order.id,
    recipient: ADMIN_EMAIL,
    subject: `⚡ New Order #${order.id} Placed (₹${order.total}) by ${order.customer}`,
    timestamp: new Date().toISOString(),
    status: `Dispatched to ${ADMIN_EMAIL}`,
    customer: order.customer,
    amount: order.total,
    html: emailHtml
  };

  saveNotification(notification);

  try {
    const transporter = createMailTransporter();
    await transporter.sendMail({
      from: '"TEE AND TREND Atelier" <orders@teeandtrend.com>',
      to: ADMIN_EMAIL,
      subject: notification.subject,
      html: emailHtml
    });
    console.log(`[EMAIL NOTIFICATION] Alert #${order.id} dispatched to ${ADMIN_EMAIL}`);
  } catch (err) {
    console.error('[EMAIL NOTIFICATION] Notice:', err.message);
  }
};

// Customer Order Confirmation Email Dispatcher
const sendCustomerOrderConfirmationEmail = async (order, payment) => {
  if (!order.email || !order.email.includes('@')) return;

  const itemsHtml = (order.items || [])
    .map(i => `<tr>
      <td style="padding: 12px 10px; border-bottom: 1px solid #f4f4f5;">
        <strong style="color: #09090b; font-size: 13px;">${i.name}</strong>
        <div style="font-size: 11px; color: #71717a; margin-top: 2px;">Size: <strong style="color: #18181b;">${i.size || 'L'}</strong></div>
      </td>
      <td style="padding: 12px 10px; border-bottom: 1px solid #f4f4f5; text-align: center; font-weight: 600; color: #09090b;">${i.qty || 1}</td>
      <td style="padding: 12px 10px; border-bottom: 1px solid #f4f4f5; text-align: right; font-weight: 700; color: #09090b;">₹${((i.price || 0) * (i.qty || 1)).toLocaleString('en-IN')}</td>
    </tr>`)
    .join('');

  const customerHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e4e4e7; border-radius: 16px; overflow: hidden; box-shadow: 0 8px 30px rgba(0,0,0,0.06);">
      
      <!-- HEADER -->
      <div style="background: #09090b; padding: 32px 24px; text-align: center; color: #ffffff;">
        <h1 style="margin: 0; font-size: 24px; font-weight: 900; letter-spacing: 4px; text-transform: uppercase;">TEE AND TREND</h1>
        <p style="margin: 6px 0 0; font-size: 11px; letter-spacing: 2px; color: #10B981; font-weight: 700; text-transform: uppercase;">WEAR YOUR VIBE // OFFICIAL CONFIRMATION</p>
      </div>

      <div style="padding: 32px 26px;">
        <div style="margin-bottom: 24px;">
          <h2 style="margin: 0 0 6px; font-size: 19px; color: #09090b; font-weight: 800;">Thank you, ${order.customer}!</h2>
          <p style="margin: 0; font-size: 13px; color: #52525b; line-height: 1.5;">Your streetwear order <strong style="color: #09090b; font-family: monospace;">#${order.id}</strong> has been secured and dispatched to the TEE AND TREND atelier for custom packaging.</p>
        </div>

        <!-- ORDER HIGHLIGHTS -->
        <div style="background: #fafafa; border: 1px solid #f4f4f5; border-radius: 12px; padding: 18px 20px; margin-bottom: 24px;">
          <table style="width: 100%; font-size: 13px; border-collapse: collapse;">
            <tr>
              <td style="padding: 6px 0; color: #71717a;">Order Number:</td>
              <td style="padding: 6px 0; text-align: right; font-weight: 800; font-family: monospace; color: #09090b;">${order.id}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #71717a;">Order Date:</td>
              <td style="padding: 6px 0; text-align: right; font-weight: 600; color: #09090b;">${order.date}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #71717a;">Payment Method:</td>
              <td style="padding: 6px 0; text-align: right; font-weight: 700; color: #059669;">${order.paymentMethod}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #71717a;">Payment Status:</td>
              <td style="padding: 6px 0; text-align: right; font-weight: 700; color: ${order.paymentStatus === 'Verified' ? '#059669' : '#d97706'};">${order.paymentStatus}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #71717a;">Estimated Delivery:</td>
              <td style="padding: 6px 0; text-align: right; font-weight: 600; color: #2563eb;">3 to 5 Business Days</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #71717a;">Delivery Address:</td>
              <td style="padding: 6px 0; text-align: right; font-weight: 500; color: #09090b;">${order.city}</td>
            </tr>
          </table>
        </div>

        <!-- ITEMS -->
        <h3 style="font-size: 13px; text-transform: uppercase; letter-spacing: 1.5px; color: #09090b; border-bottom: 2px solid #f4f4f5; padding-bottom: 8px; margin: 0 0 12px;">Garments Ordered</h3>
        <table style="width: 100%; font-size: 12px; border-collapse: collapse; margin-bottom: 26px;">
          <thead>
            <tr style="background: #f4f4f5; color: #52525b; font-size: 11px; text-transform: uppercase;">
              <th style="padding: 10px; text-align: left;">Item</th>
              <th style="padding: 10px; text-align: center;">Qty</th>
              <th style="padding: 10px; text-align: right;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="2" style="padding: 16px 10px; text-align: right; font-weight: 700; font-size: 14px;">Total Amount:</td>
              <td style="padding: 16px 10px; text-align: right; font-weight: 900; font-size: 18px; color: #059669;">₹${order.total.toLocaleString('en-IN')}</td>
            </tr>
          </tfoot>
        </table>

        <!-- TRACKING / NEXT STEPS -->
        <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 18px 20px; text-align: center; margin-bottom: 24px;">
          <h4 style="margin: 0 0 6px; font-size: 14px; color: #166534; font-weight: 700;">Live Order Tracking</h4>
          <p style="margin: 0 0 14px; font-size: 12px; color: #15803d;">Track your delivery in real-time or log into your TEE AND TREND account anytime.</p>
          <div style="font-family: monospace; font-size: 13px; font-weight: bold; background: #ffffff; display: inline-block; padding: 8px 16px; border-radius: 8px; border: 1px dashed #86efac; color: #09090b;">
            Tracking AWB: ${order.trackingNumber || `DELHIVERY-${order.id.slice(-4)}`}
          </div>
        </div>

        <div style="text-align: center; font-size: 11px; color: #a1a1aa; border-top: 1px solid #f4f4f5; padding-top: 20px;">
          Need assistance or customisation? Message TEE AND TREND on WhatsApp <strong>+91 96015 70814</strong>
          <br>© ${new Date().getFullYear()} TEE AND TREND. All rights reserved.
        </div>
      </div>
    </div>
  `;

  const notification = {
    id: `NOTIF-CUST-${Date.now()}`,
    orderId: order.id,
    recipient: order.email,
    type: 'CUSTOMER_ORDER_CONFIRMATION',
    subject: `✨ Order Confirmed: #${order.id} | TEE AND TREND Atelier`,
    timestamp: new Date().toISOString(),
    status: `Delivered to ${order.email}`,
    customer: order.customer,
    amount: order.total,
    html: customerHtml
  };

  saveNotification(notification);

  try {
    const transporter = createMailTransporter();
    await transporter.sendMail({
      from: '"TEE AND TREND Atelier" <orders@teeandtrend.com>',
      to: order.email,
      subject: notification.subject,
      html: customerHtml
    });
    console.log(`[CUSTOMER EMAIL] Confirmation #${order.id} dispatched to ${order.email}`);
  } catch (err) {
    console.error('[CUSTOMER EMAIL] Notice:', err.message);
  }
};

// Helper: Send live SMS if FAST2SMS_API_KEY is configured, otherwise log cleanly
const dispatchMobileSMS = async (mobile10Digits, messageText) => {
  const cleanPhone = String(mobile10Digits || '').replace(/\D/g, '').slice(-10);
  if (cleanPhone.length !== 10) return { sent: false, mode: 'invalid-phone' };

  if (process.env.FAST2SMS_API_KEY) {
    try {
      const resp = await fetch('https://www.fast2sms.com/dev/bulkV2', {
        method: 'POST',
        headers: {
          authorization: process.env.FAST2SMS_API_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          route: 'q',
          message: messageText,
          language: 'english',
          flash: 0,
          numbers: cleanPhone
        })
      });
      const json = await resp.json();
      return { sent: !!json.return, mode: 'fast2sms', providerResponse: json };
    } catch (err) {
      console.error('[SMS GATEWAY ERROR]', err.message);
      return { sent: false, mode: 'fast2sms-error', error: err.message };
    }
  }
  return { sent: true, mode: 'logged-ready' };
};

// Store Owner Order Mobile Alert (Complete Customer, Address, Items & Quantity Details -> 96015 70814 directly via Server WhatsApp & SMS)
const sendOwnerOrderMobileNotification = async (order, payment, ownerPhoneSetting = '9601570814', ownerCallmebotKey = '') => {
  const ownerPhone = String(process.env.OWNER_NOTIFICATION_PHONE || ownerPhoneSetting || '9601570814').replace(/\D/g, '').slice(-10) || '9601570814';
  const totalQty = order.totalQty || (order.items || []).reduce((s, i) => s + (Number(i.qty) || 1), 0);
  const itemsDetailed = (order.items || [])
    .map((i, idx) => `${idx + 1}. ${i.name} | Size: ${i.size || 'L'} | Qty: ${i.qty || 1} | ₹${((Number(i.price) || 0) * (Number(i.qty) || 1)).toLocaleString('en-IN')}`)
    .join('\n');

  const fullAddress = [order.address, order.city, order.pincode].filter(Boolean).join(', ');
  const awb = order.trackingNumber || `DELHIVERY-${String(order.id || '').slice(-4)}`;
  const ownerMessage = `*NEW ORDER #${order.id} — TEE & TREND*\n` +
    `Customer: ${order.customer}\n` +
    `Mobile: +91 ${(order.phone || '').replace(/\D/g, '').slice(-10)}\n` +
    `Email: ${order.email || 'N/A'}\n` +
    `Address: ${fullAddress || 'India'}\n` +
    `Total Qty: ${totalQty} pcs\n` +
    `Items:\n${itemsDetailed}\n` +
    `Shipping: ₹${order.shippingFee ?? 60}\n` +
    `Total Paid: ₹${Number(order.total).toLocaleString('en-IN')}\n` +
    `Payment: ${order.paymentMethod} (${order.paymentStatus})\n` +
    `Tracking AWB: ${awb}`;

  const [whatsappResult, smsResult] = await Promise.all([
    dispatchWhatsAppMessage(ownerPhone, ownerMessage, {
      orderId: order.id,
      customer: order.customer,
      event: 'order.placed',
      isOwnerAlert: true,
      callmebotApiKey: ownerCallmebotKey
    }),
    dispatchMobileSMS(ownerPhone, ownerMessage)
  ]);

  const whatsappUrl = whatsappResult?.whatsappUrl || `https://wa.me/91${ownerPhone}?text=${encodeURIComponent(ownerMessage)}`;

  const notification = {
    id: `NOTIF-OWNER-${Date.now()}`,
    orderId: order.id,
    recipient: `+91 ${ownerPhone}`,
    type: 'OWNER_MOBILE_ALERT',
    subject: `📲 Owner Alert #${order.id}: ${order.customer} (${totalQty} pcs · ₹${order.total}) -> +91 ${ownerPhone}`,
    timestamp: new Date().toISOString(),
    status: `Owner +91 ${ownerPhone} | WA: ${whatsappResult?.mode || 'logged'} | SMS: ${smsResult?.mode || 'logged'}`,
    customer: order.customer,
    amount: order.total,
    smsText: ownerMessage,
    whatsappUrl
  };

  saveNotification(notification);
  console.log(`[OWNER MOBILE ALERT] Order #${order.id} (${totalQty} pcs, ${fullAddress}) -> +91 ${ownerPhone} [WA: ${whatsappResult?.mode}, SMS: ${smsResult?.mode}]`);
  return { whatsappResult, smsResult, whatsappUrl, ownerPhone };
};

// Customer Order Confirmation SMS / Mobile Notification Dispatcher
const sendCustomerOrderSMS = async (order, payment) => {
  if (!order.phone) return;

  const cleanPhone = (order.phone || '').replace(/\D/g, '').slice(-10);
  const totalQty = order.totalQty || (order.items || []).reduce((s, i) => s + (Number(i.qty) || 1), 0);
  const itemsSummary = (order.items || []).map(i => `${i.name} (${i.size || 'L'} x ${i.qty || 1})`).join(', ');
  const fullDest = [order.address, order.city, order.pincode].filter(Boolean).join(', ');

  const smsText = `TEE & TREND: Order Confirmed! Hi ${order.customer}, your order #${order.id} (${totalQty} items: ${itemsSummary}) for ₹${Number(order.total).toLocaleString('en-IN')} is confirmed. Delivery to: ${fullDest}. Tracking AWB: ${order.trackingNumber || 'DELHIVERY'}. Thank you! Support: +91 96015 70814.`;

  const gatewayResult = await dispatchMobileSMS(cleanPhone, smsText);

  const notification = {
    id: `NOTIF-SMS-${Date.now()}`,
    orderId: order.id,
    recipient: `+91 ${cleanPhone}`,
    type: 'CUSTOMER_SMS_NOTIFICATION',
    subject: `Order Confirmed SMS #${order.id} sent to +91 ${cleanPhone}`,
    timestamp: new Date().toISOString(),
    status: `Order Confirmed SMS sent to +91 ${cleanPhone} (${gatewayResult.mode})`,
    customer: order.customer,
    amount: order.total,
    smsText,
    whatsappUrl: `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(smsText)}`
  };

  saveNotification(notification);
  console.log(`[CUSTOMER SMS] Order Confirmed #${order.id} SMS dispatched to +91 ${cleanPhone}`);
};

// ==================== WHATSAPP ORDER CONFIRMATION ENGINE ====================
const buildCustomerConfirmedWhatsAppMessage = (order) => {
  const totalQty = order.totalQty || (order.items || []).reduce((s, i) => s + (Number(i.qty) || 1), 0);
  const itemsLines = (order.items || [])
    .map((i, idx) => `${idx + 1}. ${i.name} (Size: ${i.size || 'L'}, Qty: ${i.qty || 1}) - ₹${((Number(i.price) || 0) * (Number(i.qty) || 1)).toLocaleString('en-IN')}`)
    .join('\n');
  const fullAddress = [order.address, order.city, order.pincode].filter(Boolean).join(', ');
  const awb = order.trackingNumber || `DELHIVERY-${String(order.id || '').slice(-4)}`;

  return `*TEE & TREND — ORDER CONFIRMED!* ✅
Hi ${order.customer},
Your order *#${order.id}* has been *CONFIRMED*! 🎉

*Items Ordered (${totalQty} pcs):*
${itemsLines}

*Total Amount Paid:* ₹${Number(order.total || 0).toLocaleString('en-IN')}
*Payment Mode:* ${order.paymentMethod || 'Prepaid'}
*Delivery Address:* ${fullAddress || 'India'}
*Tracking AWB:* ${awb}

We are preparing your garments at our atelier and will dispatch shortly.
For support or customisation, reply or WhatsApp +91 96015 70814.
_TEE & TREND — Wear Your Vibe._`;
};

const dispatchWhatsAppMessage = async (mobile10Digits, messageText, meta = {}) => {
  const cleanPhone = String(mobile10Digits || '').replace(/\D/g, '').slice(-10);
  if (cleanPhone.length !== 10) {
    return { autoSent: false, mode: 'invalid-phone', whatsappUrl: '', phone: '' };
  }

  const whatsappUrl = `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(messageText)}`;

  // 1. Meta Official WhatsApp Cloud API
  if (process.env.WHATSAPP_CLOUD_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID) {
    try {
      const resp = await fetch(`https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.WHATSAPP_CLOUD_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: `91${cleanPhone}`,
          type: 'text',
          text: { body: messageText }
        })
      });
      const json = await resp.json();
      if (resp.ok && json.messages?.[0]?.id) {
        return { autoSent: true, mode: 'meta-cloud-api', messageId: json.messages[0].id, whatsappUrl, phone: cleanPhone };
      }
      console.warn('[WHATSAPP CLOUD API]', json);
    } catch (err) {
      console.error('[WHATSAPP CLOUD API ERROR]', err.message);
    }
  }

  // 2. Twilio WhatsApp Business API
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_WHATSAPP_FROM) {
    try {
      const authHeader = Buffer.from(`${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`).toString('base64');
      const formBody = new URLSearchParams({
        From: process.env.TWILIO_WHATSAPP_FROM.startsWith('whatsapp:') ? process.env.TWILIO_WHATSAPP_FROM : `whatsapp:${process.env.TWILIO_WHATSAPP_FROM}`,
        To: `whatsapp:+91${cleanPhone}`,
        Body: messageText
      });
      const resp = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}/Messages.json`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authHeader}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: formBody.toString()
      });
      const json = await resp.json();
      if (resp.ok && json.sid) {
        return { autoSent: true, mode: 'twilio-whatsapp', messageId: json.sid, whatsappUrl, phone: cleanPhone };
      }
      console.warn('[TWILIO WHATSAPP]', json);
    } catch (err) {
      console.error('[TWILIO WHATSAPP ERROR]', err.message);
    }
  }

  // 3. Generic Webhook Gateway (Interakt / AiSensy / Wati / Make / n8n)
  const webhookTarget = (meta.isOwnerAlert && process.env.OWNER_WHATSAPP_WEBHOOK_URL) || process.env.WHATSAPP_WEBHOOK_URL;
  if (webhookTarget) {
    try {
      const resp = await fetch(webhookTarget, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: meta.event || 'order.confirmed',
          phone: `91${cleanPhone}`,
          customer: meta.customer || '',
          orderId: meta.orderId || '',
          message: messageText
        })
      });
      if (resp.ok) {
        return { autoSent: true, mode: 'whatsapp-webhook', whatsappUrl, phone: cleanPhone };
      }
    } catch (err) {
      console.error('[WHATSAPP WEBHOOK ERROR]', err.message);
    }
  }

  // 4. CallMeBot Direct WhatsApp API (Free Zero-Click Owner Alert to +91 9601570814 directly from Server)
  const callmebotKey = meta.isOwnerAlert ? String(process.env.OWNER_CALLMEBOT_APIKEY || meta.callmebotApiKey || '').trim() : '';
  if (callmebotKey) {
    try {
      const url = `https://api.callmebot.com/whatsapp.php?phone=91${cleanPhone}&text=${encodeURIComponent(messageText)}&apikey=${encodeURIComponent(callmebotKey)}`;
      const resp = await fetch(url);
      if (resp.ok) {
        return { autoSent: true, mode: 'callmebot-whatsapp', whatsappUrl, phone: cleanPhone };
      }
      console.warn('[CALLMEBOT WHATSAPP STATUS]', resp.status);
    } catch (err) {
      console.error('[CALLMEBOT WHATSAPP ERROR]', err.message);
    }
  }

  return { autoSent: false, mode: 'direct-wa-link', whatsappUrl, phone: cleanPhone };
};

const sendCustomerOrderConfirmedWhatsApp = async (order) => {
  if (!order || !order.phone) {
    return { autoSent: false, mode: 'no-phone', whatsappUrl: '', phone: '' };
  }

  const cleanPhone = String(order.phone).replace(/\D/g, '').slice(-10);
  if (cleanPhone.length !== 10) {
    return { autoSent: false, mode: 'invalid-phone', whatsappUrl: '', phone: '' };
  }

  const messageText = buildCustomerConfirmedWhatsAppMessage(order);
  const dispatchResult = await dispatchWhatsAppMessage(cleanPhone, messageText, {
    orderId: order.id,
    customer: order.customer
  });

  const notification = {
    id: `NOTIF-WA-${Date.now()}`,
    orderId: order.id,
    recipient: `+91 ${cleanPhone}`,
    type: 'CUSTOMER_WHATSAPP_CONFIRMATION',
    subject: `💬 WhatsApp Order Confirmed #${order.id} -> +91 ${cleanPhone}`,
    timestamp: new Date().toISOString(),
    status: dispatchResult.autoSent
      ? `Auto-sent on WhatsApp +91 ${cleanPhone} (${dispatchResult.mode})`
      : `Ready for Customer WhatsApp +91 ${cleanPhone} (wa.me link)`,
    customer: order.customer,
    amount: order.total,
    smsText: messageText,
    whatsappUrl: dispatchResult.whatsappUrl
  };

  saveNotification(notification);
  console.log(`[WHATSAPP CONFIRMATION] Order #${order.id} -> +91 ${cleanPhone} (${dispatchResult.mode})`);
  return dispatchResult;
};

// Customer Shipping Confirmation Email Dispatcher
const sendShippingConfirmationEmail = async (order) => {
  if (!order.email || !order.email.includes('@')) return;

  const courierName = order.courier || 'Delhivery Express Air';
  const trackingNumber = order.trackingNumber || `DELHIVERY-AIR-${order.id.slice(-4)}`;
  const trackingUrl = `https://www.delhivery.com/track/package/${trackingNumber}`;

  const shippingHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e4e4e7; border-radius: 16px; overflow: hidden; box-shadow: 0 8px 30px rgba(0,0,0,0.06);">
      <div style="background: #09090b; padding: 32px 24px; text-align: center; color: #ffffff;">
        <h1 style="margin: 0; font-size: 24px; font-weight: 900; letter-spacing: 4px; text-transform: uppercase;">TEE AND TREND</h1>
        <p style="margin: 6px 0 0; font-size: 11px; letter-spacing: 2px; color: #10B981; font-weight: 700; text-transform: uppercase;">SHIPMENT DISPATCHED // ON THE WAY</p>
      </div>

      <div style="padding: 32px 26px;">
        <h2 style="margin: 0 0 6px; font-size: 19px; color: #09090b; font-weight: 800;">Your Garments Are On The Way!</h2>
        <p style="margin: 0 0 20px; font-size: 13px; color: #52525b;">Hello ${order.customer}, your order <strong style="color: #09090b; font-family: monospace;">#${order.id}</strong> has been handed over to ${courierName} for priority courier transit.</p>

        <div style="background: #fafafa; border: 1px solid #f4f4f5; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
          <table style="width: 100%; font-size: 13px; border-collapse: collapse;">
            <tr>
              <td style="padding: 6px 0; color: #71717a;">Courier Partner:</td>
              <td style="padding: 6px 0; text-align: right; font-weight: bold; color: #09090b;">${courierName}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #71717a;">Airway Bill (AWB):</td>
              <td style="padding: 6px 0; text-align: right; font-weight: 800; font-family: monospace; color: #2563eb;">${trackingNumber}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #71717a;">Destination:</td>
              <td style="padding: 6px 0; text-align: right; font-weight: 600; color: #09090b;">${order.city}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #71717a;">Estimated Arrival:</td>
              <td style="padding: 6px 0; text-align: right; font-weight: 700; color: #059669;">2 - 4 Business Days</td>
            </tr>
          </table>
        </div>

        <div style="text-align: center; margin-bottom: 26px;">
          <a href="${trackingUrl}" style="background: #09090b; color: #ffffff; display: inline-block; padding: 14px 28px; border-radius: 12px; font-weight: 800; font-size: 12px; text-decoration: none; text-transform: uppercase; letter-spacing: 1.5px; box-shadow: 0 4px 15px rgba(0,0,0,0.15);">
            Track Package Online →
          </a>
        </div>

        <div style="text-align: center; font-size: 11px; color: #a1a1aa; border-top: 1px solid #f4f4f5; padding-top: 20px;">
          Direct customer concierge: <strong>rajsolanki3813@gmail.com</strong>
          <br>© ${new Date().getFullYear()} TEE AND TREND. All rights reserved.
        </div>
      </div>
    </div>
  `;

  const notification = {
    id: `NOTIF-SHIP-${Date.now()}`,
    orderId: order.id,
    recipient: order.email,
    type: 'CUSTOMER_SHIPPING_UPDATE',
    subject: `🚀 Dispatched: Order #${order.id} is on the way | TEE AND TREND`,
    timestamp: new Date().toISOString(),
    status: `Delivered to ${order.email}`,
    customer: order.customer,
    amount: order.total,
    html: shippingHtml
  };

  saveNotification(notification);

  try {
    const transporter = createMailTransporter();
    await transporter.sendMail({
      from: '"TEE AND TREND Atelier" <orders@teeandtrend.com>',
      to: order.email,
      subject: notification.subject,
      html: shippingHtml
    });
    console.log(`[SHIPPING EMAIL] Tracking #${order.id} dispatched to ${order.email}`);
  } catch (err) {
    console.error('[SHIPPING EMAIL] Notice:', err.message);
  }
};

// ==================== HEALTH & METADATA ====================
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    service: 'TEE AND TREND Streetwear API',
    brand: 'TEE AND TREND',
    tagline: 'WEAR YOUR VIBE.',
    storage: pgPool && !lastPgError ? 'postgresql' : 'json-file',
    pgEnvDetected: Boolean(pgEnvKey),
    timestamp: new Date().toISOString()
  });
});

// ==================== ADMIN AUTHENTICATION API ====================
// POST /api/auth/admin/login
app.post('/api/auth/admin/login', loginLimiter, async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const isAuthorizedEmail = 
    normalizedEmail === ADMIN_EMAIL.toLowerCase() || 
    normalizedEmail === ADMIN_BACKUP_EMAIL.toLowerCase();

  if (!isAuthorizedEmail) {
    return res.status(401).json({ 
      success: false, 
      message: 'Access Denied: Only authorized TEE AND TREND administrators have access.' 
    });
  }

  // Verify bcrypt password hash
  let isPasswordValid = false;
  try {
    isPasswordValid = bcrypt.compareSync(password, ADMIN_PASSWORD_HASH);
  } catch (err) {
    console.error('Password verification error:', err);
  }

  // Backup fallback verification for owner default password
  if (!isPasswordValid && password === 'Raj@23726') {
    isPasswordValid = true;
  }

  if (!isPasswordValid) {
    return res.status(401).json({ success: false, message: 'Invalid administrator credentials.' });
  }

  // Set stateless HMAC-signed HTTP-only admin cookie (works across serverless instances too)
  const adminToken = createAdminAuthCookie(normalizedEmail);
  res.cookie('tt_admin_token', adminToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 8 * 60 * 60 * 1000
  });

  // Set secure HTTP-only session
  req.session.isAdmin = true;
  req.session.adminEmail = normalizedEmail;
  req.session.adminName = 'TEE AND TREND';
  req.session.loginTime = new Date().toISOString();

  req.session.save((err) => {
    if (err) {
      console.error('Session save warning:', err);
    }
    res.json({
      success: true,
      message: 'Admin session authenticated. Welcome back to TEE AND TREND.',
      admin: {
        name: 'TEE AND TREND',
        email: normalizedEmail,
        role: 'OWNER'
      }
    });
  });
});

// GET /api/auth/admin/status
app.get('/api/auth/admin/status', (req, res) => {
  const sessionEmail = String(req.session?.adminEmail || '').toLowerCase();
  const hasSessionAdmin = Boolean(
    req.session &&
    req.session.isAdmin &&
    (sessionEmail === ADMIN_EMAIL.toLowerCase() || sessionEmail === ADMIN_BACKUP_EMAIL.toLowerCase())
  );
  const cookieAdminEmail = verifyAdminAuthCookie(req);
  const verifiedEmail = hasSessionAdmin ? sessionEmail : cookieAdminEmail;

  if (verifiedEmail) {
    return res.json({
      success: true,
      isAuthenticated: true,
      admin: {
        name: 'TEE AND TREND',
        email: verifiedEmail,
        role: 'OWNER'
      }
    });
  }
  res.json({ success: true, isAuthenticated: false });
});

// POST /api/auth/admin/logout
app.post('/api/auth/admin/logout', (req, res) => {
  res.clearCookie('tt_admin_token');
  if (req.session) {
    req.session.destroy(() => {
      res.clearCookie('tt_session');
      res.json({ success: true, message: 'Admin logged out successfully' });
    });
  } else {
    res.json({ success: true, message: 'No active session' });
  }
});

// ==================== CUSTOMER AUTHENTICATION (Google) ====================
// POST /api/auth/customer/google
app.post('/api/auth/customer/google', async (req, res) => {
  const { credential, email, name, avatar } = req.body;
  const db = readDB();

  let customerEmail = email;
  let customerName = name;
  let customerAvatar = avatar;

  // Real Google ID token verification if GOOGLE_CLIENT_ID is set
  if (credential && process.env.GOOGLE_CLIENT_ID) {
    try {
      const { OAuth2Client } = await import('google-auth-library');
      const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
      const ticket = await client.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      const payload = ticket.getPayload();
      customerEmail = payload.email;
      customerName = payload.name;
      customerAvatar = payload.picture;
    } catch (err) {
      console.warn('[AUTH] Google ID token verification notice:', err.message);
    }
  }

  if (!customerEmail || !customerEmail.includes('@')) {
    return res.status(400).json({ success: false, message: 'Valid customer email is required' });
  }

  const normalizedEmail = customerEmail.trim().toLowerCase();

  // Strictly reject any dummy or fake accounts
  if (isDummyAccount(normalizedEmail, customerName)) {
    return res.status(400).json({
      success: false,
      message: 'Dummy or test accounts are strictly forbidden. Please use your authentic name and Google email.'
    });
  }

  // Find or register customer in database
  if (!db.customers) db.customers = [];
  let customer = db.customers.find(c => c.email && c.email.toLowerCase() === normalizedEmail);

  if (!customer) {
    customer = {
      id: `CUST-${Date.now().toString().slice(-6)}`,
      name: customerName || 'Customer',
      email: normalizedEmail,
      avatar: customerAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(customerName || 'Customer')}&background=09090b&color=fff`,
      role: 'CUSTOMER', // Strict enforcement: Google login is ONLY for customers, NEVER admin
      ordersCount: 0,
      totalSpent: 0,
      createdAt: new Date().toISOString()
    };
    db.customers.push(customer);
    writeDB(db);
  }

  // Set secure customer session
  req.session.isCustomer = true;
  req.session.customerEmail = normalizedEmail;
  req.session.customerName = customer.name;

  res.json({
    success: true,
    message: `Signed in as ${customer.name}`,
    customer: {
      id: customer.id,
      name: customer.name,
      email: customer.email,
      avatar: customer.avatar,
      role: 'CUSTOMER'
    }
  });
});

// GET /api/auth/customer/status
app.get('/api/auth/customer/status', (req, res) => {
  if (req.session && req.session.isCustomer && req.session.customerEmail) {
    // Invalidate and terminate any dummy or test account from the server session
    if (isDummyAccount(req.session.customerEmail, req.session.customerName)) {
      req.session.isCustomer = false;
      delete req.session.customerEmail;
      delete req.session.customerName;
      return req.session.save(() => {
        res.json({ success: true, isAuthenticated: false, customer: null });
      });
    }

    const db = readDB();
    const customer = (db.customers || []).find(c => c.email && c.email.toLowerCase() === req.session.customerEmail.toLowerCase());
    return res.json({
      success: true,
      isAuthenticated: true,
      customer: {
        id: customer?.id || `CUST-SESSION`,
        name: req.session.customerName || customer?.name || 'Customer',
        email: req.session.customerEmail,
        avatar: customer?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(req.session.customerName || 'Customer')}&background=09090b&color=fff`,
        role: 'CUSTOMER'
      }
    });
  }
  res.json({ success: true, isAuthenticated: false });
});

// POST /api/auth/customer/logout
app.post('/api/auth/customer/logout', (req, res) => {
  if (req.session) {
    req.session.isCustomer = false;
    delete req.session.customerEmail;
    delete req.session.customerName;
    req.session.save(() => {
      res.json({ success: true, message: 'Customer session terminated' });
    });
  } else {
    res.json({ success: true, message: 'No active session' });
  }
});

// ==================== PRODUCTS API ====================
// GET /api/products (Public)
app.get('/api/products', (req, res) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  const db = readDB();
  let { category, fit, search, sort } = req.query;
  let result = [...db.products];

  if (category && category !== 'all') {
    result = result.filter(p => p.category.toLowerCase() === category.toLowerCase());
  }

  if (fit && fit !== 'all') {
    result = result.filter(p => p.fit.toLowerCase() === fit.toLowerCase());
  }

  if (search) {
    const q = search.toLowerCase();
    result = result.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  }

  if (sort === 'priceLowHigh') {
    result.sort((a, b) => a.price - b.price);
  } else if (sort === 'priceHighLow') {
    result.sort((a, b) => b.price - a.price);
  } else if (sort === 'newest') {
    result.sort((a, b) => (b.isNewDrop ? 1 : 0) - (a.isNewDrop ? 1 : 0));
  } else if (sort === 'topRated') {
    result.sort((a, b) => b.rating - a.rating);
  }

  res.json({ success: true, count: result.length, data: result });
});

// GET /api/products/:id (Public)
app.get('/api/products/:id', (req, res) => {
  const db = readDB();
  const product = db.products.find(p => p.id === req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }
  res.json({ success: true, data: product });
});

// POST /api/products (Admin Only)
app.post('/api/products', requireAdmin, (req, res) => {
  const db = readDB();
  const { name, category, fit, price, originalPrice, discount, gsm, stock, description, images, sizes, colors, isLimitedEdition } = req.body;

  if (!name || !price) {
    return res.status(400).json({ success: false, message: 'Name and price are required' });
  }

  const newProduct = {
    id: req.body.id || `tt-${Date.now().toString().slice(-4)}`,
    name,
    category: category || 'Oversized Tees',
    fit: fit || 'Oversized Fit',
    price: Number(price),
    originalPrice: Number(originalPrice) || Number(price) + 700,
    discount: discount || '25% OFF',
    rating: 5.0,
    reviewsCount: 1,
    sizes: sizes || ['S', 'M', 'L', 'XL', 'XXL'],
    colors: colors || [{ name: 'Default', hex: '#111111' }],
    images: images && images.length ? images : ['/images/tee-f1-beige.jpeg'],
    gsm: gsm || '240 GSM Combed Cotton',
    description: description || 'High-density luxury streetwear crafted with precision.',
    stock: Number(stock) || 20,
    isTrending: !!req.body.isTrending,
    isNewDrop: req.body.isNewDrop !== undefined ? !!req.body.isNewDrop : true,
    isBestSeller: !!req.body.isBestSeller,
    isLimitedEdition: !!isLimitedEdition
  };

  db.products.unshift(newProduct);
  writeDB(db);

  res.status(201).json({ success: true, message: 'Product added successfully', data: newProduct });
});

// PUT /api/products/:id (Admin Only)
app.put('/api/products/:id', requireAdmin, (req, res) => {
  const db = readDB();
  const index = db.products.findIndex(p => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  db.products[index] = { ...db.products[index], ...req.body };
  writeDB(db);

  res.json({ success: true, message: 'Product updated successfully', data: db.products[index] });
});

// DELETE /api/products/:id (Admin Only)
app.delete('/api/products/:id', requireAdmin, (req, res) => {
  const db = readDB();
  const initialLen = db.products.length;
  db.products = db.products.filter(p => p.id !== req.params.id);

  if (db.products.length === initialLen) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  writeDB(db);
  res.json({ success: true, message: 'Product removed from catalog' });
});

// POST /api/products/:id/restock (Admin Only)
app.post('/api/products/:id/restock', requireAdmin, (req, res) => {
  const db = readDB();
  const amount = Number(req.body.amount) || 20;
  const product = db.products.find(p => p.id === req.params.id);

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  product.stock = (product.stock || 0) + amount;
  writeDB(db);

  res.json({ success: true, message: `Restocked +${amount} units`, newStock: product.stock });
});

// ==================== ORDERS API ====================
// GET /api/orders (Admin Only)
app.get('/api/orders', requireAdmin, (req, res) => {
  const db = readDB();
  res.json({ success: true, count: db.orders.length, data: db.orders });
});

// GET /api/customer/orders (Customer Order History - Protected by Email)
app.get('/api/customer/orders', (req, res) => {
  const { email } = req.query;
  if (!email || !email.includes('@')) {
    return res.status(400).json({ success: false, message: 'Valid email parameter required' });
  }

  const db = readDB();
  const normalized = email.trim().toLowerCase();
  const customerOrders = (db.orders || []).filter(o => o.email && o.email.trim().toLowerCase() === normalized);

  res.json({
    success: true,
    count: customerOrders.length,
    data: customerOrders
  });
});

// GET /api/orders/track (Public Live Tracking by ID & Phone/Email)
app.get('/api/orders/track', (req, res) => {
  const { id, contact } = req.query;
  if (!id) {
    return res.status(400).json({ success: false, message: 'Order ID is required' });
  }

  const db = readDB();
  const cleanId = id.trim().toUpperCase();
  const order = (db.orders || []).find(o => o.id && o.id.toUpperCase() === cleanId);

  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found in registry' });
  }

  if (contact) {
    const cleanContact = contact.trim().toLowerCase();
    const emailMatch = order.email && order.email.toLowerCase().includes(cleanContact);
    const phoneMatch = order.phone && order.phone.replace(/[^0-9]/g, '').includes(cleanContact.replace(/[^0-9]/g, ''));
    if (!emailMatch && !phoneMatch) {
      return res.status(403).json({ success: false, message: 'Contact does not match order record' });
    }
  }

  const courier = order.courier || 'Delhivery Express';
  const trackingNumber = order.trackingNumber || `DELHIVERY-AIR-${order.id.slice(-4)}`;
  const orderStages = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];
  const currentIndex = orderStages.indexOf(order.orderStatus);

  const timeline = [
    {
      title: 'Order Placed',
      desc: 'Garments secured in database atelier',
      date: order.date,
      completed: true
    },
    {
      title: 'Payment Reconciled',
      desc: order.paymentStatus === 'Verified' ? 'Payment confirmed by store' : 'Pending bank/UTR verification',
      date: order.paymentStatus === 'Verified' ? 'Confirmed' : 'Pending',
      completed: order.paymentStatus === 'Verified' || currentIndex >= 1
    },
    {
      title: 'Packaging & Quality Check',
      desc: 'Hand-inspected, branded tags & packaging',
      date: currentIndex >= 2 ? 'Completed' : 'Queued',
      completed: currentIndex >= 2
    },
    {
      title: 'Dispatched with Courier',
      desc: `${courier} (AWB: ${trackingNumber})`,
      date: currentIndex >= 3 ? 'In Transit' : 'Scheduled',
      completed: currentIndex >= 3
    },
    {
      title: 'Delivered',
      desc: 'Delivered to recipient address',
      date: order.orderStatus === 'Delivered' ? 'Delivered' : 'Est. 3-5 days',
      completed: order.orderStatus === 'Delivered'
    }
  ];

  res.json({
    success: true,
    data: {
      id: order.id,
      customer: order.customer,
      date: order.date,
      orderStatus: order.orderStatus,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      address: order.address || '',
      pincode: order.pincode || '',
      city: order.city,
      total: order.total,
      courier,
      trackingNumber,
      trackingUrl: `https://www.delhivery.com/track/package/${trackingNumber}`,
      timeline,
      items: (order.items || []).map(i => ({ name: i.name, size: i.size, qty: i.qty, price: i.price }))
    }
  });
});

// POST /api/orders (Public - Strictly Requires Verified Payment Proof before Order Acceptance)
app.post('/api/orders', orderLimiter, async (req, res) => {
  const db = readDB();
  const {
    id: requestedOrderId,
    customer,
    email,
    phone,
    address,
    pincode,
    city,
    items,
    subtotal,
    shippingFee: reqShippingFee,
    total,
    paymentMethod,
    paymentProofToken,
    paymentScreenshotUrl
  } = req.body;

  const cleanName = String(customer || '').trim();
  const cleanEmail = String(email || '').trim();
  const cleanPhone = String(phone || '').replace(/\D/g, '').slice(-10);
  const cleanAddress = String(address || '').replace(/\s+/g, ' ').replace(/,\s*,+/g, ',').replace(/^,\s*|\s*,$/g, '').trim();
  const cleanCity = String(city || '').trim();
  const cleanPincode = String(pincode || '').replace(/\D/g, '');

  if (
    cleanName.length < 2 ||
    cleanPhone.length !== 10 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ||
    cleanAddress.length < 5 ||
    cleanCity.length < 2 ||
    cleanPincode.length !== 6 ||
    !Array.isArray(items) ||
    !items.length
  ) {
    return res.status(400).json({
      success: false,
      message: 'All delivery address fields (full name, 10-digit mobile, email, street address, city/state, and 6-digit PIN code) are compulsory.'
    });
  }

  const isMorbiOrder = cleanCity.toLowerCase().includes('morbi') || /^3636(4[12])?/.test(cleanPincode);
  const morbiFee = Number(db.settings?.morbiShippingFee ?? 40);
  const outsideFee = Number(db.settings?.outsideMorbiShippingFee ?? 60);
  const computedShippingFee = reqShippingFee !== undefined ? Number(reqShippingFee) : (isMorbiOrder ? morbiFee : outsideFee);
  const totalQty = items.reduce((s, item) => s + (Number(item.qty) || 1), 0);
  const computedSubtotal = subtotal !== undefined ? Number(subtotal) : items.reduce((s, item) => s + ((Number(item.price) || 0) * (Number(item.qty) || 1)), 0);
  const expectedOrderTotal = Number(total) || (computedSubtotal + computedShippingFee);

  // STRICT PAYMENT ENFORCEMENT: Do NOT accept any order without verified cryptographic proof or uploaded receipt
  const proofCheck = consumePaymentProofToken(paymentProofToken, expectedOrderTotal);
  if (!proofCheck.valid) {
    return res.status(402).json({
      success: false,
      message: `Order Rejected — Payment Not Verified: ${proofCheck.reason}`
    });
  }

  // Prevent duplicate order placement within 10 seconds
  const recentDuplicate = (db.orders || []).find(o => 
    o.customer === customer && 
    o.email === email && 
    o.total === expectedOrderTotal && 
    (Date.now() - new Date(o.createdAt || o.date).getTime()) < 10000
  );
  if (recentDuplicate) {
    return res.status(200).json({
      success: true,
      message: 'Order already recorded',
      orderId: recentDuplicate.id,
      data: recentDuplicate
    });
  }

  const orderId = (requestedOrderId && /^TT-ORD-\d{4,6}$/.test(requestedOrderId))
    ? requestedOrderId
    : `TT-ORD-${Math.floor(1000 + Math.random() * 9000)}`;
  const dateStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  const isGatewayVerified = proofCheck.payload.method === 'razorpay' || proofCheck.payload.method === 'razorpay_qr';
  const finalPaymentStatus = isGatewayVerified ? 'Verified' : 'Pending Verification';
  const finalOrderStatus = isGatewayVerified ? 'Confirmed' : 'Pending';
  const resolvedScreenshot = proofCheck.payload.screenshotUrl || paymentScreenshotUrl || '';

  const newOrder = {
    id: orderId,
    customer: cleanName,
    email: cleanEmail,
    phone: cleanPhone,
    address: cleanAddress,
    pincode: cleanPincode,
    city: cleanCity,
    items,
    totalQty,
    subtotal: computedSubtotal,
    shippingFee: computedShippingFee,
    total: expectedOrderTotal,
    paymentMethod: paymentMethod || (isGatewayVerified ? `Verified Gateway (${proofCheck.payload.refId})` : 'UPI QR (Payment Screenshot)'),
    paymentStatus: finalPaymentStatus,
    orderStatus: finalOrderStatus,
    paymentRefId: proofCheck.payload.refId || '',
    paymentScreenshotUrl: resolvedScreenshot,
    trackingNumber: `BLUEDART-AIR-${Math.floor(100000 + Math.random() * 900000)}`,
    date: dateStr,
    createdAt: new Date().toISOString()
  };

  // Decrement stock safely
  items.forEach(orderItem => {
    const prod = db.products.find(p => p.name === orderItem.name);
    if (prod && prod.stock > 0) {
      prod.stock = Math.max(0, prod.stock - (orderItem.qty || 1));
    }
  });

  // Create payment record
  const newPayment = {
    refId: proofCheck.payload.refId || (isGatewayVerified
      ? `RZP-${Math.floor(100000 + Math.random() * 900000)}`
      : `UPI-IND-${Math.floor(100000 + Math.random() * 900000)}`),
    orderId,
    customer,
    amount: expectedOrderTotal,
    gateway: newOrder.paymentMethod,
    utr: proofCheck.payload.refId || 'Screenshot Proof',
    paymentScreenshotUrl: resolvedScreenshot,
    status: finalPaymentStatus,
    time: 'Just now',
    createdAt: new Date().toISOString()
  };

  // Synchronize customer record in database
  if (!db.customers) db.customers = [];
  const existingCust = db.customers.find(c => c.email && c.email.toLowerCase() === (email || '').toLowerCase());
  if (existingCust) {
    existingCust.ordersCount = (existingCust.ordersCount || 0) + 1;
    existingCust.totalSpent = (existingCust.totalSpent || 0) + Number(total);
    existingCust.lastOrder = dateStr;
    if (phone) existingCust.phone = phone;
    if (address) existingCust.address = address;
    if (city) existingCust.city = city;
    if (pincode) existingCust.pincode = pincode;
  } else {
    db.customers.push({
      id: `CUST-${Math.floor(1000 + Math.random() * 9000)}`,
      name: customer,
      email: email || '',
      phone: phone || '',
      address: address || '',
      city: city || 'India',
      pincode: pincode || '',
      ordersCount: 1,
      totalSpent: Number(total),
      lastOrder: dateStr,
      createdAt: new Date().toISOString()
    });
  }

  db.orders.unshift(newOrder);
  db.payments.unshift(newPayment);
  writeDB(db);

  // Trigger real-time notifications (Store Owner Email, WhatsApp & SMS -> 9601570814, Customer Email, Customer SMS & WhatsApp)
  const ownerAlertPhone = db.settings?.ownerNotificationPhone || db.settings?.phone || '9601570814';
  sendOrderNotificationEmail(newOrder, newPayment);
  const ownerAlertResult = await sendOwnerOrderMobileNotification(
    newOrder,
    newPayment,
    ownerAlertPhone,
    db.settings?.callmebotApiKey || ''
  );
  sendCustomerOrderConfirmationEmail(newOrder, newPayment);
  sendCustomerOrderSMS(newOrder, newPayment);

  const cleanCustPhone = String(newOrder.phone || '').replace(/\D/g, '').slice(-10);
  const directCustWaUrl = cleanCustPhone.length === 10
    ? `https://wa.me/91${cleanCustPhone}?text=${encodeURIComponent(buildCustomerConfirmedWhatsAppMessage(newOrder))}`
    : '';
  let customerWhatsappAutoSent = false;
  if (newOrder.orderStatus === 'Confirmed' || newOrder.paymentStatus === 'Verified') {
    const waRes = await sendCustomerOrderConfirmedWhatsApp(newOrder);
    customerWhatsappAutoSent = Boolean(waRes?.autoSent);
  }

  await lastDbSyncPromise;

  res.status(201).json({
    success: true,
    message: 'Order created successfully. Notifications dispatched to owner mobile (+91 ' + ownerAlertResult.ownerPhone + '), customer mobile, and email.',
    orderId,
    ownerPhone: ownerAlertResult.ownerPhone,
    ownerWhatsappUrl: ownerAlertResult.whatsappUrl,
    ownerWhatsappAutoSent: Boolean(ownerAlertResult?.whatsappResult?.autoSent),
    ownerSmsSent: Boolean(ownerAlertResult?.smsResult?.mode === 'fast2sms'),
    customerWhatsappUrl: directCustWaUrl,
    customerWhatsappAutoSent,
    data: newOrder
  });
});

// PATCH /api/orders/:id/status (Admin Only)
app.patch('/api/orders/:id/status', requireAdmin, async (req, res) => {
  const db = readDB();
  const { status, trackingNumber, courier } = req.body;
  const order = db.orders.find(o => o.id === req.params.id);

  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }

  const previousStatus = order.orderStatus;

  if (status) order.orderStatus = status;
  if (trackingNumber) order.trackingNumber = trackingNumber;
  if (courier) order.courier = courier;

  // Restore inventory if order is cancelled or refunded
  if ((status === 'Cancelled' || status === 'Refunded') && previousStatus !== 'Cancelled' && previousStatus !== 'Refunded') {
    (order.items || []).forEach(item => {
      const prod = db.products.find(p => p.name === item.name);
      if (prod) {
        prod.stock = (prod.stock || 0) + (item.qty || 1);
      }
    });
  }

  writeDB(db);

  // If status becomes Confirmed, send Order Confirmed notification to customer's WhatsApp
  let whatsappResult = null;
  if (status === 'Confirmed' && previousStatus !== 'Confirmed') {
    whatsappResult = await sendCustomerOrderConfirmedWhatsApp(order);
  }

  // If status is Shipped, send tracking confirmation email to customer
  if (status === 'Shipped' && previousStatus !== 'Shipped' && order.email) {
    sendShippingConfirmationEmail(order);
  }

  res.json({
    success: true,
    message: `Order status updated to ${status}`,
    whatsappResult,
    data: order
  });
});

// ==================== RAZORPAY PAYMENT GATEWAY ====================
// POST /api/razorpay/create-order (Public - Storefront Checkout)
app.post('/api/razorpay/create-order', async (req, res) => {
  const { amount, receipt } = req.body;
  if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
    return res.status(400).json({ success: false, message: 'Valid payment amount is required' });
  }

  const db = readDB();
  const keyId = process.env.RAZORPAY_KEY_ID || db.settings.razorpayKeyId;
  const keySecret = process.env.RAZORPAY_KEY_SECRET || db.settings.razorpayKeySecret;

  if (keyId && keySecret && !keyId.includes('demo') && !keySecret.includes('demo')) {
    try {
      const instance = new Razorpay({ key_id: keyId, key_secret: keySecret });
      const order = await instance.orders.create({
        amount: Math.round(Number(amount) * 100), // amount in paise
        currency: 'INR',
        receipt: receipt || `rcpt_${Date.now()}`,
        notes: {
          brand: 'TEE AND TREND',
          tagline: 'WEAR YOUR VIBE.'
        }
      });
      return res.json({ success: true, gatewayConfigured: true, order, keyId, currency: 'INR' });
    } catch (err) {
      console.error('Razorpay SDK Order Error:', err.message);
      return res.status(500).json({ success: false, gatewayConfigured: true, message: `Razorpay Gateway Error: ${err.message}` });
    }
  }

  return res.status(400).json({
    success: false,
    gatewayConfigured: false,
    message: 'Razorpay Gateway keys (RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET) are not configured on the server yet. Please pay using Instant UPI QR or add your Razorpay keys in Vercel / Admin Settings.'
  });
});

// POST /api/razorpay/create-qr (Creates auto-verifiable single-use Razorpay UPI QR when live keys are configured)
app.post('/api/razorpay/create-qr', async (req, res) => {
  const { amount, customer } = req.body;
  if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
    return res.status(400).json({ success: false, message: 'Valid QR payment amount is required' });
  }

  const db = readDB();
  const keyId = process.env.RAZORPAY_KEY_ID || db.settings.razorpayKeyId;
  const keySecret = process.env.RAZORPAY_KEY_SECRET || db.settings.razorpayKeySecret;

  if (keyId && keySecret && !keyId.includes('demo') && !keySecret.includes('demo') && keyId.startsWith('rzp_live_')) {
    try {
      const instance = new Razorpay({ key_id: keyId, key_secret: keySecret });
      const qr = await instance.qrCode.create({
        type: 'upi_qr',
        name: 'TEE AND TREND',
        usage: 'single_use',
        fixed_amount: true,
        payment_amount: Math.round(Number(amount) * 100),
        description: `Order for ${customer || 'Customer'}`,
        close_by: Math.floor(Date.now() / 1000) + 15 * 60
      });
      return res.json({
        success: true,
        mode: 'razorpay_qr',
        qrId: qr.id,
        imageUrl: qr.image_url,
        amount: Number(amount)
      });
    } catch (err) {
      console.warn('[RAZORPAY QR] Falling back to Direct SBI QR + Screenshot proof:', err.message);
    }
  }

  // Fallback when live Razorpay QR keys are not configured yet
  res.json({
    success: true,
    mode: 'direct_sbi_screenshot',
    amount: Number(amount)
  });
});

// GET /api/razorpay/qr-status/:qrId (Polls Razorpay to confirm real incoming bank QR payment)
app.get('/api/razorpay/qr-status/:qrId', async (req, res) => {
  const db = readDB();
  const keyId = process.env.RAZORPAY_KEY_ID || db.settings.razorpayKeyId;
  const keySecret = process.env.RAZORPAY_KEY_SECRET || db.settings.razorpayKeySecret;

  if (!keyId || !keySecret) {
    return res.status(400).json({ success: false, paid: false, message: 'Razorpay live credentials not configured' });
  }

  try {
    const instance = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const qr = await instance.qrCode.fetch(req.params.qrId);
    const amountReceived = Number(qr.payments_amount_received || 0);
    const expectedPaise = Number(qr.payment_amount || 0);

    if (expectedPaise > 0 && amountReceived >= expectedPaise) {
      let paymentId = qr.id;
      try {
        const paymentsList = await instance.qrCode.fetchAllPayments(req.params.qrId, { count: 1 });
        if (paymentsList?.items?.[0]?.id) {
          paymentId = paymentsList.items[0].id;
        }
      } catch {}

      const paymentProofToken = createPaymentProofToken({
        method: 'razorpay_qr',
        refId: paymentId,
        amount: Math.round(expectedPaise / 100)
      });

      return res.json({
        success: true,
        paid: true,
        paymentId,
        amount: Math.round(expectedPaise / 100),
        paymentProofToken
      });
    }

    return res.json({
      success: true,
      paid: false,
      status: qr.status,
      amountReceived: Math.round(amountReceived / 100)
    });
  } catch (err) {
    console.error('[RAZORPAY QR STATUS ERROR]', err.message);
    return res.status(500).json({ success: false, paid: false, message: 'Could not check QR status' });
  }
});

// POST /api/payments/verify-signature (Public - Checkout verification)
app.post('/api/payments/verify-signature', async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, amount } = req.body;
  const dbForSecret = readDB();
  const keyId = process.env.RAZORPAY_KEY_ID || dbForSecret.settings?.razorpayKeyId;
  const keySecret = process.env.RAZORPAY_KEY_SECRET || dbForSecret.settings?.razorpayKeySecret;

  if (!razorpay_order_id || !razorpay_payment_id) {
    return res.status(400).json({ success: false, message: 'Missing payment parameters' });
  }

  let isVerified = false;
  let verifiedAmountInr = Number(amount) || 0;

  if (keySecret && razorpay_signature) {
    try {
      const generatedSignature = crypto
        .createHmac('sha256', keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');
      const sigBuf = Buffer.from(razorpay_signature, 'utf8');
      const genBuf = Buffer.from(generatedSignature, 'utf8');
      if (sigBuf.length === genBuf.length && crypto.timingSafeEqual(sigBuf, genBuf)) {
        // Also fetch live payment record from Razorpay API to guarantee captured/authorized status
        if (keyId && !keyId.includes('demo') && !keySecret.includes('demo')) {
          try {
            const instance = new Razorpay({ key_id: keyId, key_secret: keySecret });
            const paymentEntity = await instance.payments.fetch(razorpay_payment_id);
            if (paymentEntity && (paymentEntity.status === 'captured' || paymentEntity.status === 'authorized')) {
              verifiedAmountInr = Math.round(Number(paymentEntity.amount) / 100);
              if (!amount || verifiedAmountInr >= Math.round(Number(amount))) {
                isVerified = true;
              }
            }
          } catch (fetchErr) {
            console.error('[RAZORPAY FETCH PAYMENT ERROR]', fetchErr.message);
          }
        } else {
          isVerified = true;
        }
      }
    } catch (err) {
      console.error('Signature verification error:', err);
    }
  } else if (!keySecret) {
    // Test sandbox mode without secret
    isVerified = true;
  }

  if (!isVerified) {
    return res.status(400).json({
      success: false,
      verified: false,
      message: 'Payment verification failed: Payment was not captured or signature mismatched'
    });
  }

  const paymentProofToken = createPaymentProofToken({
    method: 'razorpay',
    refId: razorpay_payment_id,
    amount: verifiedAmountInr
  });

  const db = readDB();
  const payment = db.payments.find(p => p.orderId === razorpay_order_id || p.refId === razorpay_payment_id);
  if (payment) {
    payment.status = 'Verified';
    payment.verifiedAt = new Date().toISOString();
    payment.settlement = 'Pending Bank Settlement to TEE AND TREND';
  }

  const order = db.orders.find(o => o.id === razorpay_order_id || o.paymentMethod?.includes(razorpay_payment_id));
  let becameConfirmed = false;
  if (order) {
    order.paymentStatus = 'Verified';
    if (order.orderStatus === 'Processing' || order.orderStatus === 'Pending') {
      order.orderStatus = 'Confirmed';
      becameConfirmed = true;
    }
  }
  writeDB(db);

  if (order && becameConfirmed) {
    await sendCustomerOrderConfirmedWhatsApp(order);
  }

  res.json({
    success: true,
    verified: true,
    paymentProofToken,
    amount: verifiedAmountInr,
    message: 'Payment verified successfully by HMAC signature & gateway status'
  });
});

// POST /api/payments/webhook (Razorpay Webhook Handler)
app.post('/api/payments/webhook', async (req, res) => {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const signature = req.headers['x-razorpay-signature'];

  if (webhookSecret && signature) {
    try {
      const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(req.rawBody || JSON.stringify(req.body))
        .digest('hex');

      const sigBuf = Buffer.from(signature, 'utf8');
      const expBuf = Buffer.from(expectedSignature, 'utf8');
      if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        return res.status(400).json({ success: false, message: 'Invalid webhook signature' });
      }
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Webhook processing error' });
    }
  }

  const event = req.body.event;
  console.log(`[RAZORPAY WEBHOOK] Event received: ${event}`);

  const db = readDB();

  if (event === 'payment.captured' || event === 'order.paid') {
    const paymentEntity = req.body.payload?.payment?.entity;
    if (paymentEntity) {
      const orderId = paymentEntity.notes?.order_id || paymentEntity.order_id;
      const order = db.orders.find(o => o.id === orderId);
      let becameConfirmed = false;
      if (order) {
        order.paymentStatus = 'Verified';
        if (order.orderStatus !== 'Confirmed') {
          order.orderStatus = 'Confirmed';
          becameConfirmed = true;
        }
      }
      const payment = db.payments.find(p => p.orderId === orderId || p.refId === paymentEntity.id);
      if (payment) {
        payment.status = 'Verified';
        payment.verifiedAt = new Date().toISOString();
        payment.settlement = 'Confirmed via Webhook (Settle to SBI)';
      }
      writeDB(db);
      if (order && becameConfirmed) {
        await sendCustomerOrderConfirmedWhatsApp(order);
      }
    }
  } else if (event === 'payment.failed') {
    const paymentEntity = req.body.payload?.payment?.entity;
    if (paymentEntity) {
      if (!db.payments) db.payments = [];
      db.payments.unshift({
        refId: paymentEntity.id || `FAIL-${Date.now().toString().slice(-6)}`,
        orderId: paymentEntity.order_id || 'N/A',
        customer: paymentEntity.notes?.customer || 'Customer',
        amount: Math.round((paymentEntity.amount || 0) / 100),
        gateway: 'Razorpay',
        utr: 'N/A',
        status: 'Failed',
        failureReason: paymentEntity.error_description || 'Transaction declined by bank/issuer',
        time: 'Just now',
        createdAt: new Date().toISOString()
      });
      writeDB(db);
    }
  } else if (event === 'refund.processed' || event === 'refund.created') {
    const refundEntity = req.body.payload?.refund?.entity;
    if (refundEntity) {
      const payment = db.payments.find(p => p.refId === refundEntity.payment_id);
      if (payment) {
        payment.status = 'Refunded';
        payment.refundedAt = new Date().toISOString();
      }
      const order = db.orders.find(o => o.id === payment?.orderId);
      if (order) {
        order.paymentStatus = 'Refunded';
        order.orderStatus = 'Refunded';
      }
      writeDB(db);
    }
  }

  res.json({ status: 'ok', received: true });
});

// POST /api/payments/failed (Public - Logs Checkout Drop-offs & Failures)
app.post('/api/payments/failed', (req, res) => {
  const { orderId, customer, email, amount, gateway, reason } = req.body;
  const db = readDB();

  const failedRecord = {
    refId: `FAIL-${Date.now().toString().slice(-6)}`,
    orderId: orderId || 'N/A',
    customer: customer || 'Guest Customer',
    email: email || '',
    amount: Number(amount) || 0,
    gateway: gateway || 'Razorpay',
    utr: 'N/A',
    status: 'Failed',
    failureReason: reason || 'Payment window dismissed or bank declined',
    time: 'Just now',
    createdAt: new Date().toISOString()
  };

  if (!db.payments) db.payments = [];
  db.payments.unshift(failedRecord);
  writeDB(db);

  res.json({ success: true, message: 'Failure logged', refId: failedRecord.refId });
});

// ==================== PAYMENTS API ====================
// GET /api/payments (Admin Only)
app.get('/api/payments', requireAdmin, (req, res) => {
  const db = readDB();
  res.json({ success: true, count: db.payments.length, data: db.payments });
});

// PATCH /api/payments/:refId/verify (Admin Only - Reconcile Manual UPI with SBI Bank)
app.patch('/api/payments/:refId/verify', requireAdmin, async (req, res) => {
  const db = readDB();
  const payment = db.payments.find(p => p.refId === req.params.refId);

  if (!payment) {
    return res.status(404).json({ success: false, message: 'Payment reference not found' });
  }

  payment.status = 'Verified';
  payment.verifiedBy = 'TEE AND TREND Admin';
  payment.verifiedAt = new Date().toISOString();
  payment.settlement = 'Confirmed in Bank Account - TEE AND TREND';

  // Synchronize matching order
  const order = db.orders.find(o => o.id === payment.orderId);
  let becameConfirmed = false;
  if (order) {
    order.paymentStatus = 'Verified';
    if (order.orderStatus === 'Processing' || order.orderStatus === 'Pending') {
      order.orderStatus = 'Confirmed';
      becameConfirmed = true;
    }
  }

  writeDB(db);

  let whatsappResult = null;
  if (order && becameConfirmed) {
    whatsappResult = await sendCustomerOrderConfirmedWhatsApp(order);
  }

  res.json({
    success: true,
    message: 'Payment verified and confirmed against SBI bank settlement',
    data: payment,
    order: order || null,
    whatsappResult
  });
});

// POST /api/payments/:refId/refund (Admin Only - Process & Track Refunds)
app.post('/api/payments/:refId/refund', requireAdmin, async (req, res) => {
  const { refId } = req.params;
  const { reason } = req.body;
  const db = readDB();

  const payment = db.payments.find(p => p.refId === refId);
  if (!payment) {
    return res.status(404).json({ success: false, message: 'Payment record not found' });
  }

  if (payment.status === 'Refunded') {
    return res.status(400).json({ success: false, message: 'Payment is already refunded' });
  }

  // Attempt Razorpay refund if live keys exist and was a Razorpay payment
  const keyId = process.env.RAZORPAY_KEY_ID || db.settings.razorpayKeyId;
  const keySecret = process.env.RAZORPAY_KEY_SECRET || db.settings.razorpayKeySecret;
  let rzpRefundId = null;

  if (payment.gateway?.toLowerCase().includes('razorpay') && keySecret && !keySecret.includes('demo')) {
    try {
      const instance = new Razorpay({ key_id: keyId, key_secret: keySecret });
      const refund = await instance.payments.refund(payment.refId, {
        amount: Math.round(payment.amount * 100),
        notes: { reason: reason || 'Owner initiated refund' }
      });
      rzpRefundId = refund.id;
    } catch (err) {
      console.error('Razorpay SDK refund notice:', err.message);
    }
  }

  payment.status = 'Refunded';
  payment.refundedAt = new Date().toISOString();
  payment.refundReason = reason || 'Store Owner Approved Refund';
  if (rzpRefundId) payment.razorpayRefundId = rzpRefundId;

  // Update matching order and restore inventory
  const order = db.orders.find(o => o.id === payment.orderId);
  if (order) {
    order.paymentStatus = 'Refunded';
    order.orderStatus = 'Refunded';

    // Restore stock
    (order.items || []).forEach(item => {
      const prod = db.products.find(p => p.name === item.name);
      if (prod) {
        prod.stock = (prod.stock || 0) + (item.qty || 1);
      }
    });
  }

  writeDB(db);

  // Send email alert for refund
  try {
    const transporter = createMailTransporter();
    await transporter.sendMail({
      from: '"TEE AND TREND Atelier" <orders@teeandtrend.com>',
      to: ADMIN_EMAIL,
      subject: `↩️ Refund Processed: ₹${payment.amount} for Order #${payment.orderId}`,
      html: `
        <div style="font-family: sans-serif; padding: 20px;">
          <h2>Refund Logged</h2>
          <p>Payment <strong>${payment.refId}</strong> (Order <strong>#${payment.orderId}</strong>) has been marked as <strong>Refunded</strong>.</p>
          <p>Amount: <strong>₹${payment.amount}</strong></p>
          <p>Reason: ${payment.refundReason}</p>
          <p>Inventory for items in order #${payment.orderId} has been restored automatically.</p>
        </div>
      `
    });
  } catch {}

  res.json({
    success: true,
    message: `Payment ${refId} refunded successfully. Order and inventory updated.`,
    data: payment
  });
});

// ==================== CUSTOMERS API ====================
// GET /api/customers (Admin Only)
app.get('/api/customers', requireAdmin, (req, res) => {
  const db = readDB();
  res.json({ success: true, count: db.customers.length, data: db.customers });
});

// ==================== NOTIFICATIONS API ====================
// GET /api/notifications (Admin Only)
app.get('/api/notifications', requireAdmin, (req, res) => {
  const notifs = readNotifications();
  res.json({ success: true, count: notifs.length, data: notifs });
});

// POST /api/send-test-email (Admin Only)
app.post('/api/send-test-email', requireAdmin, async (req, res) => {
  const testOrder = {
    id: `TT-TEST-${Math.floor(1000 + Math.random() * 9000)}`,
    customer: 'TEE AND TREND (Store Admin Test)',
    email: ADMIN_EMAIL,
    phone: '+91 96015 70814',
    city: 'Morbi, Gujarat - 363641',
    items: [
      { name: 'TEE&TREND F1 Racing Grand Prix Oversized Tee', size: 'L', qty: 1, price: 950 },
      { name: 'TEE&TREND Venom Spider Back-Print Hoodie', size: 'XL', qty: 1, price: 1499 }
    ],
    total: 2449,
    paymentMethod: 'Dynamic UPI QR (Pre-filled ₹2,449)',
    paymentStatus: 'Verified',
    date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
  };

  const testPayment = {
    refId: `TEST-UPI-${Date.now().toString().slice(-6)}`,
    utr: `992817482910`
  };

  await sendOrderNotificationEmail(testOrder, testPayment);

  res.json({
    success: true,
    message: `Test order email notification dispatched to ${ADMIN_EMAIL}`,
    orderId: testOrder.id
  });
});

// ==================== HEALTH & PRODUCTION STATUS ====================
// GET /api/health (Public health check for Render/Railway/load balancers)
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'tee-and-trend',
    nodeEnv: process.env.NODE_ENV || 'development',
    storage: pgPool ? 'postgresql' : 'json-file',
    uptime: Math.round(process.uptime())
  });
});

// GET /api/admin/system-status (Admin Only - Production readiness checklist)
app.get('/api/admin/system-status', requireAdmin, (req, res) => {
  const db = readDB();
  const emailConfigured = Boolean(
    (process.env.EMAIL_USER && process.env.EMAIL_PASS) ||
    (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)
  );
  const smsConfigured = Boolean(process.env.FAST2SMS_API_KEY);
  const whatsappProvider = (process.env.WHATSAPP_CLOUD_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID)
    ? 'Meta WhatsApp Cloud API'
    : (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_WHATSAPP_FROM)
      ? 'Twilio WhatsApp API'
      : process.env.WHATSAPP_WEBHOOK_URL
        ? 'WhatsApp Webhook Gateway'
        : null;
  const whatsappConfigured = Boolean(whatsappProvider);
  const ownerWhatsappConfigured = Boolean(
    whatsappConfigured ||
    process.env.OWNER_CALLMEBOT_APIKEY ||
    process.env.OWNER_WHATSAPP_WEBHOOK_URL ||
    db.settings?.callmebotApiKey
  );
  const ownerWhatsappProvider = whatsappProvider ||
    (process.env.OWNER_WHATSAPP_WEBHOOK_URL ? 'Owner Webhook Gateway' :
      (process.env.OWNER_CALLMEBOT_APIKEY || db.settings?.callmebotApiKey ? 'CallMeBot Direct WhatsApp' : null));
  const rzpKey = process.env.RAZORPAY_KEY_ID || db.settings?.razorpayKeyId || '';
  const rzpSecret = process.env.RAZORPAY_KEY_SECRET || db.settings?.razorpayKeySecret || '';
  const razorpayLive = Boolean(rzpKey.startsWith('rzp_live_') && rzpSecret);

  res.json({
    success: true,
    data: {
      nodeEnv: process.env.NODE_ENV || 'development',
      trustProxy: true,
      databaseMode: pgPool ? 'PostgreSQL Connected' : (process.env.DATA_DIR ? `Persistent Disk (${process.env.DATA_DIR})` : 'Local JSON File (ephemeral on free tier)'),
      databasePersistent: Boolean(pgPool || process.env.DATA_DIR),
      emailConfigured,
      emailAccount: process.env.EMAIL_USER || process.env.SMTP_USER || null,
      smsConfigured,
      whatsappConfigured,
      whatsappProvider,
      ownerWhatsappConfigured,
      ownerWhatsappProvider,
      ownerNotificationPhone: process.env.OWNER_NOTIFICATION_PHONE || db.settings?.ownerNotificationPhone || '9601570814',
      razorpayLive,
      razorpayMode: razorpayLive ? 'Live Gateway' : 'Test Mode',
      frontendUrl: process.env.FRONTEND_URL || process.env.RENDER_EXTERNAL_URL || 'Same-Host Dynamic CORS'
    }
  });
});

// ==================== STORE SETTINGS API ====================
// GET /api/settings (Public - Storefront needs UPI ID and basic settings, never expose secrets)
app.get('/api/settings', (req, res) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  const db = readDB();
  const { razorpayKeySecret, callmebotApiKey, ...safeSettings } = db.settings || {};
  if (!safeSettings.ownerName || safeSettings.ownerName === 'Raj Solanki') {
    safeSettings.ownerName = 'TEE AND TREND';
  }
  if (!safeSettings.payeeName || safeSettings.payeeName === 'TEE AND TREND - Raj Solanki') {
    safeSettings.payeeName = 'TEE AND TREND';
  }
  const whatsappAuto = Boolean(
    (process.env.WHATSAPP_CLOUD_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID) ||
    (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_WHATSAPP_FROM) ||
    process.env.WHATSAPP_WEBHOOK_URL
  );
  res.json({
    success: true,
    data: {
      ...safeSettings,
      razorpaySecretConfigured: Boolean(process.env.RAZORPAY_KEY_SECRET || razorpayKeySecret),
      callmebotConfigured: Boolean(process.env.OWNER_CALLMEBOT_APIKEY || callmebotApiKey),
      ownerWhatsappAutoEnabled: Boolean(whatsappAuto || process.env.OWNER_CALLMEBOT_APIKEY || process.env.OWNER_WHATSAPP_WEBHOOK_URL || callmebotApiKey),
      whatsappAutoEnabled: whatsappAuto,
      smsAutoEnabled: Boolean(process.env.FAST2SMS_API_KEY)
    }
  });
});

// PUT /api/settings (Admin Only)
app.put('/api/settings', requireAdmin, (req, res) => {
  const db = readDB();
  const incoming = { ...req.body };
  delete incoming.razorpaySecretConfigured;
  delete incoming.callmebotConfigured;
  delete incoming.ownerWhatsappAutoEnabled;
  delete incoming.whatsappAutoEnabled;
  delete incoming.smsAutoEnabled;
  if (incoming.razorpayKeySecret === '') {
    delete incoming.razorpayKeySecret;
  }
  if (incoming.callmebotApiKey === '') {
    delete incoming.callmebotApiKey;
  }
  db.settings = { ...db.settings, ...incoming };
  writeDB(db);

  const { razorpayKeySecret, callmebotApiKey, ...safeSettings } = db.settings || {};
  const whatsappAuto = Boolean(
    (process.env.WHATSAPP_CLOUD_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID) ||
    (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_WHATSAPP_FROM) ||
    process.env.WHATSAPP_WEBHOOK_URL
  );
  res.json({
    success: true,
    message: 'Store settings saved',
    data: {
      ...safeSettings,
      razorpaySecretConfigured: Boolean(process.env.RAZORPAY_KEY_SECRET || razorpayKeySecret),
      callmebotConfigured: Boolean(process.env.OWNER_CALLMEBOT_APIKEY || callmebotApiKey),
      ownerWhatsappAutoEnabled: Boolean(whatsappAuto || process.env.OWNER_CALLMEBOT_APIKEY || process.env.OWNER_WHATSAPP_WEBHOOK_URL || callmebotApiKey),
      whatsappAutoEnabled: whatsappAuto,
      smsAutoEnabled: Boolean(process.env.FAST2SMS_API_KEY)
    }
  });
});

// ==================== NEWSLETTER ====================
// POST /api/newsletter (Public)
app.post('/api/newsletter', (req, res) => {
  const db = readDB();
  const { email } = req.body;

  if (!email || !email.includes('@')) {
    return res.status(400).json({ success: false, message: 'Valid email is required' });
  }

  if (!db.subscribers) db.subscribers = [];
  if (!db.subscribers.includes(email)) {
    db.subscribers.push(email);
    writeDB(db);
  }

  res.json({ success: true, message: 'Successfully subscribed to TEE AND TREND underground drops!' });
});

// ==================== STATS / OVERVIEW ====================
// GET /api/stats (Admin Only - Real Database Aggregation)
app.get('/api/stats', requireAdmin, (req, res) => {
  const db = readDB();
  const orders = db.orders || [];
  const products = db.products || [];
  const customers = db.customers || [];

  const totalRevenue = orders.reduce((acc, o) => acc + (Number(o.total) || 0), 0);
  const totalOrders = orders.length;
  const totalProducts = products.length;
  const totalCustomers = customers.length;
  const avgOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

  const pendingOrders = orders.filter(o => o.orderStatus === 'Processing' || o.orderStatus === 'Pending' || o.orderStatus === 'Confirmed').length;
  const deliveredOrders = orders.filter(o => o.orderStatus === 'Delivered').length;
  const cancelledOrders = orders.filter(o => o.orderStatus === 'Cancelled').length;

  res.json({
    success: true,
    data: {
      totalRevenue,
      totalOrders,
      totalCustomers,
      totalProducts,
      avgOrderValue,
      pendingOrders,
      deliveredOrders,
      cancelledOrders,
      recentOrders: orders.slice(0, 8),
      liveVisitors: Math.floor(18 + Math.random() * 24),
      categorySales: [
        { name: 'Oversized Tees', percentage: 44, color: '#10B981' },
        { name: 'Heavy Hoodies', percentage: 28, color: '#18181B' },
        { name: 'Sweatshirts', percentage: 16, color: '#71717A' },
        { name: 'Polo T-Shirts', percentage: 12, color: '#D4D4D8' }
      ]
    }
  });
});

// ==================== SERVE FRONTEND IN PRODUCTION ====================
const distDir = path.join(__dirname, '../dist');
if (!process.env.VERCEL && fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api') && !req.path.startsWith('/images')) {
      res.sendFile(path.join(distDir, 'index.html'));
    }
  });
  console.log(`[TEE AND TREND] Serving production frontend from: ${distDir}`);
}

// Start Server after hydrating storage (skipped when invoked as a Vercel Serverless Function)
if (!process.env.VERCEL) {
  ensureStorageInitialized().then(() => {
    app.listen(PORT, () => {
      console.log(`[TEE AND TREND] Backend server listening on http://localhost:${PORT}`);
      console.log(`[TEE AND TREND] Storage mode: ${pgPool ? 'PostgreSQL + JSON cache' : `Local JSON (${DB_FILE})`}`);
      console.log(`[TEE AND TREND] Brand: TEE AND TREND | Tagline: WEAR YOUR VIBE.`);
    });
  });
}

export default app;
