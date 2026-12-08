'use strict';
const crypto = require('node:crypto');
const rateLimit = require('express-rate-limit');

const digest = (s) => crypto.createHash('sha256').update(String(s)).digest();

/** Bảo vệ /api/admin bằng mật khẩu ADMIN_KEY: header "Authorization: Bearer <mật khẩu>" (hoặc "X-Admin-Key: <mật khẩu>"). */
function adminAuth(adminKey) {
  return (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    if (!adminKey) return res.status(503).json({ error: 'admin_disabled', message: 'Trang quản trị đang tắt: chưa đặt mật khẩu ADMIN_KEY trên máy chủ.' });
    const bearer = (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
    const provided = req.get('x-admin-key') || bearer;
    if (!provided || !crypto.timingSafeEqual(digest(provided), digest(adminKey))) {
      return res.status(401).json({ error: 'unauthorized', message: 'Sai mật khẩu quản trị.' });
    }
    return next();
  };
}

/** Chống dò mật khẩu: mỗi IP tối đa `limit` lần bị từ chối (sai mật khẩu, file hỏng…) trong 15 phút; lần thành công không tính. */
function adminLimiter({ windowMs = 15 * 60 * 1000, limit = 20 } = {}) {
  return rateLimit({
    windowMs,
    limit,
    skipSuccessfulRequests: true,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (req, res) => res.status(429).json({ error: 'rate_limited', message: 'Nhập sai quá nhiều lần, vui lòng thử lại sau 15 phút.' }),
  });
}

module.exports = { adminAuth, adminLimiter };
