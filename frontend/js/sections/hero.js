/* Khối 1: BÌA TRONG — ảnh tràn màn hình, tên cặp đôi đặt như tên tạp chí trên nền tường trắng của ảnh */
(function (W) {
  'use strict';
  var cfg = W.cfg, esc = W.esc, dotDate = W.dotDate, imgTag = W.imgTag, SIZES = W.SIZES, namesHtml = W.namesHtml, namesText = W.namesText;

  function renderHero(ctx) {
    var h = cfg.hero || {};
    return '<section id="hero" class="hero">' +
      imgTag({ src: h.image, srcset: h.srcset, sizes: SIZES.screen, alt: 'Ảnh cưới ' + namesText(ctx), w: h.width, h: h.height, cls: 'hero-img', eager: true }) +
      '<div class="hero-fade" aria-hidden="true"></div>' +
      '<header class="masthead">' +
      '<p class="masthead-kicker hero-item" style="--d:200ms">' + esc(ctx.ceremony) + '</p>' +
      '<h1 class="masthead-names hero-item" style="--d:420ms"><span data-fit="masthead" class="masthead-line">' + namesHtml(ctx) + '</span></h1>' +
      '</header>' +
      '<p class="hero-date hero-item" style="--d:700ms">' + esc(dotDate(ctx.event.date)) + '</p>' +
      '</section>';
  }

  W.renderHero = renderHero;
})(window.Wedding = window.Wedding || {});
