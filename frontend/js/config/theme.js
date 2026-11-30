/* Áp màu theme từ config.js trước khi vẽ trang (tránh nháy màu) */
(function () {
  var t = (window.WEDDING_CONFIG && window.WEDDING_CONFIG.theme) || {};
  var map = {
    '--c-bg': t.background, '--c-surface': t.surface, '--c-text': t.text,
    '--c-muted': t.muted, '--c-accent': t.accent, '--c-accent-soft': t.accentSoft
  };
  var root = document.documentElement;
  Object.keys(map).forEach(function (key) {
    if (!map[key]) return;
    var hex = String(map[key]).trim().replace('#', '');
    if (hex.length === 3) hex = hex.split('').map(function (c) { return c + c; }).join('');
    if (!/^[0-9a-f]{6}$/i.test(hex)) {
      console.warn('[Thiệp cưới] Mã màu theme không hợp lệ: ' + map[key] + ' → dùng màu mặc định');
      return;
    }
    var n = parseInt(hex, 16);
    root.style.setProperty(key, ((n >> 16) & 255) + ' ' + ((n >> 8) & 255) + ' ' + (n & 255));
  });
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta && t.background) meta.setAttribute('content', t.background);
})();
