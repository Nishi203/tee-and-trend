# TEE AND TREND — URBAN LUXURY STREETWEAR

> **Tagline:** WEAR YOUR VIBE.  
> **Founder & Creative Director:** Raj Solanki  
> **Architecture:** Premium Urban Streetwear Fashion E-Commerce Platform

---

## ⚡ Design Concept & Visual Identity

TEE AND TREND is a custom, modern urban streetwear brand inspired by high-end fashion e-commerce experiences (Nike, Zara, Fear of God, Represent, Corteiz). It moves away from generic templates to deliver an authentic, high-density editorial feel.

### 🎨 Color Palette

#### Default Dark Mode (Signature Streetwear)
- **Main Background:** Deep Black (`#090909`)
- **Secondary Background:** Charcoal (`#151515`)
- **Cards & Surfaces:** Dark Grey (`#1D1D1D`)
- **Borders & Dividers:** Subtle Carbon (`#262626` / `#2A2A2A`)
- **Primary Text:** Off-White (`#F5F5F5`)
- **Secondary Text:** Muted Grey (`#A1A1A1`)
- **Accent:** Electric Lime (`#C6FF00`) *(used intentionally for drops, CTAs, tags, highlights)*

#### Light Mode (Editorial Gallery)
- **Main Background:** Off-White (`#FAFAF7`)
- **Secondary Background:** White (`#FFFFFF`)
- **Cards & Surfaces:** Clean White (`#FFFFFF` with `#E5E5DF` borders)
- **Primary Text:** Near Black (`#111111`)
- **Secondary Text:** Grey (`#777777`)
- **Accent:** Electric Lime (`#C6FF00`)

---

## 🔤 Typography & Hierarchy

- **Headlines & Monogram:** `Syne` & `Space Grotesk` (Bold, heavy uppercase, editorial tracking)
- **Body & Product Information:** `Plus Jakarta Sans` & `Inter`
- **Data, Specifications & SKU Codes:** `JetBrains Mono` / Monospace

---

## 🚀 Key Features

### 1. Sticky Navigation Bar
- Custom **TEE AND TREND** typographic monogram mark.
- Navigation links: **Home**, **Shop**, **Collections**, **New Arrivals**, **About**.
- Interactive **Search Drawer** (with keyboard shortcut `⌘K` / `Ctrl+K` and instant auto-suggestions).
- **Wishlist Drawer** with saved drops count and "Move all to Bag" action.
- **Cart Drawer** with live free-shipping progress meter, promo code system (`VIBE15`), and item modifiers.
- **Account & VIP Portal** with order tracking timeline, VIP member perks, and address book.
- **Multilingual Language Switcher**: English (EN), Hindi (HI - हिंदी), and Gujarati (GU - ગુજરાતી) with full UI translation.
- **Dark/Light Mode Toggle** with smooth transitions (Dark mode default).
- Dedicated **Admin Portal Switcher**.

### 2. Visually Striking Editorial Homepage
- **Hero Section:** Full-width editorial fashion photography with streetwear models, oversized headline `"WEAR YOUR VIBE."`, subtitle `"Everyday essentials. Extraordinary style."`, and dual CTAs.
- **Live Drop Countdown:** Real-time ticker for Drop #05 countdown.
- **Trending Now:** Curated hot picks with hover angle-flip, size chips, and quick add.
- **Shop By Category:** Visual editorial cards for Oversized Tees, Acid Wash & Vintage, Graphic Back-Prints, Boxy Cuts, and Heavyweight Basics.
- **Limited Edition Vault:** Spotlight on numbered capsule drops with stock meters.
- **Best Sellers:** High-demand staples with verified community ratings.
- **Featured Collection Runway:** Lookbook showcasing Tokyo Noir, Raw Concrete, and Cyber Distortion series.
- **Street Voices (Customer Reviews):** Authentic feedback from verified buyers across India.
- **Underground Club Newsletter:** Secret drop access and promo codes.
- **Premium Footer:** Complete brand bio, founder credit to **Raj Solanki**, shipping guarantees, payment badges, and links.

