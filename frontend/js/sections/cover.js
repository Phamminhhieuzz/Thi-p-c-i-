/* Màn hình mở thiệp: đổ dữ liệu vào khung tĩnh có sẵn trong HTML */
(function (W) {
  'use strict';
  var cfg = W.cfg, $ = W.$, $$ = W.$$, safeUrl = W.safeUrl, namesBlock = W.namesBlock, shortDate = W.shortDate;

  function fillCover(ctx) {
    var c = cfg.cover || {};
    var img = safeUrl(c.image) || safeUrl((cfg.hero || {}).image);
    $$('[data-cover-img]').forEach(function (el) { if (img) el.src = img; });
    $('#cover-greeting').textContent = c.greeting || 'Trân trọng kính mời';
    $('#cover-ceremony').textContent = ctx.ceremony;
    $('#cover-names').innerHTML = namesBlock(ctx, 'text-[clamp(42px,12.5vw,56px)]', 'text-[clamp(30px,9vw,42px)]', 'cover');
    $('#cover-date').textContent = shortDate(ctx);
    $('#open-btn-text').textContent = c.buttonText || 'Mở thiệp';
  }

  W.fillCover = fillCover;
})(window.Wedding = window.Wedding || {});
