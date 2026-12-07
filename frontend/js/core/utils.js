/* Tiện ích dùng chung: DOM, escape HTML, kiểm tra link/ảnh, định dạng ngày, icon, khoá cuộn */
(function (W) {
  'use strict';

  var cfg = window.WEDDING_CONFIG;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var pad = function (n) { return String(n).padStart(2, '0'); };
  /* Link ra ngoài (bản đồ, nhạc, QR): chỉ nhận http(s)://… */
  var safeUrl = function (u) { var s = String(u || '').trim(); return /^https?:\/\//i.test(s) ? s : ''; };
  /* Ảnh: nhận http(s)://… hoặc đường dẫn tương đối trong thư mục web (vd "images/3K5A9059-1080.jpg"); chặn mọi "scheme:" khác */
  var safeSrc = function (u) {
    var s = String(u || '').trim();
    if (/^https?:\/\//i.test(s)) return s;
    return /^(?![a-z][a-z0-9+.-]*:)(?!\/\/)[\w\-./%]+$/i.test(s) ? s : '';
  };
  /* srcset dạng "a.jpg 640w, b.jpg 1080w": mọi phần phải hợp lệ, sai một phần → bỏ cả srcset (ảnh vẫn hiện bằng src) */
  var safeSrcset = function (v) {
    var parts = String(v || '').split(',').map(function (p) { return p.trim(); }).filter(Boolean);
    if (!parts.length) return '';
    var ok = parts.every(function (p) {
      var m = p.split(/\s+/);
      return m.length === 2 && safeSrc(m[0]) && /^\d+w$/.test(m[1]);
    });
    return ok ? parts.join(', ') : '';
  };
  var safeHex = function (c) { var s = String(c || '').trim(); return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s) ? s : ''; };
  var slug = function (s) {
    return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
      .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  };
  var WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

  function parseYMD(str) {
    var p = String(str || '').split('-').map(Number);
    var dt = new Date(p[0], p[1] - 1, p[2]);
    return { y: p[0], m: p[1], d: p[2], wd: dt.getDay(),
      valid: /^\d{4}-\d{2}-\d{2}$/.test(String(str)) && dt.getFullYear() === p[0] && dt.getMonth() === p[1] - 1 && dt.getDate() === p[2] };
  }
  /* "27.12.2026" */
  function dotDate(str) { var p = parseYMD(str); return pad(p.d) + '.' + pad(p.m) + '.' + p.y; }
  function eventStart(ev) {
    return new Date(ev.date + 'T' + (ev.guestTime || '00:00') + ':00' + ((cfg && cfg.timezone) || '+07:00'));
  }
  function iconName(name, fallback) {
    var n = String(name || '').trim();
    var lib = window.lucide && window.lucide.icons;
    if (!n || !lib) return n || fallback;
    var pascal = n.replace(/(^\w|-\w)/g, function (m) { return m.replace('-', '').toUpperCase(); });
    if (lib[pascal]) return n;
    console.warn('[Thiệp cưới] Không có icon Lucide tên "' + n + '" → dùng "' + fallback + '"');
    return fallback;
  }
  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons({ attrs: { 'stroke-width': 1.6 } });
    } else {
      console.warn('[Thiệp cưới] Không tải được Lucide Icons (kiểm tra mạng/CDN).');
    }
  }

  /* Khoá cuộn trang khi mở cover / modal / lightbox */
  var lockCount = 0;
  function lockScroll() { if (lockCount++ === 0) document.documentElement.classList.add('is-locked'); }
  function unlockScroll() { if (lockCount > 0 && --lockCount === 0) document.documentElement.classList.remove('is-locked'); }

  W.cfg = cfg;
  W.$ = $;
  W.$$ = $$;
  W.esc = esc;
  W.pad = pad;
  W.safeUrl = safeUrl;
  W.safeSrc = safeSrc;
  W.safeSrcset = safeSrcset;
  W.safeHex = safeHex;
  W.slug = slug;
  W.WEEKDAYS = WEEKDAYS;
  W.parseYMD = parseYMD;
  W.dotDate = dotDate;
  W.eventStart = eventStart;
  W.iconName = iconName;
  W.refreshIcons = refreshIcons;
  W.lockScroll = lockScroll;
  W.unlockScroll = unlockScroll;
})(window.Wedding = window.Wedding || {});
