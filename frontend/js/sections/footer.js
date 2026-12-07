/* Khối 9: LỜI CẢM ƠN — ảnh cuối thiệp (không phủ chữ lên ảnh) + lời cảm ơn + chữ ký đóng dấu */
(function (W) {
  'use strict';
  var cfg = W.cfg, esc = W.esc, dotDate = W.dotDate, imgTag = W.imgTag, SIZES = W.SIZES, namesHtml = W.namesHtml, sealSvg = W.sealSvg;

  function renderFooter(ctx) {
    var f = cfg.footer || {};
    return '<footer id="thanks" class="thanks">' +
      (f.image ? '<div class="ph thanks-ph">' + imgTag({ src: f.image, srcset: f.srcset, sizes: SIZES.full, alt: 'Cô dâu chú rể trong áo tấc vẫy tay chào', w: f.width, h: f.height }) + '</div>' : '') +
      '<div class="thanks-body">' +
      '<h2 class="thanks-title">' + esc(f.title || 'Cảm ơn bạn') + '</h2>' +
      (f.message ? '<p class="thanks-msg">' + esc(f.message) + '</p>' : '') +
      '<div class="thanks-sign">' + sealSvg('thanks-seal') +
      '<div><p class="thanks-names">' + namesHtml(ctx) + '</p><p class="thanks-date">' + esc(dotDate(ctx.event.date)) + '</p></div></div>' +
      '</div></footer>';
  }

  W.renderFooter = renderFooter;
})(window.Wedding = window.Wedding || {});
