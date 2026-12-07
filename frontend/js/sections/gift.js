/* Khối 8: MỪNG CƯỚI — khối trên trang (phong bì đóng dấu) + nội dung bảng mã VietQR */
(function (W) {
  'use strict';
  var cfg = W.cfg, $ = W.$, esc = W.esc, GIFT_LABEL = W.GIFT_LABEL, sealSvg = W.sealSvg, sectionTitle = W.sectionTitle;

  var DEFAULT_THANKS = 'Cảm ơn bạn đã luôn thương yêu chúng mình. Nếu ở xa không tiện đến chung vui, bạn có thể gửi quà mừng qua mã QR.';

  function renderGiftSection() {
    var thanks = cfg.gifts && typeof cfg.gifts.thanks === 'string' && cfg.gifts.thanks.trim() ? cfg.gifts.thanks.trim() : DEFAULT_THANKS;
    return '<section id="gift" class="band sec gift">' +
      '<div class="envelope" aria-hidden="true"><span class="envelope-flap"></span>' + sealSvg('envelope-seal') + '</div>' +
      sectionTitle('Mừng cưới') +
      '<p class="lede">' + esc(thanks) + '</p>' +
      '<button type="button" data-open-gift class="btn btn-light mt-7"><i data-lucide="qr-code" class="h-[18px] w-[18px]"></i>Xem mã QR mừng cưới</button>' +
      '</section>';
  }

  function vietQrUrl(g) {
    var url = 'https://img.vietqr.io/image/' + encodeURIComponent(String(g.bankId).trim()) + '-' + encodeURIComponent(String(g.accountNo).replace(/\s+/g, '')) + '-compact2.png';
    var qs = [];
    if (g.accountName) qs.push('accountName=' + encodeURIComponent(g.accountName));
    if (g.addInfo) qs.push('addInfo=' + encodeURIComponent(g.addInfo));
    return qs.length ? url + '?' + qs.join('&') : url;
  }
  function giftCard(g) {
    var acc = String(g.accountNo).replace(/\s+/g, '');
    var person = cfg[g.key] || {};
    return '<div data-gift="' + g.key + '">' +
      '<p class="label">' + GIFT_LABEL[g.key] + ' ' + esc(person.shortName) + '</p>' +
      '<div class="qr-box is-loading">' +
      '<img data-qr-src="' + esc(vietQrUrl(g)) + '" alt="Mã VietQR ' + esc(GIFT_LABEL[g.key].toLowerCase()) + '" class="h-full w-full object-contain opacity-0 transition-opacity duration-500" />' +
      '<p data-qr-error hidden class="qr-error">Không tải được mã QR. Bạn vui lòng chuyển khoản theo số tài khoản bên dưới.</p></div>' +
      '<dl class="bank">' +
      '<div><dt>Ngân hàng</dt><dd>' + esc(g.bankName || g.bankId) + '</dd></div>' +
      '<div><dt>Số tài khoản</dt><dd class="bank-acc" data-acc>' + esc(acc.replace(/(\d{4})(?=\d)/g, '$1 ')) + '</dd></div>' +
      (g.accountName ? '<div><dt>Chủ tài khoản</dt><dd>' + esc(g.accountName) + '</dd></div>' : '') +
      '</dl>' +
      '<button type="button" data-copy="' + esc(acc) + '" class="btn btn-solid mt-6 w-full"><i data-lucide="copy" class="h-4 w-4"></i>Sao chép số tài khoản</button>' +
      '</div>';
  }
  function fillGiftModal(ctx) {
    $('#gift-body').innerHTML = giftCard(ctx.gift);
  }

  W.renderGiftSection = renderGiftSection;
  W.fillGiftModal = fillGiftModal;
})(window.Wedding = window.Wedding || {});
