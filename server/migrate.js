import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, 'data', 'db.json');
const SCHEMA_FILE = path.join(__dirname, 'schema.sql');

async function runMigration() {
  console.log('--- TEE AND TREND DATABASE MIGRATION UTILITY ---');
  
  if (!process.env.DATABASE_URL) {
    console.error('[ERROR] DATABASE_URL environment variable is not defined.');
    console.log('Configure DATABASE_URL=postgresql://user:pass@host:5432/dbname in .env first.');
    process.exit(1);
  }

  const { Pool } = pg;
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  });

  try {
    console.log('[1/3] Executing schema.sql to ensure all PostgreSQL tables exist...');
    const schemaSql = fs.readFileSync(SCHEMA_FILE, 'utf8');
    await pool.query(schemaSql);
    console.log('[1/3] Schema applied successfully.');

    console.log('[2/3] Reading existing server/data/db.json data...');
    if (!fs.existsSync(DB_FILE)) {
      console.log('No db.json found to migrate.');
      process.exit(0);
    }
    const dbData = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));

    // Migrate Products
    console.log(`[3/3] Migrating ${(dbData.products || []).length} products to PostgreSQL...`);
    for (const prod of (dbData.products || [])) {
      await pool.query(
        `INSERT INTO products (id, name, category, fit, price, original_price, discount, rating, reviews_count, gsm, description, stock, sizes, colors, images, is_trending, is_new_drop, is_best_seller, is_limited_edition)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
         ON CONFLICT (id) DO UPDATE SET
           name = EXCLUDED.name,
           price = EXCLUDED.price,
           stock = EXCLUDED.stock,
           updated_at = CURRENT_TIMESTAMP`,
        [
          prod.id,
          prod.name,
          prod.category || 'Oversized Tees',
          prod.fit || 'Oversized Fit',
          Number(prod.price),
          Number(prod.originalPrice) || Number(prod.price) + 700,
          prod.discount || '25% OFF',
          Number(prod.rating) || 5.0,
          Number(prod.reviewsCount) || 1,
          prod.gsm || '240 GSM Combed Cotton',
          prod.description || '',
          Number(prod.stock) || 20,
          JSON.stringify(prod.sizes || ['S', 'M', 'L', 'XL', 'XXL']),
          JSON.stringify(prod.colors || [{ name: 'Default', hex: '#111111' }]),
          JSON.stringify(prod.images || ['/images/tee-f1-beige.jpeg']),
          !!prod.isTrending,
          prod.isNewDrop !== undefined ? !!prod.isNewDrop : true,
          !!prod.isBestSeller,
          !!prod.isLimitedEdition
        ]
      );
    }
    console.log('All products successfully synchronized into PostgreSQL!');

    // Migrate Store Settings
    if (dbData.settings) {
      await pool.query(
        `INSERT INTO settings (key, value)
         VALUES ('store_settings', $1)
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = CURRENT_TIMESTAMP`,
        [JSON.stringify(dbData.settings)]
      );
      console.log('Store settings successfully migrated into PostgreSQL!');
    }

    console.log('\n======================================================');
    console.log('DATABASE MIGRATION COMPLETED SUCCESSFULLY!');
    console.log('======================================================');
  } catch (err) {
    console.error('Migration failed:', err.message);
  } finally {
    await pool.end();
  }
}

runMigration();
