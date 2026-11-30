/* Khối 9: FOOTER */
(function (W) {
  'use strict';
  var cfg = W.cfg, safeUrl = W.safeUrl, esc = W.esc, namesInline = W.namesInline, shortDate = W.shortDate;

  function renderFooter(ctx) {
    var f = cfg.footer || {};
    var img = safeUrl(f.image);
    return '<footer id="thanks" class="relative h-[82vh] min-h-[560px] overflow-hidden bg-ink text-white">' +
      (img ? '<img src="' + esc(img) + '" alt="" loading="lazy" decoding="async" class="absolute inset-0 h-full w-full object-cover" />' : '') +
      '<div class="absolute inset-0 bg-gradient-to-b from-black/10 via-black/35 to-black/85"></div>' +
      '<div class="absolute inset-x-0 bottom-0 px-8 pb-28 text-center">' +
      '<p class="reveal font-script text-[clamp(46px,13vw,62px)] leading-tight">' + esc(f.title || 'Thank you') + '</p>' +
      (f.message ? '<p class="reveal text-balance mx-auto mt-4 max-w-[340px] text-[14px] leading-7 text-white/85" style="--d:120ms">' + esc(f.message) + '</p>' : '') +
      '<div class="reveal mt-8" style="--d:240ms"><p class="font-script text-[30px]">' + namesInline(ctx) + '</p>' +
      '<p class="mt-2 text-[11px] tracking-[0.4em] text-white/75">' + esc(shortDate(ctx)) + '</p></div></div>' +
      '</footer>';
  }

  W.renderFooter = renderFooter;
})(window.Wedding = window.Wedding || {});
