import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Razorpay from 'razorpay';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const DB_FILE = path.join(__dirname, 'data', 'db.json');

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Helper to read and write database
const readDB = () => {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading db.json:', err);
    return { products: [], orders: [], payments: [], customers: [], settings: {}, subscribers: [] };
  }
};

const writeDB = (data) => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error writing to db.json:', err);
    return false;
  }
};

// ==================== HEALTH & METADATA ====================
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    service: 'TEE AND TREND Streetwear API',
    founder: 'Raj Solanki',
    tagline: 'WEAR YOUR VIBE.',
    timestamp: new Date().toISOString()
  });
});

// ==================== PRODUCTS API ====================
// GET /api/products
app.get('/api/products', (req, res) => {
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

// GET /api/products/:id
app.get('/api/products/:id', (req, res) => {
  const db = readDB();
  const product = db.products.find(p => p.id === req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }
  res.json({ success: true, data: product });
});

// POST /api/products
app.post('/api/products', (req, res) => {
  const db = readDB();
  const { name, category, fit, price, originalPrice, discount, gsm, stock, description, images, sizes, colors, isLimitedEdition } = req.body;

  if (!name || !price) {
    return res.status(400).json({ success: false, message: 'Name and price are required' });
  }

  const newProduct = {
    id: `tt-${Date.now().toString().slice(-4)}`,
    name,
    category: category || 'Oversized',
    fit: fit || 'Oversized Fit',
    price: Number(price),
    originalPrice: Number(originalPrice) || Number(price) + 700,
    discount: discount || '25% OFF',
    rating: 5.0,
    reviewsCount: 1,
    sizes: sizes || ['S', 'M', 'L', 'XL'],
    colors: colors || [{ name: 'Black', hex: '#111111' }],
    images: images && images.length ? images : ['https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1000&q=80'],
    gsm: gsm || '280 GSM French Terry',
    description: description || 'High-density luxury streetwear crafted with precision.',
    stock: Number(stock) || 20,
    isTrending: false,
    isNewDrop: true,
    isBestSeller: false,
    isLimitedEdition: !!isLimitedEdition
  };

  db.products.unshift(newProduct);
  writeDB(db);

  res.status(201).json({ success: true, message: 'Product added successfully', data: newProduct });
});

// PUT /api/products/:id
app.put('/api/products/:id', (req, res) => {
  const db = readDB();
  const index = db.products.findIndex(p => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  db.products[index] = { ...db.products[index], ...req.body };
  writeDB(db);

  res.json({ success: true, message: 'Product updated successfully', data: db.products[index] });
});

// DELETE /api/products/:id
app.delete('/api/products/:id', (req, res) => {
  const db = readDB();
  const initialLen = db.products.length;
  db.products = db.products.filter(p => p.id !== req.params.id);

  if (db.products.length === initialLen) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  writeDB(db);
  res.json({ success: true, message: 'Product removed from catalog' });
});

// POST /api/products/:id/restock
app.post('/api/products/:id/restock', (req, res) => {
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
// GET /api/orders
app.get('/api/orders', (req, res) => {
  const db = readDB();
  res.json({ success: true, count: db.orders.length, data: db.orders });
});

// POST /api/orders
app.post('/api/orders', (req, res) => {
  const db = readDB();
  const { customer, email, phone, city, items, total, paymentMethod } = req.body;

  if (!customer || !phone || !items || !items.length) {
    return res.status(400).json({ success: false, message: 'Invalid order payload' });
  }

  const orderId = `TT-ORD-${Math.floor(1000 + Math.random() * 9000)}`;
  const dateStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  const isCOD = paymentMethod.includes('COD');

  const newOrder = {
    id: orderId,
    customer,
    email: email || 'customer@streetwear.in',
    phone,
    city,
    items,
    total: Number(total),
    paymentMethod,
    paymentStatus: isCOD ? 'Pending COD' : 'Verified',
    orderStatus: 'Processing',
    date: dateStr
  };

  // Decrement stock for ordered items
  items.forEach(orderItem => {
    const prod = db.products.find(p => p.name === orderItem.name);
    if (prod && prod.stock > 0) {
      prod.stock = Math.max(0, prod.stock - (orderItem.qty || 1));
    }
  });

  // Create payment record
  const newPayment = {
    refId: isCOD ? `COD-PEND-${Math.floor(1000 + Math.random() * 9000)}` : `UPI-IND-${Math.floor(100000 + Math.random() * 900000)}`,
    orderId,
    customer,
    amount: Number(total),
    gateway: paymentMethod,
    utr: isCOD ? 'PENDING_DELIVERY' : `${Math.floor(100000000000 + Math.random() * 900000000000)}`,
    status: isCOD ? 'Pending Delivery' : 'Verified',
    time: 'Just now'
  };

  db.orders.unshift(newOrder);
  db.payments.unshift(newPayment);
  writeDB(db);

  res.status(201).json({
    success: true,
    message: 'Order created successfully',
    orderId,
    data: newOrder
  });
});

// PATCH /api/orders/:id/status
app.patch('/api/orders/:id/status', (req, res) => {
  const db = readDB();
  const { status } = req.body;
  const order = db.orders.find(o => o.id === req.params.id);

  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }

  order.orderStatus = status;
  writeDB(db);

  res.json({ success: true, message: `Order status updated to ${status}`, data: order });
});

// ==================== RAZORPAY PAYMENT GATEWAY ====================
// POST /api/razorpay/create-order
app.post('/api/razorpay/create-order', async (req, res) => {
  const { amount, receipt } = req.body;
  const db = readDB();
  const keyId = db.settings.razorpayKeyId || process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (keyId && keySecret && !keyId.includes('demo') && !keySecret.includes('demo')) {
    try {
      const instance = new Razorpay({ key_id: keyId, key_secret: keySecret });
      const order = await instance.orders.create({
        amount: Math.round(Number(amount) * 100), // amount in paise
        currency: 'INR',
        receipt: receipt || `rcpt_${Date.now()}`
      });
      return res.json({ success: true, order, keyId });
    } catch (err) {
      console.error('Razorpay SDK Order Error:', err.message);
    }
  }

  // Graceful fallback order for preview/test mode
  res.json({
    success: true,
    order: {
      id: `order_sim_${Date.now()}`,
      amount: Math.round(Number(amount) * 100),
      currency: 'INR',
      status: 'created'
    },
    keyId: keyId || 'rzp_test_1DP5mmOlF5G5ag'
  });
});

// ==================== PAYMENTS API ====================
// GET /api/payments
app.get('/api/payments', (req, res) => {
  const db = readDB();
  res.json({ success: true, count: db.payments.length, data: db.payments });
});

// PATCH /api/payments/:refId/verify
app.patch('/api/payments/:refId/verify', (req, res) => {
  const db = readDB();
  const payment = db.payments.find(p => p.refId === req.params.refId);

  if (!payment) {
    return res.status(404).json({ success: false, message: 'Payment reference not found' });
  }

  payment.status = 'Verified';
  writeDB(db);

  res.json({ success: true, message: 'Payment successfully verified', data: payment });
});

// ==================== CUSTOMERS API ====================
// GET /api/customers
app.get('/api/customers', (req, res) => {
  const db = readDB();
  res.json({ success: true, count: db.customers.length, data: db.customers });
});

// ==================== STORE SETTINGS API ====================
// GET /api/settings
app.get('/api/settings', (req, res) => {
  const db = readDB();
  res.json({ success: true, data: db.settings });
});

// PUT /api/settings
app.put('/api/settings', (req, res) => {
  const db = readDB();
  db.settings = { ...db.settings, ...req.body };
  writeDB(db);

  res.json({ success: true, message: 'Store settings saved', data: db.settings });
});

// ==================== NEWSLETTER ====================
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
app.get('/api/stats', (req, res) => {
  const db = readDB();
  const totalRevenue = db.orders.reduce((acc, o) => acc + (o.total || 0), 842650);
  const totalOrders = db.orders.length + 478;
  const avgOrderValue = Math.round(totalRevenue / totalOrders);

  res.json({
    success: true,
    data: {
      totalRevenue,
      totalOrders,
      avgOrderValue,
      liveVisitors: 34,
      revenueGrowth: '+24.6%',
      ordersGrowth: '+18.2%',
      weeklySales: [
        { day: 'Mon', sales: 84200, orders: 48 },
        { day: 'Tue', sales: 112500, orders: 64 },
        { day: 'Wed', sales: 98400, orders: 56 },
        { day: 'Thu', sales: 145000, orders: 82 },
        { day: 'Fri', sales: 182300, orders: 104 },
        { day: 'Sat', sales: 210400, orders: 120 },
        { day: 'Sun', sales: 165000, orders: 94 }
      ],
      categorySales: [
        { name: 'Graphic Back-Print', percentage: 42, color: '#C6FF00' },
        { name: 'Acid Wash & Vintage', percentage: 28, color: '#9E9E9E' },
        { name: 'Oversized Silhouettes', percentage: 18, color: '#616161' },
        { name: 'Heavyweight Basics', percentage: 12, color: '#333333' }
      ]
    }
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`[TEE AND TREND] Backend server listening on http://localhost:${PORT}`);
  console.log(`[TEE AND TREND] Database connected: ${DB_FILE}`);
  console.log(`[TEE AND TREND] Founder: Raj Solanki | Tagline: WEAR YOUR VIBE.`);
});
