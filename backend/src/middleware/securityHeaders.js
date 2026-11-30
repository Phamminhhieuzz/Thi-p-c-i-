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

/** Riêng trang /admin (chứa khoá quản trị trong bộ nhớ trang): CSP chặt, không cho nhúng iframe, không lập chỉ mục, không lưu cache. */
function adminPageHeaders(req, res, next) {
  res.set({
    'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    'X-Frame-Options': 'DENY',
    'X-Robots-Tag': 'noindex, nofollow',
    'Referrer-Policy': 'no-referrer',
    'Cache-Control': 'no-store',
  });
  next();
}

module.exports = { securityHeaders, adminPageHeaders };
