/* Khởi chạy: kiểm tra config → dựng giao diện → gắn hành vi */
(function (W) {
  'use strict';
  var cfg = W.cfg, safeSrc = W.safeSrc, safeSrcset = W.safeSrcset, TYPES = W.TYPES, validateConfig = W.validateConfig, showFatal = W.showFatal, renderAll = W.renderAll, refreshIcons = W.refreshIcons, initFitText = W.initFitText, initMusic = W.initMusic, initCover = W.initCover, initAutoScroll = W.initAutoScroll, initCountdown = W.initCountdown, initLightbox = W.initLightbox, initGift = W.initGift, initGuestbook = W.initGuestbook;

  function buildContext() {
    var type = TYPES[cfg.invitationType];
    var people = { groom: cfg.groom, bride: cfg.bride };
    var ek = type.events[0], gk = type.gifts[0];
    return {
      type: type,
      people: people,
      first: people[type.nameOrder[0]],
      second: people[type.nameOrder[1]],
      ceremony: cfg.ceremonyTitle || type.ceremony,
      event: Object.assign({ key: ek }, cfg.events[ek]),
      gift: Object.assign({ key: gk }, cfg.gifts[gk]),
      gallery: (Array.isArray(cfg.gallery) ? cfg.gallery : []).filter(function (g) { return g && safeSrc(g.src); })
    };
  }

  /* Máy tính: nền ngoài khung thiệp là ảnh bìa trong làm mờ (bản nhỏ nhất). Điện thoại không tải ảnh này. */
  function setBackdrop() {
    if (!window.matchMedia || !window.matchMedia('(min-width: 560px)').matches) return;
    var h = cfg.hero || {};
    var first = (safeSrcset(h.srcset).split(',')[0] || '').trim().split(/\s+/)[0];
    var src = safeSrc(first) || safeSrc(h.image);
    // Đổi sang link tuyệt đối: url() tương đối trong biến CSS bị trình duyệt tính theo thư mục css/ → 404
    if (src) document.body.style.setProperty('--backdrop', 'url("' + new URL(src, document.baseURI).href.replace(/"/g, '%22') + '")');
  }

  var errors = validateConfig(cfg);
  if (errors.length) { showFatal('Cấu hình thiệp chưa đúng', errors); return; }
  try {
    var ctx = buildContext();
    renderAll(ctx);
    refreshIcons();
    initFitText();
    var music = initMusic();
    var auto = initAutoScroll();
    initCover(music, auto.start);
    initCountdown(ctx);
    initLightbox(ctx);
    initGift();
    initGuestbook(ctx);
    setBackdrop();
    window.__WEDDING__ = { ctx: ctx, version: '2.0.0' }; // tiện debug trong DevTools
  } catch (err) {
    showFatal('Có lỗi khi dựng thiệp', [String((err && err.message) || err)]);
  }
})(window.Wedding = window.Wedding || {});
