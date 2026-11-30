/* Khối 1: HERO */
(function (W) {
  'use strict';
  var cfg = W.cfg, safeUrl = W.safeUrl, esc = W.esc, namesBlock = W.namesBlock, shortDate = W.shortDate;

  function renderHero(ctx) {
    var h = cfg.hero || {};
    var img = safeUrl(h.image);
    return '<section id="hero" class="hero relative w-full overflow-hidden bg-ink text-white">' +
      (img ? '<img src="' + esc(img) + '" alt="Ảnh cưới ' + esc(ctx.people.groom.shortName) + ' và ' + esc(ctx.people.bride.shortName) + '" fetchpriority="high" class="hero-img absolute inset-0 h-full w-full object-cover" />' : '') +
      '<div class="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/60"></div>' +
      '<div class="absolute inset-x-0 top-0 px-6 pt-12 text-center">' +
      '<p class="hero-item text-[11px] uppercase tracking-[0.5em] text-white/85" style="--d:150ms">' + esc(h.subtitle || 'Save the date') + '</p></div>' +
      '<div class="absolute inset-x-0 bottom-0 px-7 pb-36 text-center">' +
      '<p class="hero-item font-serif text-[13px] uppercase tracking-[0.4em] text-white/90" style="--d:300ms">' + esc(ctx.ceremony) + '</p>' +
      '<div class="hero-item mt-3 drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]" style="--d:450ms">' +
      namesBlock(ctx, 'text-[clamp(44px,13vw,58px)]', 'text-[clamp(30px,9vw,42px)]', 'hero') + '</div>' +
      '<div class="hero-item mt-5 flex items-center justify-center gap-3" style="--d:650ms">' +
      '<span class="h-px w-10 bg-white/60"></span><p class="font-serif text-[15px] tracking-[0.3em]">' + esc(shortDate(ctx)) + '</p><span class="h-px w-10 bg-white/60"></span></div></div>' +
      '<div class="absolute inset-x-0 bottom-8 flex justify-center">' +
      '<a href="#invitation" class="hero-item text-white/80" style="--d:900ms" aria-label="Cuộn xuống xem thiệp"><i data-lucide="chevron-down" class="h-6 w-6 animate-bounce"></i></a></div>' +
      '</section>';
  }

  W.renderHero = renderHero;
})(window.Wedding = window.Wedding || {});
