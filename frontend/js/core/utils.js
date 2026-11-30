/* Tiện ích dùng chung: DOM, escape HTML, định dạng ngày, icon, khoá cuộn */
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
  var safeUrl = function (u) { var s = String(u || '').trim(); return /^https?:\/\//i.test(s) ? s : ''; };
  var safeHex = function (c) { var s = String(c || '').trim(); return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s) ? s : ''; };
  var slug = function (s) {
    return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
      .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  };
  var WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  var HEART_PATH = 'M12 20.6s-7.3-4.4-9.4-9C1.2 8.4 3.2 4.8 6.8 4.8c2.1 0 3.6 1.1 5.2 3 1.6-1.9 3.1-3 5.2-3 3.6 0 5.6 3.6 4.2 6.8-2.1 4.6-9.4 9-9.4 9z';
  var heartSvg = function (cls) { return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" class="' + cls + '"><path d="' + HEART_PATH + '"/></svg>'; };

  function parseYMD(str) {
    var p = String(str || '').split('-').map(Number);
    var dt = new Date(p[0], p[1] - 1, p[2]);
    return { y: p[0], m: p[1], d: p[2], wd: dt.getDay(),
      valid: /^\d{4}-\d{2}-\d{2}$/.test(String(str)) && dt.getFullYear() === p[0] && dt.getMonth() === p[1] - 1 && dt.getDate() === p[2] };
  }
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
  W.safeHex = safeHex;
  W.slug = slug;
  W.WEEKDAYS = WEEKDAYS;
  W.heartSvg = heartSvg;
  W.parseYMD = parseYMD;
  W.eventStart = eventStart;
  W.iconName = iconName;
  W.refreshIcons = refreshIcons;
  W.lockScroll = lockScroll;
  W.unlockScroll = unlockScroll;
})(window.Wedding = window.Wedding || {});