### 3. Product Design & Interactive Detail Pages
- Clean modern product grid with large product images and subtle hover effects.
- Dynamic size selector chips for instant quick add.
- **Quick Look Modal** for fast inspection without leaving the page.
- **Dedicated Product Detail Page:**
  - Multi-angle high-resolution image gallery with thumbnails.
  - Size selector with an interactive **Size Guide Modal** (Chest, Length, Shoulder Drop in Inches & CM).
  - Color palette chips with visual color swatches.
  - Real-time stock counters and low-stock alerts.
  - **Pan-India Pincode Delivery Checker** with estimated delivery feedback.
  - Expandable specifications for **280+ GSM French Terry fabric**, wash care, and streetwear styling advice.
  - Related product recommendations.

### 4. Streetwear Checkout Experience (100% Prepaid)
- Pan-India shipping address input with 6-digit pincode validation.
- **Dynamic Pre-Filled UPI QR Code:** The QR code automatically locks the exact total amount (e.g. ₹950) so the customer never needs to enter the price manually.
- **Razorpay Automated Gateway:** Complete card, net banking, and auto-verified UPI transactions.
- Real-time order calculation with promo code discounts.
- Dynamic order ID generation with celebratory **Confetti Animation**.

### 5. Professional Separate Admin Dashboard
- **Dark Charcoal Sidebar** (`#151515`) with founder profile for **Raj Solanki**.
- **Dashboard Overview:** Live shoppers, Total Revenue (₹8,42,650), Total Orders, and Avg Order Value.
- **Interactive SVG Sales Charts:** Weekly revenue bar chart with hover tooltips and category breakdown meters.
- **Product Management:** Full CRUD (Add Product Modal, Edit, Delete, One-click Restock +20 units).
- **Order Management:** Status changer dropdown (Processing → Shipped → Delivered → Cancelled).
- **Inventory Controls:** Stock level warning meters and bulk restock actions.
- **Payment Verification:** Real-time UPI UTR and bank authorization log with instant "Verify" action.
- **Customer Management:** VIP customer profiles, lifetime spend, and tier classification.
- **Store Settings:** Editable store name, tagline, founder details, free shipping threshold, and currency.

---

## 🛠️ Development & Build Commands

### Running Full-Stack (Frontend + Backend)

You can run both the Express backend and the Vite frontend simultaneously:

```bash
# Terminal 1: Start Express Backend API (Port 5000)
npm run server

# Terminal 2: Start Vite Frontend (Port 3000)
npm run dev
```

### Production Build & Preview

```bash
# Build production bundle
npm run build

# Preview production build locally
npm run preview
```

---

## 🌐 Backend REST API Endpoints

The backend runs on `http://localhost:5000` with automated JSON persistence in `server/data/db.json`:

- `GET /api/health` — API service health & metadata
- `GET /api/products` — Get all products (with category, fit, search, sort filters)
- `GET /api/products/:id` — Get single product details
- `POST /api/products` — Create new streetwear drop
- `PUT /api/products/:id` — Update product details
- `DELETE /api/products/:id` — Remove product from catalog
- `POST /api/products/:id/restock` — Add stock units (+20)
- `GET /api/orders` — List all orders
- `POST /api/orders` — Create new order (auto-updates stock & payment status)
- `PATCH /api/orders/:id/status` — Update order fulfillment (Processing, Shipped, Delivered)
- `GET /api/payments` — Get transaction logs
- `PATCH /api/payments/:refId/verify` — Verify UPI / card payments
- `GET /api/customers` — List VIP customers & metrics
- `GET /api/settings` — Get store settings (Raj Solanki details)
- `PUT /api/settings` — Update store settings
- `POST /api/newsletter` — Subscribe email to underground club
- `GET /api/stats` — Dashboard metrics & weekly sales chart data

