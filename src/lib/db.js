import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { Pool } from 'pg';

const BUNDLED_DATA_DIR = path.join(process.cwd(), 'src', 'data');
const RUNTIME_DATA_DIR = process.env.DATA_DIR || BUNDLED_DATA_DIR;

export function getUploadDir() {
  return process.env.UPLOAD_DIR || path.join(RUNTIME_DATA_DIR, 'uploads');
}

export function isPostgresConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

export function getPool() {
  if (!process.env.DATABASE_URL) return null;
  if (!globalThis.__minisfindPgPool) {
    const isLocal =
      process.env.DATABASE_URL.includes('localhost') ||
      process.env.DATABASE_URL.includes('127.0.0.1');
    globalThis.__minisfindPgPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: isLocal ? false : { rejectUnauthorized: false },
      max: 10,
    });
  }
  return globalThis.__minisfindPgPool;
}

export async function ensureSchema() {
  const pool = getPool();
  if (!pool) return false;
  if (!globalThis.__minisfindDbSchemaPromise) {
    globalThis.__minisfindDbSchemaPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS mf_products (
          id TEXT PRIMARY KEY,
          position INTEGER NOT NULL DEFAULT 0,
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS mf_orders (
          id TEXT PRIMARY KEY,
          seq BIGSERIAL,
          data JSONB NOT NULL,
          created_at TIMESTAMPTZ DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS mf_customers (
          id TEXT PRIMARY KEY,
          seq BIGSERIAL,
          phone_digits TEXT,
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS mf_reviews (
          id TEXT PRIMARY KEY,
          seq BIGSERIAL,
          product_id TEXT,
          hidden BOOLEAN DEFAULT FALSE,
          data JSONB NOT NULL,
          created_at TIMESTAMPTZ DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS mf_settings (
          key TEXT PRIMARY KEY,
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS mf_otp_codes (
          phone TEXT PRIMARY KEY,
          otp TEXT NOT NULL,
          name TEXT DEFAULT '',
          expires_at BIGINT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS mf_pending_payments (
          order_id TEXT PRIMARY KEY,
          data JSONB NOT NULL,
          created_at TIMESTAMPTZ DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS mf_media_assets (
          filename TEXT PRIMARY KEY,
          mime_type TEXT NOT NULL,
          size_bytes INTEGER NOT NULL,
          bytes BYTEA NOT NULL,
          created_at TIMESTAMPTZ DEFAULT NOW()
        );
      `);
      return true;
    })().catch((err) => {
      globalThis.__minisfindDbSchemaPromise = null;
      throw err;
    });
  }
  return globalThis.__minisfindDbSchemaPromise;
}

function readLocalJson(filename, fallback) {
  const runtimePath = path.join(RUNTIME_DATA_DIR, filename);
  const bundledPath = path.join(BUNDLED_DATA_DIR, filename);
  try {
    if (fs.existsSync(runtimePath)) {
      return JSON.parse(fs.readFileSync(runtimePath, 'utf8'));
    }
    if (fs.existsSync(bundledPath)) {
      return JSON.parse(fs.readFileSync(bundledPath, 'utf8'));
    }
  } catch (err) {
    console.error(`Error reading ${filename}:`, err);
  }
  return fallback;
}

function writeLocalJson(filename, data) {
  try {
    if (!fs.existsSync(RUNTIME_DATA_DIR)) {
      fs.mkdirSync(RUNTIME_DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(path.join(RUNTIME_DATA_DIR, filename), JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error(`Error writing ${filename}:`, err);
    return false;
  }
}

// ---------- PRODUCTS ----------
export async function getProductsList() {
  const pool = getPool();
  if (!pool) return readLocalJson('products.json', []);
  await ensureSchema();
  const { rows } = await pool.query('SELECT data FROM mf_products ORDER BY position ASC');
  if (rows.length === 0) {
    const seed = readLocalJson('products.json', []);
    if (seed.length > 0) await saveProductsList(seed);
    return seed;
  }
  return rows.map((r) => r.data);
}

export async function saveProductsList(list = []) {
  const pool = getPool();
  if (!pool) return writeLocalJson('products.json', list);
  await ensureSchema();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM mf_products');
    for (let i = 0; i < list.length; i++) {
      await client.query(
        'INSERT INTO mf_products (id, position, data, updated_at) VALUES ($1, $2, $3::jsonb, NOW())',
        [list[i].id, i, JSON.stringify(list[i])]
      );
    }
    await client.query('COMMIT');
    return true;
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('saveProductsList PG error:', err);
    return false;
  } finally {
    client.release();
  }
}

// ---------- ORDERS ----------
export async function getOrdersList() {
  const pool = getPool();
  if (!pool) return readLocalJson('orders.json', []);
  await ensureSchema();
  const { rows } = await pool.query('SELECT data FROM mf_orders ORDER BY seq DESC');
  if (rows.length === 0) {
    const seed = readLocalJson('orders.json', []);
    if (seed.length > 0) await saveOrdersList(seed);
    return seed;
  }
  return rows.map((r) => r.data);
}

export async function saveOrdersList(list = []) {
  const pool = getPool();
  if (!pool) return writeLocalJson('orders.json', list);
  await ensureSchema();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM mf_orders');
    // Insert reversed so seq DESC preserves index 0 = newest
    for (let i = list.length - 1; i >= 0; i--) {
      await client.query(
        'INSERT INTO mf_orders (id, data) VALUES ($1, $2::jsonb)',
        [list[i].id, JSON.stringify(list[i])]
      );
    }
    await client.query('COMMIT');
    return true;
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('saveOrdersList PG error:', err);
    return false;
  } finally {
    client.release();
  }
}

// ---------- CUSTOMERS ----------
export async function getCustomersList() {
  const pool = getPool();
  if (!pool) return readLocalJson('customers.json', []);
  await ensureSchema();
  const { rows } = await pool.query('SELECT data FROM mf_customers ORDER BY seq DESC');
  if (rows.length === 0) {
    const seed = readLocalJson('customers.json', []);
    if (seed.length > 0) await saveCustomersList(seed);
    return seed;
  }
  return rows.map((r) => r.data);
}

export async function saveCustomersList(list = []) {
  const pool = getPool();
  if (!pool) return writeLocalJson('customers.json', list);
  await ensureSchema();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM mf_customers');
    for (let i = list.length - 1; i >= 0; i--) {
      const digits = String(list[i].phone || '').replace(/\D/g, '').slice(-10);
      await client.query(
        'INSERT INTO mf_customers (id, phone_digits, data, updated_at) VALUES ($1, $2, $3::jsonb, NOW())',
        [list[i].id, digits, JSON.stringify(list[i])]
      );
    }
    await client.query('COMMIT');
    return true;
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('saveCustomersList PG error:', err);
    return false;
  } finally {
    client.release();
  }
}

// ---------- REVIEWS ----------
export async function getReviewsList() {
  const pool = getPool();
  if (!pool) return readLocalJson('reviews.json', []);
  await ensureSchema();
  const { rows } = await pool.query('SELECT data FROM mf_reviews ORDER BY seq DESC');
  if (rows.length === 0) {
    const seed = readLocalJson('reviews.json', []);
    if (seed.length > 0) await saveReviewsList(seed);
    return seed;
  }
  return rows.map((r) => r.data);
}

export async function saveReviewsList(list = []) {
  const pool = getPool();
  if (!pool) return writeLocalJson('reviews.json', list);
  await ensureSchema();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM mf_reviews');
    for (let i = list.length - 1; i >= 0; i--) {
      await client.query(
        'INSERT INTO mf_reviews (id, product_id, hidden, data) VALUES ($1, $2, $3, $4::jsonb)',
        [list[i].id, list[i].productId || '', Boolean(list[i].hidden), JSON.stringify(list[i])]
      );
    }
    await client.query('COMMIT');
    return true;
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('saveReviewsList PG error:', err);
    return false;
  } finally {
    client.release();
  }
}

// ---------- SETTINGS (site-config.json & webhook-config.json) ----------
export async function getSettingDoc(key, fallbackFilename) {
  const pool = getPool();
  if (!pool) return readLocalJson(fallbackFilename, null);
  await ensureSchema();
  const { rows } = await pool.query('SELECT data FROM mf_settings WHERE key = $1', [key]);
  if (rows.length === 0) {
    const seed = readLocalJson(fallbackFilename, null);
    if (seed) await saveSettingDoc(key, fallbackFilename, seed);
    return seed;
  }
  return rows[0].data;
}

export async function saveSettingDoc(key, fallbackFilename, data) {
  const pool = getPool();
  if (!pool) return writeLocalJson(fallbackFilename, data);
  await ensureSchema();
  await pool.query(
    `INSERT INTO mf_settings (key, data, updated_at)
     VALUES ($1, $2::jsonb, NOW())
     ON CONFLICT (key) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()`,
    [key, JSON.stringify(data)]
  );
  return true;
}

// ---------- OTP STORE ----------
const memOtpStore = globalThis.__minisfindOtpStore || new Map();
globalThis.__minisfindOtpStore = memOtpStore;

export async function setOtpRecord(phone, record) {
  const pool = getPool();
  if (!pool) {
    memOtpStore.set(phone, record);
    return;
  }
  await ensureSchema();
  await pool.query(
    `INSERT INTO mf_otp_codes (phone, otp, name, expires_at)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (phone) DO UPDATE SET otp = EXCLUDED.otp, name = EXCLUDED.name, expires_at = EXCLUDED.expires_at`,
    [phone, record.otp, record.name || '', record.expiresAt]
  );
}

export async function getOtpRecord(phone) {
  const pool = getPool();
  if (!pool) return memOtpStore.get(phone) || null;
  await ensureSchema();
  const { rows } = await pool.query('SELECT otp, name, expires_at FROM mf_otp_codes WHERE phone = $1', [phone]);
  if (rows.length === 0) return null;
  return { otp: rows[0].otp, name: rows[0].name, expiresAt: Number(rows[0].expires_at) };
}

export async function removeOtpRecord(phone) {
  const pool = getPool();
  if (!pool) {
    memOtpStore.delete(phone);
    return;
  }
  await ensureSchema();
  await pool.query('DELETE FROM mf_otp_codes WHERE phone = $1', [phone]);
}

// ---------- PENDING RAZORPAY PAYMENTS ----------
const memPendingPayments = globalThis.__minisfindPendingPayments || new Map();
globalThis.__minisfindPendingPayments = memPendingPayments;

export async function savePendingPaymentRecord(orderId, snapshot) {
  const pool = getPool();
  if (!pool) {
    memPendingPayments.set(orderId, snapshot);
    return;
  }
  await ensureSchema();
  await pool.query(
    `INSERT INTO mf_pending_payments (order_id, data)
     VALUES ($1, $2::jsonb)
     ON CONFLICT (order_id) DO UPDATE SET data = EXCLUDED.data`,
    [orderId, JSON.stringify(snapshot)]
  );
}

export async function getPendingPaymentRecord(orderId) {
  const pool = getPool();
  if (!pool) return memPendingPayments.get(orderId) || null;
  await ensureSchema();
  const { rows } = await pool.query('SELECT data FROM mf_pending_payments WHERE order_id = $1', [orderId]);
  return rows.length > 0 ? rows[0].data : null;
}

export async function deletePendingPaymentRecord(orderId) {
  const pool = getPool();
  if (!pool) {
    memPendingPayments.delete(orderId);
    return;
  }
  await ensureSchema();
  await pool.query('DELETE FROM mf_pending_payments WHERE order_id = $1', [orderId]);
}

// ---------- MEDIA ASSET STORAGE (Cloudinary -> Persistent Disk -> PostgreSQL -> Local Disk) ----------
export async function uploadToCloudinary(buffer, filename, mimeType) {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  const folder = process.env.CLOUDINARY_FOLDER || 'minisfind';

  const timestamp = Math.floor(Date.now() / 1000);
  const publicId = `${path.parse(filename).name}_${timestamp}`.replace(/[^a-zA-Z0-9_-]/g, '_');
  const paramsToSign = `folder=${folder}&public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash('sha1').update(paramsToSign).digest('hex');

  const isVideo = mimeType?.startsWith('video/');
  const resourceType = isVideo ? 'video' : 'image';

  const form = new FormData();
  form.append('file', new Blob([buffer], { type: mimeType }), filename);
  form.append('api_key', apiKey);
  form.append('timestamp', String(timestamp));
  form.append('signature', signature);
  form.append('folder', folder);
  form.append('public_id', publicId);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`, {
    method: 'POST',
    body: form,
  });

  const data = await res.json();
  if (!res.ok || !data.secure_url) {
    throw new Error(data?.error?.message || 'Cloudinary upload failed');
  }
  return { url: data.secure_url, provider: 'cloudinary', filename: data.public_id };
}

export async function saveMediaAsset({ filename, mimeType, buffer }) {
  // 1. Cloudinary CDN if configured
  if (isCloudinaryConfigured()) {
    return uploadToCloudinary(buffer, filename, mimeType);
  }

  // 2. Render Persistent Disk (DATA_DIR / UPLOAD_DIR explicitly configured)
  if (process.env.DATA_DIR || process.env.UPLOAD_DIR) {
    const dir = getUploadDir();
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, filename), buffer);
    return {
      url: `/api/upload?file=${encodeURIComponent(filename)}`,
      provider: 'persistent-disk',
      filename,
    };
  }

  // 3. PostgreSQL bytea fallback (persists across Render Free Tier restarts/deploys)
  const pool = getPool();
  if (pool) {
    await ensureSchema();
    await pool.query(
      `INSERT INTO mf_media_assets (filename, mime_type, size_bytes, bytes)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (filename) DO UPDATE SET mime_type = EXCLUDED.mime_type, size_bytes = EXCLUDED.size_bytes, bytes = EXCLUDED.bytes`,
      [filename, mimeType, buffer.length, buffer]
    );
    return {
      url: `/api/upload?file=${encodeURIComponent(filename)}`,
      provider: 'postgresql',
      filename,
    };
  }

  // 4. Local disk fallback
  const dir = getUploadDir();
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, filename), buffer);
  return {
    url: `/api/upload?file=${encodeURIComponent(filename)}`,
    provider: 'local-disk',
    filename,
  };
}

export async function readMediaAsset(filename) {
  // Check filesystem first if exists (local or Render disk)
  const diskPath = path.join(getUploadDir(), filename);
  if (fs.existsSync(diskPath)) {
    return { buffer: fs.readFileSync(diskPath), mimeType: null, source: 'disk' };
  }

  // Check PostgreSQL media table
  const pool = getPool();
  if (pool) {
    await ensureSchema();
    const { rows } = await pool.query(
      'SELECT mime_type, bytes FROM mf_media_assets WHERE filename = $1',
      [filename]
    );
    if (rows.length > 0) {
      return { buffer: rows[0].bytes, mimeType: rows[0].mime_type, source: 'postgresql' };
    }
  }
  return null;
}

export async function listMediaAssets() {
  const items = [];
  const dir = getUploadDir();
  if (fs.existsSync(dir)) {
    for (const file of fs.readdirSync(dir)) {
      const full = path.join(dir, file);
      const stat = fs.statSync(full);
      if (stat.isFile()) {
        items.push({
          filename: file,
          url: `/api/upload?file=${encodeURIComponent(file)}`,
          sizeBytes: stat.size,
          createdAt: stat.mtime.toISOString(),
          storage: process.env.DATA_DIR || process.env.UPLOAD_DIR ? 'persistent-disk' : 'local-disk',
        });
      }
    }
  }

  const pool = getPool();
  if (pool) {
    await ensureSchema();
    const { rows } = await pool.query(
      'SELECT filename, mime_type, size_bytes, created_at FROM mf_media_assets ORDER BY created_at DESC'
    );
    for (const r of rows) {
      if (!items.some((i) => i.filename === r.filename)) {
        items.push({
          filename: r.filename,
          mimeType: r.mime_type,
          url: `/api/upload?file=${encodeURIComponent(r.filename)}`,
          sizeBytes: r.size_bytes,
          createdAt: r.created_at,
          storage: 'postgresql',
        });
      }
    }
  }

  return items.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

export async function deleteMediaAsset(filename) {
  let deleted = false;
  const diskPath = path.join(getUploadDir(), filename);
  if (fs.existsSync(diskPath)) {
    fs.unlinkSync(diskPath);
    deleted = true;
  }
  const pool = getPool();
  if (pool) {
    await ensureSchema();
    const res = await pool.query('DELETE FROM mf_media_assets WHERE filename = $1', [filename]);
    if (res.rowCount > 0) deleted = true;
  }
  return deleted;
}

export async function getStorageHealthStatus() {
  const hasPg = isPostgresConfigured();
  const hasCloud = isCloudinaryConfigured();
  const hasPersistentDisk = Boolean(process.env.DATA_DIR || process.env.UPLOAD_DIR);

  let dbConnected = false;
  let counts = { products: 0, orders: 0, customers: 0, reviews: 0, mediaAssets: 0 };
  let dbError = '';

  if (hasPg) {
    try {
      await ensureSchema();
      const pool = getPool();
      const [p, o, c, r, m] = await Promise.all([
        pool.query('SELECT COUNT(*)::int AS cnt FROM mf_products'),
        pool.query('SELECT COUNT(*)::int AS cnt FROM mf_orders'),
        pool.query('SELECT COUNT(*)::int AS cnt FROM mf_customers'),
        pool.query('SELECT COUNT(*)::int AS cnt FROM mf_reviews'),
        pool.query('SELECT COUNT(*)::int AS cnt FROM mf_media_assets'),
      ]);
      dbConnected = true;
      counts = {
        products: p.rows[0].cnt,
        orders: o.rows[0].cnt,
        customers: c.rows[0].cnt,
        reviews: r.rows[0].cnt,
        mediaAssets: m.rows[0].cnt,
      };
    } catch (err) {
      dbError = err.message || 'Database connection failed';
    }
  } else {
    counts = {
      products: readLocalJson('products.json', []).length,
      orders: readLocalJson('orders.json', []).length,
      customers: readLocalJson('customers.json', []).length,
      reviews: readLocalJson('reviews.json', []).length,
      mediaAssets: fs.existsSync(getUploadDir()) ? fs.readdirSync(getUploadDir()).length : 0,
    };
  }

  return {
    databaseDriver: hasPg ? 'postgresql' : hasPersistentDisk ? 'persistent-disk-json' : 'local-json',
    databaseConnected: hasPg ? dbConnected : true,
    databaseError: dbError || null,
    mediaDriver: hasCloud
      ? 'cloudinary'
      : hasPersistentDisk
      ? 'persistent-disk'
      : hasPg
      ? 'postgresql'
      : 'local-disk',
    cloudinaryConfigured: hasCloud,
    persistentDiskConfigured: hasPersistentDisk,
    dataDir: RUNTIME_DATA_DIR,
    counts,
    envChecklist: {
      DATABASE_URL: hasPg,
      RAZORPAY_KEYS: Boolean((process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID) && process.env.RAZORPAY_KEY_SECRET),
      ADMIN_PASSWORD_CUSTOM: Boolean(process.env.ADMIN_PASSWORD),
      FAST2SMS_API_KEY: Boolean(process.env.FAST2SMS_API_KEY),
      CLOUDINARY: hasCloud,
    },
  };
}
