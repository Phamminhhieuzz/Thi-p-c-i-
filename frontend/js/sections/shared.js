/* Hàm dựng HTML dùng chung cho các khối: tiêu đề, tên cặp đôi, ngày ngắn, tabs */
(function (W) {
  'use strict';
  var esc = W.esc, heartSvg = W.heartSvg, parseYMD = W.parseYMD, pad = W.pad;

  function sectionHead(script, title) {
    return '<header class="reveal mb-10 text-center">' +
      '<p class="font-script text-[40px] leading-tight text-gold">' + esc(script) + '</p>' +
      '<h2 class="mt-1 text-[11px] font-medium uppercase tracking-[0.38em] text-ink/70">' + esc(title) + '</h2>' +
      '<div class="mx-auto mt-4 flex items-center justify-center gap-3 text-gold/80" aria-hidden="true">' +
      '<span class="h-px w-12 bg-gradient-to-r from-transparent to-gold/60"></span>' + heartSvg('h-3 w-3') +
      '<span class="h-px w-12 bg-gradient-to-l from-transparent to-gold/60"></span></div></header>';
  }

  function datesOf(ctx) {
    var seen = {};
    return ctx.events.map(function (ev) { return ev.date; })
      .filter(function (d) { if (seen[d]) return false; seen[d] = 1; return true; })
      .sort();
  }
  function shortDate(ctx) {
    var ds = datesOf(ctx).map(parseYMD);
    if (ds.length === 1) return pad(ds[0].d) + ' · ' + pad(ds[0].m) + ' · ' + ds[0].y;
    var a = ds[0], b = ds[ds.length - 1];
    if (a.y === b.y && a.m === b.m) return pad(a.d) + ' & ' + pad(b.d) + ' · ' + pad(a.m) + ' · ' + a.y;
    return pad(a.d) + '.' + pad(a.m) + '.' + a.y + ' & ' + pad(b.d) + '.' + pad(b.m) + '.' + b.y;
  }

  /* Tên cặp đôi: thiệp 1 bên → xếp dọc, bên chủ tiệc đứng trước; thiệp chung → 2 cột cân bằng
     (data-fit: tự co cỡ chữ để 2 tên luôn cùng cỡ & nằm trên 1 dòng) */
  function namesBlock(ctx, stackSize, sideSize, fitGroup) {
    if (ctx.isBoth) {
      return '<div class="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">' +
        '<span data-fit="' + fitGroup + '" class="block min-w-0 whitespace-nowrap text-right font-script leading-[1.3] ' + sideSize + '">' + esc(ctx.people.groom.shortName) + '</span>' +
        '<span class="font-serif text-2xl italic opacity-80">&amp;</span>' +
        '<span data-fit="' + fitGroup + '" class="block min-w-0 whitespace-nowrap text-left font-script leading-[1.3] ' + sideSize + '">' + esc(ctx.people.bride.shortName) + '</span></div>';
    }
    return '<div>' +
      '<p class="font-script leading-[1.25] ' + stackSize + '">' + esc(ctx.first.shortName) + '</p>' +
      '<p class="my-1 font-serif text-2xl italic opacity-80">&amp;</p>' +
      '<p class="font-script leading-[1.25] ' + stackSize + '">' + esc(ctx.second.shortName) + '</p></div>';
  }
  function namesInline(ctx) {
    var a = ctx.isBoth ? ctx.people.groom : ctx.first;
    var b = ctx.isBoth ? ctx.people.bride : ctx.second;
    return esc(a.shortName) + ' <span class="font-serif text-[0.7em] italic opacity-80">&amp;</span> ' + esc(b.shortName);
  }

  /* --- Tabs dùng chung (Địa điểm & Mừng cưới của thiệp chung) --- */
  function tabsBar(id, labels) {
    return '<div class="relative mx-auto grid max-w-[320px] grid-cols-2 rounded-full bg-soft p-1" role="tablist" data-tabs="' + id + '">' +
      '<span class="tab-pill absolute bottom-1 left-1 top-1 rounded-full bg-gold shadow-[0_8px_18px_-8px_rgba(0,0,0,0.45)]" style="width:calc((100% - 8px) / ' + labels.length + ')"></span>' +
      labels.map(function (l, i) {
        return '<button type="button" role="tab" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '" data-tab-index="' + i + '" class="tab-btn relative z-10 rounded-full px-3 py-2.5 text-[13px] font-medium">' + esc(l) + '</button>';
      }).join('') + '</div>';
  }
  function tabPanels(id, contents) {
    return '<div data-tab-panels="' + id + '">' + contents.map(function (c, i) {
      return '<div role="tabpanel" data-tab-panel="' + i + '"' + (i ? ' hidden' : '') + '>' + c + '</div>';
    }).join('') + '</div>';
  }

  W.sectionHead = sectionHead;
  W.datesOf = datesOf;
  W.shortDate = shortDate;
  W.namesBlock = namesBlock;
  W.namesInline = namesInline;
  W.tabsBar = tabsBar;
  W.tabPanels = tabPanels;
})(window.Wedding = window.Wedding || {});
