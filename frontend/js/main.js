/* Khởi chạy: kiểm tra config → dựng giao diện → gắn hành vi */
(function (W) {
  'use strict';
  var cfg = W.cfg, safeUrl = W.safeUrl, TYPES = W.TYPES, validateConfig = W.validateConfig, showFatal = W.showFatal, renderAll = W.renderAll, refreshIcons = W.refreshIcons, initFitText = W.initFitText, initMusic = W.initMusic, initCover = W.initCover, initAutoScroll = W.initAutoScroll, initReveal = W.initReveal, initCountdown = W.initCountdown, initTabs = W.initTabs, initLightbox = W.initLightbox, initGift = W.initGift, initRsvp = W.initRsvp;

  function buildContext() {
    var type = TYPES[cfg.invitationType];
    var people = { groom: cfg.groom, bride: cfg.bride };
    return {
      type: type,
      isBoth: cfg.invitationType === 'both',
      people: people,
      first: people[type.nameOrder[0]],
      second: people[type.nameOrder[1]],
      ceremony: cfg.ceremonyTitle || type.ceremony,
      events: type.events.map(function (k) { return Object.assign({ key: k }, cfg.events[k]); }),
      gifts: type.gifts.map(function (k) { return Object.assign({ key: k }, cfg.gifts[k]); }),
      gallery: (Array.isArray(cfg.gallery) ? cfg.gallery : []).filter(function (g) { return g && safeUrl(g.src); })
    };
  }

  var errors = validateConfig(cfg);
  if (errors.length) { showFatal('Cấu hình thiệp chưa đúng (config.js)', errors); return; }
  try {
    var ctx = buildContext();
    renderAll(ctx);
    refreshIcons();
    initFitText();
    var music = initMusic();
    var auto = initAutoScroll();
    initCover(music, auto.start);
    initReveal();
    initCountdown(ctx);
    initTabs();
    initLightbox(ctx);
    initGift();
    initRsvp(ctx);
    window.__WEDDING__ = { ctx: ctx, version: '1.0.0' }; // tiện debug trong DevTools
  } catch (err) {
    showFatal('Có lỗi khi dựng thiệp', [String((err && err.message) || err)]);
  }
})(window.Wedding = window.Wedding || {});
