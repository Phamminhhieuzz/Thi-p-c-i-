/* Khối 7: RSVP + SỔ LƯU BÚT (phần khung HTML) */
(function (W) {
  'use strict';
  var cfg = W.cfg, esc = W.esc, RSVP_SIDES = W.RSVP_SIDES, sectionHead = W.sectionHead;

  function pill(name, value, label, checked) {
    return '<label class="cursor-pointer"><input type="radio" name="' + name + '" value="' + esc(value) + '" class="peer sr-only"' + (checked ? ' checked' : '') + ' />' +
      '<span class="flex h-full items-center justify-center rounded-2xl border border-gold/25 bg-cream px-2 py-2.5 text-center text-[12.5px] leading-snug text-ink/80 transition peer-checked:border-gold peer-checked:bg-gold peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-gold/40">' + esc(label) + '</span></label>';
  }
  function renderRsvp(ctx) {
    var r = cfg.rsvp || {};
    var max = Math.max(1, Math.min(20, parseInt(r.maxGuests, 10) || 5));
    var options = '';
    for (var i = 1; i <= max; i++) options += '<option value="' + i + '">' + i + ' người</option>';
    var sideField = ctx.isBoth
      ? '<fieldset><legend class="field-label">Bạn là khách của <span class="text-gold">*</span></legend>' +
        '<div class="grid grid-cols-3 gap-2">' + RSVP_SIDES.map(function (s) { return pill('guestSide', s, s, false); }).join('') + '</div>' +
        '<p class="field-error" data-error="side" hidden>Vui lòng chọn bạn là khách của bên nào.</p></fieldset>'
      : '';
    return '<section id="rsvp" class="px-5 py-20">' + sectionHead('RSVP', 'Xác nhận tham dự') +
      '<form id="rsvp-form" novalidate class="reveal space-y-5 rounded-[28px] border border-gold/15 bg-card p-6 shadow-soft">' +
      (r.deadline ? '<p class="text-center text-[13px] italic text-muted">' + esc(r.deadline) + '</p>' : '') +
      '<div><label for="f-name" class="field-label">Họ và tên <span class="text-gold">*</span></label>' +
      '<input id="f-name" type="text" maxlength="60" autocomplete="name" placeholder="Nhập tên của bạn" class="field-input" />' +
      '<p class="field-error" data-error="name" hidden>Vui lòng nhập tên của bạn.</p></div>' +
      sideField +
      '<fieldset><legend class="field-label">Bạn sẽ đến chung vui chứ?</legend><div class="grid grid-cols-2 gap-2">' +
      pill('attending', 'yes', 'Chắc chắn rồi!', true) + pill('attending', 'no', 'Rất tiếc, mình bận', false) + '</div></fieldset>' +
      '<div data-guests-wrap><label for="f-guests" class="field-label">Số người tham dự</label><select id="f-guests" class="field-input">' + options + '</select></div>' +
      '<div><label for="f-message" class="field-label">Lời chúc gửi cô dâu chú rể</label>' +
      '<textarea id="f-message" rows="4" maxlength="500" placeholder="Viết đôi lời chúc phúc…" class="field-input resize-none"></textarea>' +
      (W.api.resolveEndpoint(cfg.apiEndpoint) ? '<p class="mt-1.5 text-[12px] leading-5 text-muted" data-wish-note>Lời chúc sẽ hiện trong Sổ lưu bút sau khi cô dâu chú rể duyệt.</p>' : '') + '</div>' +
      '<button type="submit" id="rsvp-submit" class="flex w-full items-center justify-center gap-2 rounded-full bg-gold px-6 py-3.5 text-[14px] font-medium text-white shadow-[0_14px_28px_-14px_rgba(0,0,0,0.55)] transition hover:brightness-110 disabled:cursor-wait disabled:opacity-70">' +
      '<span data-state="idle" class="inline-flex items-center gap-2"><i data-lucide="send" class="h-4 w-4"></i>Gửi xác nhận</span>' +
      '<span data-state="loading" class="hidden items-center gap-2"><i data-lucide="loader-circle" class="h-4 w-4 animate-spin"></i>Đang gửi…</span></button>' +
      '</form>' +
      '<div class="mt-14">' +
      '<div class="reveal mb-5 flex items-end justify-between gap-4"><div><p class="font-script text-[34px] leading-tight text-gold">Guestbook</p>' +
      '<h3 class="mt-1 text-[11px] font-medium uppercase tracking-[0.38em] text-ink/70">Sổ lưu bút</h3></div>' +
      '<p class="pb-1 text-[12px] text-muted"><span id="wish-count">0</span> lời chúc</p></div>' +
      '<ul id="wish-list" class="thin-scroll max-h-[480px] space-y-3 overflow-y-auto pr-1"></ul>' +
      '<p id="wish-empty" class="reveal rounded-2xl border border-dashed border-gold/30 px-5 py-8 text-center text-[13.5px] leading-6 text-muted">Chưa có lời chúc nào. Hãy là người đầu tiên gửi lời chúc tới cô dâu chú rể nhé!</p>' +
      '</div></section>';
  }

  W.renderRsvp = renderRsvp;
})(window.Wedding = window.Wedding || {});
