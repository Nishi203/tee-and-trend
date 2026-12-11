# TEE AND TREND — Live Deployment Guide

This project runs as a unified full-stack **Node.js + Express** server (`server/index.js`) that serves both the built React storefront (`dist/`) and all backend APIs (`/api/*`).

> **Important:** Do **not** deploy to static-only hosting (GitHub Pages / static Netlify). Deploy on a Node.js host such as **Render**, **Railway**, or a **VPS**.

---

## Option 1: 1-Click Deploy on Render (Includes Persistent PostgreSQL)

1. Push this repository to GitHub (make sure `.env` is NOT committed; `.gitignore` already excludes it).
2. In Render Dashboard, click **New → Blueprint** and select this repository.
3. Render automatically reads `render.yaml`, provisions the `tee-and-trend` Node.js Web Service + `tee-and-trend-db` PostgreSQL database, builds (`npm install && npm run build`), and starts (`npm start`).
4. In Render **Environment Variables**, set your live keys:
   - `FRONTEND_URL`: `https://your-render-url.onrender.com` (or your custom domain `https://teeandtrend.com`)
   - `EMAIL_USER`: `rajsolanki3813@gmail.com`
   - `EMAIL_PASS`: Your 16-character Gmail App Password (`myaccount.google.com/apppasswords`)
   - `FAST2SMS_API_KEY`: Your Fast2SMS Dev API key (for live SMS to `96015 70814` & customer mobile numbers)
   - `OWNER_NOTIFICATION_PHONE`: `9601570814`
   - `OWNER_CALLMEBOT_APIKEY`: CallMeBot API key so new orders silently alert your WhatsApp (`+91 96015 70814`) directly from the server with zero customer action
   - `WHATSAPP_CLOUD_TOKEN` + `WHATSAPP_PHONE_NUMBER_ID` (or `WHATSAPP_WEBHOOK_URL` / Twilio): For zero-click background WhatsApp "Order Confirmed" delivery to customers when an order is confirmed (without these, Admin Console uses 1-click direct `wa.me` WhatsApp redirect)
   - `RAZORPAY_KEY_ID`: `rzp_live_...`
   - `RAZORPAY_KEY_SECRET`: Your live Razorpay key secret
   - `RAZORPAY_WEBHOOK_SECRET`: Your Razorpay webhook secret

---

## Option 2: Deploy on Railway / VPS

- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Environment Variables:** Copy `.env.example` into `.env` (or paste into Railway Variables) and fill in `DATABASE_URL`, `SESSION_SECRET`, `EMAIL_USER`, `EMAIL_PASS`, `FAST2SMS_API_KEY`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `FRONTEND_URL`.

---

## Option 3: Deploy on Vercel (Frontend + Express Serverless API)

This repo also includes [vercel.json](vercel.json) and [api/index.js](api/index.js) so you can deploy directly on **Vercel**:

1. Go to **vercel.com/new**, import **`Nishi203/tee-and-trend`** from GitHub, and click **Deploy**.
2. Add a PostgreSQL database (recommended — in your Vercel Project → **Storage → Create Database → Neon / Postgres**) so orders, customers, admin sessions, and uploaded screenshots persist across serverless invocations. Vercel automatically sets **`DATABASE_URL`**.
3. In Vercel **Project Settings → Environment Variables**, add:
   - `NODE_ENV` = `production`
   - `SESSION_SECRET` = any long 32+ char random string
   - `ADMIN_EMAIL` = `rajsolanki3813@gmail.com`
   - `OWNER_NOTIFICATION_PHONE` = `9601570814`
   - `OWNER_CALLMEBOT_APIKEY` = *(optional, for silent direct owner WhatsApp alerts)*
   - `EMAIL_USER` / `EMAIL_PASS`, `FAST2SMS_API_KEY`, `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` *(optional)*
4. Redeploy once after adding Environment Variables so Vercel picks them up.

---

## What Is Automatically Handled in Production

- **Reverse Proxy Cookies (`trust proxy`):** `app.set('trust proxy', 1)` is configured so `secure: true` session cookies persist behind HTTPS proxies.
- **PostgreSQL Auto-Sync:** When `DATABASE_URL` is provided, `server/index.js` automatically initializes `user_sessions`, `tt_app_state`, and `tt_uploaded_images` tables so orders, products, customers, notifications, sessions, and uploaded images survive restarts and redeploys.
- **Same-Host & Multi-Origin CORS:** Automatically permits requests from your live deployed domain as well as comma-separated origins in `FRONTEND_URL`.
- **Production Readiness Status:** Log in to Admin Console → **Store Settings** to verify live indicators for Database, Gmail SMTP, Fast2SMS, and Razorpay.
