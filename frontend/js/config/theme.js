/* Áp màu theme từ config trước khi vẽ trang (tránh nháy màu). Mỗi thiệp một bộ màu: Nhà Trai màu chàm, Nhà Gái màu son. */
(function () {
  var t = (window.WEDDING_CONFIG && window.WEDDING_CONFIG.theme) || {};
  var map = {
    '--c-bg': t.background, '--c-surface': t.surface, '--c-text': t.text,
    '--c-muted': t.muted, '--c-accent': t.accent, '--c-accent-soft': t.accentSoft,
    '--c-deep': t.deep, '--c-gold': t.gold, '--c-seal': t.seal
  };
  var root = document.documentElement;
  var rgb = function (v) {
    var hex = String(v || '').trim().replace('#', '');
    if (hex.length === 3) hex = hex.split('').map(function (c) { return c + c; }).join('');
    if (!/^[0-9a-f]{6}$/i.test(hex)) return '';
    var n = parseInt(hex, 16);
    return ((n >> 16) & 255) + ' ' + ((n >> 8) & 255) + ' ' + (n & 255);
  };
  Object.keys(map).forEach(function (key) {
    if (!map[key]) return;
    var v = rgb(map[key]);
    if (!v) { console.warn('[Thiệp cưới] Mã màu theme không hợp lệ: ' + map[key] + ' → dùng màu mặc định'); return; }
    root.style.setProperty(key, v);
  });
  // Mũi tên ô chọn / biểu tượng trong ảnh SVG không dùng được biến CSS nên dựng sẵn theo màu nhấn (styles.css dùng --select-arrow)
  var ah = String(t.accent || '').trim().replace('#', '');
  if (/^[0-9a-f]{6}$/i.test(ah)) {
    root.style.setProperty('--select-arrow', 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'16\' height=\'16\' fill=\'none\' stroke=\'%23' + ah + '\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\' viewBox=\'0 0 24 24\'%3E%3Cpath d=\'m6 9 6 6 6-6\'/%3E%3C/svg%3E")');
  }
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta && (t.deep || t.background)) meta.setAttribute('content', t.deep || t.background);
})();
