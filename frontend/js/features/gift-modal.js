/* Modal mừng cưới: VietQR + sao chép STK + khách báo đã chuyển khoản */
(function (W) {
  'use strict';
  var cfg = W.cfg, $ = W.$, $$ = W.$$, lockScroll = W.lockScroll, unlockScroll = W.unlockScroll, copyText = W.copyText, toast = W.toast, api = W.api;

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
    initGiftConfirm(modal);
    $$('[data-copy]', modal).forEach(function (b) {
      b.addEventListener('click', function () {
        var acc = b.getAttribute('data-copy');
        copyText(acc).then(function (ok) {
          if (ok) toast('Đã sao chép số tài khoản ' + acc);
          else toast('Không sao chép được, bạn vui lòng sao chép thủ công', 'error');
        });
      });
    });
  }

  /* Số tiền khách gõ → số nguyên đồng. Cho phép dấu chấm/phẩy/khoảng trắng ngăn cách nghìn ("500.000"); từ chối chữ như "500k" vì dễ hiểu nhầm. */
  function parseAmount(raw) {
    var s = String(raw || '').trim();
    if (!s) return { value: null };
    if (!/^[\d.,\s]+$/.test(s)) return { error: 'Bạn chỉ nhập số nhé, ví dụ 500000 (không ghi chữ "k" hay "tr").' };
    var digits = s.replace(/[.,\s]/g, '');
    if (!digits || digits.length > 11) return { error: 'Số tiền chưa đúng, bạn kiểm tra lại giúp mình nhé.' };
    var n = parseInt(digits, 10);
    if (!(n >= 1) || n > 10000000000) return { error: 'Số tiền chưa đúng, bạn kiểm tra lại giúp mình nhé.' };
    return { value: n };
  }

  /* Khung "Tôi đã chuyển khoản" của từng thẻ QR (chỉ có khi có apiEndpoint — xem giftConfirm trong sections/gift.js) */
  function initGiftConfirm(modal) {
    var endpoint = api.resolveEndpoint(cfg.apiEndpoint);
    if (!endpoint) return;
    var site = api.siteKey(cfg);
    var couple = cfg.groom.shortName + ' & ' + cfg.bride.shortName;
    $$('[data-gift]', modal).forEach(function (card) {
      var wrap = $('[data-gift-confirm]', card);
      if (!wrap) return;
      var toggle = $('[data-gift-toggle]', wrap), form = $('[data-gift-form]', wrap), done = $('[data-gift-done]', wrap);
      var nameEl = form.elements.namedItem('name'), amountEl = form.elements.namedItem('amount'), messageEl = form.elements.namedItem('message');
      var errName = $('[data-gift-error="name"]', form), errAmount = $('[data-gift-error="amount"]', form);
      var submit = $('[data-gift-submit]', form), submitText = $('[data-gift-submit-text]', form);
      var clear = function () { nameEl.classList.remove('is-invalid'); amountEl.classList.remove('is-invalid'); errName.hidden = true; errAmount.hidden = true; };

      toggle.addEventListener('click', function () {
        var open = form.hidden;
        form.hidden = !open;
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) { nameEl.focus({ preventScroll: true }); form.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
      });
      nameEl.addEventListener('input', function () { nameEl.classList.remove('is-invalid'); errName.hidden = true; });
      amountEl.addEventListener('input', function () { amountEl.classList.remove('is-invalid'); errAmount.hidden = true; });

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (submit.disabled) return;
        clear();
        var name = nameEl.value.trim(), amount = parseAmount(amountEl.value), bad = null;
        if (!name) { nameEl.classList.add('is-invalid'); errName.hidden = false; bad = nameEl; }
        if (amount.error) { amountEl.classList.add('is-invalid'); errAmount.textContent = amount.error; errAmount.hidden = false; bad = bad || amountEl; }
        if (bad) { bad.focus(); toast('Bạn vui lòng kiểm tra lại thông tin', 'error'); return; }

        var payload = { name: name, message: messageEl.value.trim(), recipient: card.getAttribute('data-gift'), site: site, couple: couple };
        if (amount.value !== null) payload.amount = amount.value;
        submit.disabled = true; submitText.textContent = 'Đang gửi…';
        api.submitGift(endpoint, payload).then(function () {
          form.hidden = true; toggle.hidden = true;
          done.textContent = 'Cảm ơn ' + name + '! Cô dâu chú rể đã nhận được thông báo và rất trân trọng tình cảm của bạn.';
          done.hidden = false;
          toast('Đã gửi xác nhận mừng cưới, cảm ơn bạn!');
        }).catch(function (err) {
          console.error('[Thiệp cưới] Gửi xác nhận mừng cưới thất bại:', err);
          toast(err && /429/.test(err.message) ? 'Bạn gửi quá nhiều lần, vui lòng thử lại sau ít phút' : 'Gửi chưa thành công, bạn vui lòng thử lại', 'error');
          submit.disabled = false; submitText.textContent = 'Gửi xác nhận';
        });
      });
    });
  }

  W.initGift = initGift;
})(window.Wedding = window.Wedding || {});
