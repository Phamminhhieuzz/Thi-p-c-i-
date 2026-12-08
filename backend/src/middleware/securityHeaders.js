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

/** Riêng trang /admin (giữ mật khẩu trong bộ nhớ trang): CSP chặt, không cho nhúng iframe, không lập chỉ mục, không lưu cache.
 *  media-src: nghe thử bài đang dùng (cùng máy chủ), file vừa chọn (blob:) và nhạc mặc định (link https); phông chữ Google giống trang thiệp. */
function adminPageHeaders(req, res, next) {
  res.set({
    'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; connect-src 'self'; img-src 'self' data:; media-src 'self' blob: https:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    'X-Frame-Options': 'DENY',
    'X-Robots-Tag': 'noindex, nofollow',
    'Referrer-Policy': 'no-referrer',
    'Cache-Control': 'no-store',
  });
  next();
}

module.exports = { securityHeaders, adminPageHeaders };
