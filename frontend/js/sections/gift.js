/* Khối 8: MỪNG CƯỚI — khối trên trang + nội dung modal VietQR */
(function (W) {
  'use strict';
  var cfg = W.cfg, $ = W.$, esc = W.esc, GIFT_TAB = W.GIFT_TAB, tabsBar = W.tabsBar, tabPanels = W.tabPanels, heartSvg = W.heartSvg;

  var DEFAULT_THANKS = 'Cảm ơn tình cảm của mọi người đã dành cho chúng mình!';

  // Tiêu đề riêng của khối quà: chữ viết tay lớn + một câu cảm ơn (câu thường, không viết hoa/giãn chữ như các khối khác).
  // Có thể đổi câu cảm ơn bằng config tuỳ chọn `gifts.thanks`.
  function giftHead() {
    var thanks = cfg.gifts && typeof cfg.gifts.thanks === 'string' && cfg.gifts.thanks.trim() ? cfg.gifts.thanks.trim() : DEFAULT_THANKS;
    return '<header class="reveal mb-10 text-center">' +
      '<h2 class="font-script text-[40px] leading-tight text-gold">Hộp mừng cưới</h2>' +
      '<p class="text-balance mx-auto mt-2 max-w-[300px] text-[14px] leading-6 text-muted">' + esc(thanks) + '</p>' +
      '<div class="mx-auto mt-4 flex items-center justify-center gap-3 text-gold/80" aria-hidden="true">' +
      '<span class="h-px w-12 bg-gradient-to-r from-transparent to-gold/60"></span>' + heartSvg('h-3 w-3') +
      '<span class="h-px w-12 bg-gradient-to-l from-transparent to-gold/60"></span></div></header>';
  }

  function renderGiftSection() {
    return '<section id="gift" class="px-6 py-20 text-center">' + giftHead() +
      '<div class="reveal mx-auto max-w-[360px] rounded-[28px] border border-gold/15 bg-card px-6 py-8 shadow-soft">' +
      '<div class="mx-auto grid h-20 w-20 place-items-center rounded-full bg-soft text-gold ring-8 ring-soft/50"><i data-lucide="gift" class="h-9 w-9"></i></div>' +
      '<p class="text-balance mt-5 text-[14px] leading-7 text-muted">Sự hiện diện của bạn là món quà ý nghĩa nhất. Nếu không tiện đến chung vui, bạn có thể gửi lời chúc phúc qua mã QR.</p>' +
      '<button type="button" data-open-gift class="mt-6 inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-[13px] font-medium text-white shadow-[0_12px_24px_-12px_rgba(0,0,0,0.5)] transition hover:brightness-110"><i data-lucide="qr-code" class="h-4 w-4"></i>Mở hộp mừng cưới</button>' +
      '</div></section>';
  }


  function vietQrUrl(g) {
    var url = 'https://img.vietqr.io/image/' + encodeURIComponent(String(g.bankId).trim()) + '-' + encodeURIComponent(String(g.accountNo).replace(/\s+/g, '')) + '-compact2.png';
    var qs = [];
    if (g.accountName) qs.push('accountName=' + encodeURIComponent(g.accountName));
    if (g.addInfo) qs.push('addInfo=' + encodeURIComponent(g.addInfo));
    return qs.length ? url + '?' + qs.join('&') : url;
  }
  /* Khung "Tôi đã chuyển khoản": khách tự báo để cô dâu chú rể ghi sổ. Chỉ hiện khi có backend (apiEndpoint); chế độ demo không có nơi nhận nên ẩn. */
  function giftConfirm(g) {
    if (!W.api.resolveEndpoint(cfg.apiEndpoint)) return '';
    var k = esc(g.key);
    return '<div class="mt-7 border-t border-gold/15 pt-6" data-gift-confirm>' +
      '<p class="text-balance mx-auto max-w-[300px] text-[12.5px] leading-6 text-muted">Bạn đã chuyển khoản? Hãy báo để cô dâu chú rể ghi nhận và gửi lời cảm ơn (không bắt buộc).</p>' +
      '<button type="button" data-gift-toggle aria-expanded="false" class="mt-3 inline-flex w-full max-w-[300px] items-center justify-center gap-2 rounded-full border border-gold bg-transparent px-6 py-3 text-[13px] font-medium text-gold transition hover:bg-gold hover:text-white"><i data-lucide="circle-check" class="h-4 w-4"></i>Tôi đã chuyển khoản</button>' +
      '<form data-gift-form hidden novalidate class="mx-auto mt-5 max-w-[300px] space-y-4 text-left">' +
      '<div><label for="gf-name-' + k + '" class="field-label">Họ và tên <span class="text-gold">*</span></label>' +
      '<input id="gf-name-' + k + '" name="name" type="text" maxlength="60" autocomplete="name" placeholder="Nhập tên của bạn" class="field-input" />' +
      '<p class="field-error" data-gift-error="name" hidden>Vui lòng nhập tên của bạn.</p></div>' +
      '<div><label for="gf-amount-' + k + '" class="field-label">Số tiền đã mừng (VNĐ) <span class="font-normal text-muted">— không bắt buộc</span></label>' +
      '<input id="gf-amount-' + k + '" name="amount" type="text" inputmode="numeric" autocomplete="off" maxlength="16" placeholder="Ví dụ: 500000" class="field-input" />' +
      '<p class="field-error" data-gift-error="amount" hidden></p></div>' +
      '<div><label for="gf-message-' + k + '" class="field-label">Lời nhắn <span class="font-normal text-muted">— không bắt buộc</span></label>' +
      '<textarea id="gf-message-' + k + '" name="message" rows="3" maxlength="300" placeholder="Đôi lời gửi cô dâu chú rể…" class="field-input resize-none"></textarea></div>' +
      '<button type="submit" data-gift-submit class="flex w-full items-center justify-center gap-2 rounded-full bg-gold px-6 py-3 text-[13px] font-medium text-white transition hover:brightness-110 disabled:cursor-wait disabled:opacity-70"><i data-lucide="send" class="h-4 w-4"></i><span data-gift-submit-text>Gửi xác nhận</span></button>' +
      '</form>' +
      '<p data-gift-done hidden role="status" class="text-balance mx-auto mt-4 max-w-[300px] rounded-2xl bg-soft px-4 py-4 text-[13.5px] leading-6 text-ink"></p>' +
      '</div>';
  }
  function giftCard(g, ctx) {
    var acc = String(g.accountNo).replace(/\s+/g, '');
    var person = cfg[g.key] || {};
    return '<div class="text-center" data-gift="' + g.key + '">' +
      (ctx.isBoth ? '' : '<p class="mb-4 text-[12px] font-semibold uppercase tracking-[0.3em] text-gold">' + GIFT_TAB[g.key] + ' · ' + esc(person.shortName) + '</p>') +
      '<div class="qr-box is-loading relative mx-auto aspect-[27/32] w-full max-w-[250px] overflow-hidden rounded-2xl border border-gold/20 bg-white p-2 shadow-soft">' +
      '<img data-qr-src="' + esc(vietQrUrl(g)) + '" alt="Mã VietQR ' + esc(GIFT_TAB[g.key]) + '" class="h-full w-full object-contain opacity-0 transition-opacity duration-500" />' +
      '<p data-qr-error hidden class="absolute inset-0 grid place-items-center p-4 text-[13px] leading-6 text-muted">Không tải được mã QR. Bạn vui lòng chuyển khoản theo số tài khoản bên dưới.</p></div>' +
      '<dl class="mx-auto mt-5 max-w-[300px] space-y-2.5 text-left text-[13.5px]">' +
      '<div class="flex justify-between gap-4"><dt class="text-muted">Ngân hàng</dt><dd class="text-right font-medium text-ink">' + esc(g.bankName || g.bankId) + '</dd></div>' +
      '<div class="flex justify-between gap-4"><dt class="text-muted">Số tài khoản</dt><dd class="text-right font-semibold tracking-wider text-ink" data-acc>' + esc(acc.replace(/(\d{4})(?=\d)/g, '$1 ')) + '</dd></div>' +
      (g.accountName ? '<div class="flex justify-between gap-4"><dt class="text-muted">Chủ tài khoản</dt><dd class="text-right font-medium uppercase text-ink">' + esc(g.accountName) + '</dd></div>' : '') +
      '</dl>' +
      '<button type="button" data-copy="' + esc(acc) + '" class="mt-6 inline-flex w-full max-w-[300px] items-center justify-center gap-2 rounded-full border border-gold bg-gold px-6 py-3 text-[13px] font-medium text-white transition hover:brightness-110"><i data-lucide="copy" class="h-4 w-4"></i>Sao chép STK</button>' +
      giftConfirm(g) +
      '</div>';
  }
  function fillGiftModal(ctx) {
    var cards = ctx.gifts.map(function (g) { return giftCard(g, ctx); });
    $('#gift-body').innerHTML = ctx.isBoth
      ? tabsBar('gift', ctx.gifts.map(function (g) { return GIFT_TAB[g.key]; })) + '<div class="mt-6">' + tabPanels('gift', cards) + '</div>'
      : cards[0];
  }

  W.renderGiftSection = renderGiftSection;
  W.fillGiftModal = fillGiftModal;
})(window.Wedding = window.Wedding || {});
