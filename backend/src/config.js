'use strict';
/**
 * Cấu hình đọc từ biến môi trường (file .env cùng cấp package.json, xem .env.example).
 * Mọi giá trị đều có mặc định an toàn để chạy local chỉ bằng `npm start`.
 */
const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

const ROOT = path.resolve(__dirname, '..');

const toPositiveInt = (value, fallback) => {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};
const toList = (value) => String(value || '').split(',').map((s) => s.trim()).filter(Boolean);
const toTrustProxy = (value) => {
  if (value === undefined || value === '' || value === 'false') return false;
  if (value === 'true') return true;
  const n = Number(value);
  return Number.isInteger(n) ? n : value; // số bước proxy, hoặc chuỗi như "loopback"
};

module.exports = Object.freeze({
  env: process.env.NODE_ENV || 'development',
  host: process.env.HOST || '127.0.0.1',
  port: toPositiveInt(process.env.PORT, 3000),
  dbPath: path.resolve(ROOT, process.env.DB_PATH || 'data/wedding.db'), // chỉ dùng khi KHÔNG có DATABASE_URL (SQLite)
  databaseUrl: String(process.env.DATABASE_URL || '').trim(),             // có giá trị = dùng PostgreSQL (xem storage.js)
  databaseSsl: String(process.env.DATABASE_SSL || '').trim().toLowerCase(), // '' = tự nhận · 'off' = tắt SSL · 'no-verify' = mã hoá nhưng không xác minh chứng chỉ
  frontendDir: path.resolve(ROOT, process.env.FRONTEND_DIR || '../frontend'),
  corsOrigins: toList(process.env.CORS_ORIGINS), // rỗng = chỉ cùng origin; "*" = mọi origin
  adminKey: process.env.ADMIN_KEY || '',          // rỗng = tắt các API /api/admin
  trustProxy: toTrustProxy(process.env.TRUST_PROXY),
  rateLimit: {
    windowMs: toPositiveInt(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
    postsPerWindow: toPositiveInt(process.env.RATE_LIMIT_MAX_POSTS, 20),
  },
});
