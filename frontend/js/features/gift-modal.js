/* Bảng mừng cưới: mã VietQR + sao chép số tài khoản */
(function (W) {
  'use strict';
  var $ = W.$, $$ = W.$$, lockScroll = W.lockScroll, unlockScroll = W.unlockScroll, copyText = W.copyText, toast = W.toast;

  function initGift() {
    var modal = $('#gift-modal'), loaded = false;
    $$('img[data-qr-src]', modal).forEach(function (im) {
      var box = im.parentNode;
      im.addEventListener('load', function () { box.classList.remove('is-loading'); im.classList.remove('opacity-0'); });
      im.addEventListener('error', function () {
        box.classList.remove('is-loading'); im.hidden = true; $('[data-qr-error]', box).hidden = false;
        console.warn('[Thiệp cưới] Không tải được ảnh VietQR:', im.src);
      });
    });
    var open = function () {
      if (!loaded) { $$('img[data-qr-src]', modal).forEach(function (im) { im.src = im.getAttribute('data-qr-src'); }); loaded = true; }
      modal.classList.add('is-open'); modal.setAttribute('aria-hidden', 'false'); lockScroll();
    };
    var close = function () {
      if (!modal.classList.contains('is-open')) return;
      modal.classList.remove('is-open'); modal.setAttribute('aria-hidden', 'true'); unlockScroll();
    };
    $$('[data-open-gift]').forEach(function (b) { b.addEventListener('click', open); });
    $$('[data-close-gift]', modal).forEach(function (b) { b.addEventListener('click', close); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    $$('[data-copy]', modal).forEach(function (b) {
      b.addEventListener('click', function () {
        var acc = b.getAttribute('data-copy');
        copyText(acc).then(function (ok) {
          if (ok) toast('Đã sao chép số tài khoản ' + acc);
          else toast('Không sao chép được, bạn vui lòng chép tay số tài khoản', 'error');
        });
      });
    });
  }

  W.initGift = initGift;
})(window.Wedding = window.Wedding || {});
