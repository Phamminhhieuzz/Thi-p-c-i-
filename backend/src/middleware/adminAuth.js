'use strict';
const crypto = require('node:crypto');

const digest = (s) => crypto.createHash('sha256').update(String(s)).digest();

/** Bảo vệ /api/admin bằng khoá ADMIN_KEY: header "X-Admin-Key: <khoá>" hoặc "Authorization: Bearer <khoá>". */
function adminAuth(adminKey) {
  return (req, res, next) => {
    if (!adminKey) return res.status(503).json({ error: 'admin_disabled', message: 'Chưa đặt ADMIN_KEY nên API quản trị đang tắt.' });
    const bearer = (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
    const provided = req.get('x-admin-key') || bearer;
    if (!crypto.timingSafeEqual(digest(provided), digest(adminKey))) {
      return res.status(401).json({ error: 'unauthorized', message: 'Sai hoặc thiếu khoá quản trị.' });
    }
    return next();
  };
}

module.exports = { adminAuth };
