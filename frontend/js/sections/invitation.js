/* Khối 2: PHỤ HUYNH & LỜI MỜI */
(function (W) {
  'use strict';
  var cfg = W.cfg, esc = W.esc, FAMILY_LABEL = W.FAMILY_LABEL, PERSON_LABEL = W.PERSON_LABEL, sectionHead = W.sectionHead;

  function renderInvitation(ctx) {
    var inv = cfg.invitation || {};
    var parents = cfg.parents || {};
    var family = function (k, i) {
      var p = parents[k] || {};
      return '<div class="reveal min-w-0" style="--d:' + (i * 120) + 'ms" data-family="' + k + '">' +
        '<p class="inline-block border-b border-gold/40 pb-1 text-[12px] font-semibold uppercase tracking-[0.3em] text-gold">' + FAMILY_LABEL[k] + '</p>' +
        (p.father ? '<p class="text-balance mt-3 font-serif text-[15px] leading-6 text-ink">' + esc(p.father) + '</p>' : '') +
        (p.mother ? '<p class="text-balance mt-1 font-serif text-[15px] leading-6 text-ink">' + esc(p.mother) + '</p>' : '') +
        (p.address ? '<p class="mt-2 text-[12.5px] leading-5 text-muted">' + esc(p.address) + '</p>' : '') +
        '</div>';
    };
    var person = function (k) {
      var p = cfg[k];
      return '<div class="reveal min-w-0" data-person="' + k + '">' +
        '<p class="text-[11px] font-medium uppercase tracking-[0.35em] text-muted">' + PERSON_LABEL[k] + '</p>' +
        '<p' + (ctx.isBoth ? ' data-fit="couple"' : '') + ' class="mt-1 whitespace-nowrap font-script text-[clamp(34px,10vw,44px)] leading-[1.3] text-gold">' + esc(p.shortName) + '</p>' +
        (p.fullName ? '<p class="mt-1 text-[13.5px] text-ink/85">' + esc(p.fullName) + '</p>' : '') +
        (p.role ? '<p class="mt-0.5 text-[12.5px] italic text-muted">' + esc(p.role) + '</p>'
          // Thiệp chung: bên kia có thứ bậc mà bên này để trống → chừa 1 dòng để 2 tên vẫn thẳng hàng
          : (ctx.isBoth && (cfg[k === 'groom' ? 'bride' : 'groom'] || {}).role ? '<p class="mt-0.5 text-[12.5px]" aria-hidden="true">&nbsp;</p>' : '')) +
        '</div>';
    };
    var parentsGrid = '<div class="relative grid grid-cols-1 gap-8 min-[360px]:grid-cols-2 min-[360px]:gap-5">' +
      ctx.type.parentOrder.map(family).join('') +
      '<span class="pointer-events-none absolute inset-y-3 left-1/2 hidden w-px bg-gold/25 min-[360px]:block" aria-hidden="true"></span></div>';
    var couple = ctx.isBoth
      ? '<div class="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">' + person('groom') + '<span class="font-script text-4xl text-gold/70">&amp;</span>' + person('bride') + '</div>'
      : '<div class="space-y-2">' + person(ctx.type.nameOrder[0]) + '<p class="reveal font-script text-4xl text-gold/70">&amp;</p>' + person(ctx.type.nameOrder[1]) + '</div>';
    return '<section id="invitation" class="relative px-6 py-20 text-center">' +
      sectionHead('Wedding Invitation', 'Thư mời cưới') + parentsGrid +
      '<div class="reveal mx-auto my-10 max-w-[320px]"><i data-lucide="flower-2" class="mx-auto h-6 w-6 text-gold/70"></i>' +
      '<p class="text-balance mt-4 text-[12px] font-medium uppercase leading-6 tracking-[0.24em] text-ink/80">' + esc(inv.announcement || '') + '</p></div>' +
      couple +
      (inv.message ? '<p class="reveal text-balance mx-auto mt-10 max-w-[340px] text-[14px] leading-7 text-muted">' + esc(inv.message) + '</p>' : '') +
      '</section>';
  }

  W.renderInvitation = renderInvitation;
})(window.Wedding = window.Wedding || {});
