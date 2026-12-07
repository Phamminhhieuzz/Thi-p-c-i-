/* Khối 5: LỊCH TRÌNH + TRANG PHỤC */
(function (W) {
  'use strict';
  var cfg = W.cfg, esc = W.esc, safeHex = W.safeHex, sectionTitle = W.sectionTitle;

  function renderSchedule() {
    var items = Array.isArray(cfg.timeline) ? cfg.timeline : [];
    var dc = cfg.dresscode || {};
    var colors = (Array.isArray(dc.colors) ? dc.colors : []).filter(function (c) { return safeHex(c && c.hex); });
    var timeline = items.length
      ? '<ol class="timeline">' + items.map(function (it) {
          return '<li class="tl-item"><div class="tl-when"><span class="tl-time">' + esc(it.time) + '</span>' +
            (it.day ? '<span class="tl-day">' + esc(it.day) + '</span>' : '') + '</div>' +
            '<div class="tl-what"><p class="tl-title">' + esc(it.title) + '</p>' +
            (it.description ? '<p class="tl-desc">' + esc(it.description) + '</p>' : '') + '</div></li>';
        }).join('') + '</ol>'
      : '';
    var dress = colors.length
      ? '<div class="dress"><h3 class="sub-title">Trang phục</h3>' +
        (dc.note ? '<p class="dress-note">' + esc(dc.note) + '</p>' : '') +
        '<ul class="swatches">' + colors.map(function (c) {
          return '<li><span class="swatch" style="background:' + safeHex(c.hex) + '" title="' + esc(c.hex) + '"></span><span class="swatch-name">' + esc(c.name || '') + '</span></li>';
        }).join('') + '</ul></div>'
      : '';
    if (!timeline && !dress) return '';
    return '<section id="schedule" class="sec sec-soft">' + sectionTitle('Lịch trình') + timeline + dress + '</section>';
  }

  W.renderSchedule = renderSchedule;
})(window.Wedding = window.Wedding || {});
