/* Khối 7: SỔ LƯU BÚT — câu đối & câu chúc truyền thống (hoạ tiết, không phải khách gửi) + ô gửi lời chúc + danh sách lời chúc */
(function (W) {
  'use strict';
  var cfg = W.cfg, esc = W.esc, sealSvg = W.sealSvg, sectionTitle = W.sectionTitle;

  function renderGuestbook() {
    var gb = cfg.guestbook || {};
    var couplet = Array.isArray(gb.couplet) ? gb.couplet.filter(Boolean).slice(0, 2) : [];
    var blessings = Array.isArray(gb.blessings) ? gb.blessings.filter(Boolean) : [];
    var deco = (couplet.length === 2
      ? '<div class="couplet" aria-label="Câu đối mừng cưới">' +
        '<p class="couplet-line">' + esc(couplet[0]) + '</p>' + sealSvg('couplet-seal') +
        '<p class="couplet-line">' + esc(couplet[1]) + '</p></div>'
      : '') +
      (blessings.length ? '<ul class="blessings" aria-label="Câu chúc truyền thống">' + blessings.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>' : '');
    return '<section id="guestbook" class="sec">' + sectionTitle('Sổ lưu bút') + deco +
      '<form id="wish-form" novalidate class="wish-form">' +
      '<div><label for="f-name" class="field-label">Họ và tên</label>' +
      '<input id="f-name" name="name" type="text" maxlength="60" autocomplete="name" placeholder="Tên của bạn" class="field-input" />' +
      '<p class="field-error" data-error="name" hidden>Bạn nhập tên để cô dâu chú rể biết lời chúc của ai nhé.</p></div>' +
      '<div><label for="f-message" class="field-label">Lời chúc</label>' +
      '<textarea id="f-message" name="message" rows="4" maxlength="500" placeholder="Viết đôi lời gửi cô dâu chú rể…" class="field-input resize-none"></textarea>' +
      '<p class="field-error" data-error="message" hidden>Bạn viết vài lời chúc trước khi gửi nhé.</p></div>' +
      '<button type="submit" id="wish-submit" class="btn btn-solid w-full">' +
      '<span data-state="idle" class="inline-flex items-center gap-2"><i data-lucide="send" class="h-4 w-4"></i>Gửi lời chúc</span>' +
      '<span data-state="loading" class="hidden items-center gap-2"><i data-lucide="loader-circle" class="h-4 w-4 animate-spin"></i>Đang gửi…</span></button>' +
      '<p class="field-note">Lời chúc hiện ngay trong sổ cho mọi người cùng đọc.</p>' +
      '</form>' +
      '<div class="wish-head"><h3 class="sub-title">Lời chúc</h3><p class="wish-count"><span id="wish-count">0</span> lời chúc</p></div>' +
      '<ul id="wish-list" class="wish-list" hidden></ul>' +
      '<button type="button" id="wish-more" class="btn btn-line w-full" hidden></button>' +
      '<p id="wish-empty" class="wish-empty">Chưa có lời chúc nào. Bạn hãy là người đầu tiên gửi lời chúc tới cô dâu chú rể nhé.</p>' +
      '</section>';
  }

  W.renderGuestbook = renderGuestbook;
})(window.Wedding = window.Wedding || {});
