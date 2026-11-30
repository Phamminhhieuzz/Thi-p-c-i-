/* Khối 5: TIMELINE + DRESSCODE */
(function (W) {
  'use strict';
  var cfg = W.cfg, esc = W.esc, safeHex = W.safeHex, iconName = W.iconName, sectionHead = W.sectionHead;

  function renderSchedule() {
    var items = Array.isArray(cfg.timeline) ? cfg.timeline : [];
    var dc = cfg.dresscode || {};
    var colors = (Array.isArray(dc.colors) ? dc.colors : []).filter(function (c) { return safeHex(c && c.hex); });
    var timeline = items.length
      ? '<ol class="relative mx-auto max-w-[360px] text-left">' +
        '<span class="absolute bottom-4 top-4 w-px bg-gold/30" style="left:calc(76px + 22px - 0.5px)" aria-hidden="true"></span>' +
        items.map(function (it, i) {
          return '<li class="reveal relative grid grid-cols-[76px_44px_1fr] items-start pb-8 last:pb-0" style="--d:' + (i * 90) + 'ms">' +
            '<div class="pt-2.5 text-right"><p class="font-serif text-[19px] leading-none text-ink">' + esc(it.time) + '</p>' +
            (it.day ? '<p class="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">' + esc(it.day) + '</p>' : '') + '</div>' +
            '<div class="flex justify-center"><span class="relative z-10 grid h-10 w-10 place-items-center rounded-full border border-gold/40 bg-cream text-gold shadow-soft"><i data-lucide="' + esc(iconName(it.icon, 'heart')) + '" class="h-[18px] w-[18px]"></i></span></div>' +
            '<div class="pl-1 pt-1.5"><p class="font-medium text-ink">' + esc(it.title) + '</p>' +
            (it.description ? '<p class="mt-1 text-[13px] leading-6 text-muted">' + esc(it.description) + '</p>' : '') + '</div></li>';
        }).join('') + '</ol>'
      : '';
    var dress = colors.length
      ? '<div class="reveal mt-16 rounded-[28px] border border-gold/15 bg-card px-6 py-8 text-center shadow-soft">' +
        '<p class="font-script text-[34px] leading-tight text-gold">Dress Code</p>' +
        '<h3 class="mt-1 text-[11px] font-medium uppercase tracking-[0.38em] text-ink/70">Trang phục gợi ý</h3>' +
        (dc.note ? '<p class="text-balance mx-auto mt-3 max-w-[320px] text-[13.5px] leading-6 text-muted">' + esc(dc.note) + '</p>' : '') +
        '<div class="mt-6 flex flex-wrap justify-center gap-5">' + colors.map(function (c) {
          return '<div class="flex w-14 flex-col items-center gap-2"><span class="h-12 w-12 rounded-full shadow-[inset_0_-6px_12px_rgba(0,0,0,0.12),0_6px_14px_-6px_rgba(0,0,0,0.35)] ring-1 ring-ink/10" style="background:' + safeHex(c.hex) + '" title="' + esc(c.hex) + '"></span>' +
            '<span class="text-[11px] leading-4 text-muted">' + esc(c.name || '') + '</span></div>';
        }).join('') + '</div></div>'
      : '';
    if (!timeline && !dress) return '';
    return '<section id="schedule" class="px-6 py-20">' + sectionHead('Timeline', 'Lịch trình hôn lễ') + timeline + dress + '</section>';
  }

  W.renderSchedule = renderSchedule;
})(window.Wedding = window.Wedding || {});
