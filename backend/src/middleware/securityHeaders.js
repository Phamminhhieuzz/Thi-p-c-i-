'use strict';

/** Vài header an toàn cơ bản (không đặt CSP vì thiệp dùng Tailwind Play CDN chạy script nội tuyến). */
function securityHeaders(req, res, next) {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'SAMEORIGIN',
  });
  next();
}

module.exports = { securityHeaders };
