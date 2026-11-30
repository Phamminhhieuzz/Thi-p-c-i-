/* Khối 4: ĐỊA ĐIỂM & GIỜ */
(function (W) {
  'use strict';
  var esc = W.esc, pad = W.pad, safeUrl = W.safeUrl, heartSvg = W.heartSvg, parseYMD = W.parseYMD, WEEKDAYS = W.WEEKDAYS, EVENT_TAB = W.EVENT_TAB, tabsBar = W.tabsBar, tabPanels = W.tabPanels, sectionHead = W.sectionHead;

  function eventCard(ev) {
    var p = parseYMD(ev.date);
    var map = safeUrl(ev.mapUrl);
    var timeCol = function (label, val, side) {
      return '<div class="' + (side === 'left' ? 'border-r pr-4 text-right' : 'border-l pl-4 text-left') + ' border-gold/30">' +
        '<p class="text-[10px] font-medium uppercase tracking-[0.22em] text-muted">' + label + '</p>' +
        '<p class="mt-1 font-serif text-[22px] text-ink">' + esc(val || '—') + '</p></div>';
    };
    return '<article class="rounded-[28px] border border-gold/15 bg-card px-5 py-8 text-center shadow-soft" data-event="' + ev.key + '">' +
      '<span class="inline-flex items-center gap-2 rounded-full bg-gold px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-white">' + heartSvg('h-3 w-3') + esc(ev.title || EVENT_TAB[ev.key]) + '</span>' +
      (ev.ceremony ? '<p class="mt-3 font-script text-[26px] text-gold">' + esc(ev.ceremony) + '</p>' : '') +
      '<p class="mt-4 text-[12px] font-semibold uppercase tracking-[0.35em] text-ink/80">' + WEEKDAYS[p.wd] + '</p>' +
      '<div class="mt-3 grid grid-cols-[1fr_auto_1fr] items-center">' + timeCol('Đón khách', ev.guestTime, 'left') +
      '<p class="px-4 font-serif text-[64px] leading-none text-gold">' + pad(p.d) + '</p>' + timeCol('Khai tiệc', ev.partyTime, 'right') + '</div>' +
      '<p class="mt-3 text-[12px] font-semibold uppercase tracking-[0.35em] text-ink/80">Tháng ' + p.m + ' · ' + p.y + '</p>' +
      (ev.lunarDate ? '<p class="mt-2 text-[13px] italic text-muted">(' + esc(ev.lunarDate) + ')</p>' : '') +
      '<div class="mx-auto my-6 h-px w-24 bg-gold/30"></div>' +
      '<div class="flex flex-col items-center"><i data-lucide="map-pin" class="h-5 w-5 text-gold"></i>' +
      '<p class="mt-2 font-serif text-[19px] leading-snug text-ink">' + esc(ev.venue || '') + '</p>' +
      (ev.hall ? '<p class="mt-1 text-[13px] font-medium text-ink/75">' + esc(ev.hall) + '</p>' : '') +
      (ev.address ? '<p class="mt-1 max-w-[300px] text-[13px] leading-6 text-muted">' + esc(ev.address) + '</p>' : '') + '</div>' +
      (map ? '<a href="' + esc(map) + '" target="_blank" rel="noopener noreferrer" class="mt-6 inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-[13px] font-medium text-white shadow-[0_12px_24px_-12px_rgba(0,0,0,0.5)] transition hover:brightness-110"><i data-lucide="navigation" class="h-4 w-4"></i>Chỉ đường Google Maps</a>' : '') +
      '</article>';
  }
  function renderVenue(ctx) {
    var cards = ctx.events.map(eventCard);
    var body = ctx.isBoth
      ? tabsBar('venue', ctx.events.map(function (ev) { return EVENT_TAB[ev.key]; })) + '<div class="mt-6">' + tabPanels('venue', cards) + '</div>'
      : cards[0];
    return '<section id="venue" class="px-5 py-20">' + sectionHead('When & Where', 'Thời gian & địa điểm') + '<div class="reveal">' + body + '</div></section>';
  }

  W.renderVenue = renderVenue;
})(window.Wedding = window.Wedding || {});
