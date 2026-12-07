/* Màn hình mở thiệp: đổ dữ liệu vào khung tĩnh có sẵn trong HTML (ảnh bìa ngoài, tên, ngày, con dấu) */
(function (W) {
  'use strict';
  var cfg = W.cfg, $ = W.$, $$ = W.$$, esc = W.esc, safeSrc = W.safeSrc, safeSrcset = W.safeSrcset, SIZES = W.SIZES, WEEKDAYS = W.WEEKDAYS, parseYMD = W.parseYMD, dotDate = W.dotDate, sealSvg = W.sealSvg;

  function fillCover(ctx) {
    var c = cfg.cover || {};
    var src = safeSrc(c.image) || safeSrc((cfg.hero || {}).image);
    var srcset = safeSrc(c.image) ? safeSrcset(c.srcset) : '';
    $$('[data-cover-img]').forEach(function (el) {
      if (srcset) { el.setAttribute('sizes', SIZES.screen); el.setAttribute('srcset', srcset); }
      if (src) el.src = src;
    });
    var p = parseYMD(ctx.event.date);
    $('#cover-greeting').textContent = c.greeting || 'Trân trọng kính mời';
    $('#cover-ceremony').textContent = ctx.ceremony;
    $('#cover-names').innerHTML = '<span class="cover-line" data-fit="cover">' + esc(ctx.first.shortName) + '</span>' +
      '<span class="cover-line" data-fit="cover"><span class="amp">&amp;</span> ' + esc(ctx.second.shortName) + '</span>';
    $('#cover-date').textContent = WEEKDAYS[p.wd] + ', ' + dotDate(ctx.event.date);
    $('#cover-seal').innerHTML = sealSvg('cover-seal');
    $('#open-btn-text').textContent = c.buttonText || 'Mở thiệp';
  }

  W.fillCover = fillCover;
})(window.Wedding = window.Wedding || {});
