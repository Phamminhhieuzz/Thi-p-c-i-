/* Khối 3: LỊCH THÁNG + ĐẾM NGƯỢC (phần khung HTML) */
(function (W) {
  'use strict';
  var esc = W.esc, pad = W.pad, heartSvg = W.heartSvg, parseYMD = W.parseYMD, eventStart = W.eventStart, EVENT_TAB = W.EVENT_TAB, sectionHead = W.sectionHead;

  function renderMonth(g) {
    var offset = (new Date(g.y, g.m - 1, 1).getDay() + 6) % 7; // tuần bắt đầu từ Thứ Hai
    var total = new Date(g.y, g.m, 0).getDate();
    var heads = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(function (d, i) {
      return '<span class="pb-2 text-[11px] font-semibold uppercase tracking-wider ' + (i === 6 ? 'text-gold' : 'text-muted') + '">' + d + '</span>';
    }).join('');
    var cells = '';
    for (var i = 0; i < offset; i++) cells += '<span></span>';
    for (var d = 1; d <= total; d++) {
      var col = (offset + d - 1) % 7;
      if (g.days[d]) {
        cells += '<span class="relative mx-auto grid h-10 w-10 place-items-center text-[15px] font-semibold text-white" data-wedding-day="' + d + '" title="' + esc(g.days[d].map(function (e) { return EVENT_TAB[e.key]; }).join(' · ')) + '">' +
          heartSvg('heart-beat absolute inset-0 h-full w-full text-gold drop-shadow') + '<span class="relative -mt-0.5">' + d + '</span></span>';
      } else {
        cells += '<span class="mx-auto grid h-10 w-10 place-items-center text-[14px] ' + (col === 6 ? 'text-gold/90' : 'text-ink/80') + '">' + d + '</span>';
      }
    }
    return '<div class="reveal rounded-[28px] border border-gold/15 bg-card px-4 pb-5 pt-6 shadow-soft" data-month="' + g.y + '-' + pad(g.m) + '">' +
      '<div class="mb-4 flex items-end justify-between px-2"><p class="font-serif text-[22px] text-ink">Tháng ' + g.m + '</p><p class="font-serif text-[22px] text-gold">' + g.y + '</p></div>' +
      '<div class="grid grid-cols-7 gap-y-1.5 text-center">' + heads + cells + '</div></div>';
  }
  function renderCalendar(ctx) {
    var months = [];
    var marks = ctx.events.map(function (ev) { return { ev: ev, p: parseYMD(ev.date) }; })
      .sort(function (a, b) { return eventStart(a.ev) - eventStart(b.ev); });
    marks.forEach(function (mk) {
      var key = mk.p.y * 100 + mk.p.m;
      var g = months.filter(function (x) { return x.key === key; })[0];
      if (!g) { g = { key: key, y: mk.p.y, m: mk.p.m, days: {} }; months.push(g); }
      (g.days[mk.p.d] = g.days[mk.p.d] || []).push(mk.ev);
    });
    months.sort(function (a, b) { return a.key - b.key; });
    var legend = ctx.isBoth
      ? '<div class="reveal mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[12.5px] text-ink/80">' + marks.map(function (mk) {
          return '<span class="inline-flex items-center gap-1.5">' + heartSvg('h-3.5 w-3.5 text-gold') + pad(mk.p.d) + '.' + pad(mk.p.m) + ' · ' + EVENT_TAB[mk.ev.key] + '</span>';
        }).join('') + '</div>'
      : '';
    var unit = function (key, label) {
      return '<div class="rounded-2xl border border-gold/15 bg-card py-4 text-center shadow-soft">' +
        '<p data-cd="' + key + '" class="font-serif text-[30px] leading-none text-gold">00</p>' +
        '<p class="mt-2 text-[10px] font-medium uppercase tracking-[0.25em] text-muted">' + label + '</p></div>';
    };
    return '<section id="calendar" class="px-5 py-20">' + sectionHead('Save the Date', 'Ngày chung đôi') +
      '<div class="space-y-4">' + months.map(renderMonth).join('') + '</div>' + legend +
      '<div class="reveal mt-10">' +
      '<p id="cd-label" class="text-center text-[11px] font-medium uppercase tracking-[0.3em] text-ink/70">Đếm ngược tới ngày vui</p>' +
      '<div id="countdown" class="mt-4 grid grid-cols-4 gap-2.5">' + unit('d', 'Ngày') + unit('h', 'Giờ') + unit('m', 'Phút') + unit('s', 'Giây') + '</div>' +
      '<p id="cd-done" class="mt-4 text-center font-script text-2xl text-gold" hidden></p></div>' +
      '</section>';
  }

  W.renderCalendar = renderCalendar;
})(window.Wedding = window.Wedding || {});
