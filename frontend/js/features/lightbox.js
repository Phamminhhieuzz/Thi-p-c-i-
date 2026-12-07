/* Xem ảnh phóng to (Trước/Sau, vuốt, phím mũi tên). Dùng srcset để màn hình nét nào cũng nhận bản đủ nét; tải trước ảnh kế bên để vuốt không phải chờ. */
(function (W) {
  'use strict';
  var $ = W.$, safeSrc = W.safeSrc, safeSrcset = W.safeSrcset, lockScroll = W.lockScroll, unlockScroll = W.unlockScroll;

  /* Ảnh dọc bị giới hạn theo chiều cao màn hình (trừ lề trên/dưới), ảnh ngang theo chiều rộng */
  function sizesFor(item) {
    return item.width && item.height && item.width > item.height ? '100vw' : '(max-aspect-ratio: 2/3) 62vh, 100vw';
  }

  function initLightbox(ctx) {
    var items = ctx.gallery;
    var lb = $('#lightbox'), img = $('#lb-img'), counter = $('#lb-counter');
    var idx = -1, isOpen = false, x0 = null;
    img.addEventListener('load', function () { img.classList.remove('is-loading'); });
    img.addEventListener('error', function () { img.classList.remove('is-loading'); console.warn('[Thiệp cưới] Không tải được ảnh:', img.currentSrc || img.src); });
    var prefetch = function (i) {
      var it = items[(i + items.length) % items.length];
      var pre = new Image();
      var set = safeSrcset(it.srcset);
      if (set) { pre.sizes = sizesFor(it); pre.srcset = set; }
      pre.src = safeSrc(it.src);
    };
    var show = function (i) {
      var n = (i + items.length) % items.length;
      if (n !== idx) {
        idx = n;
        var it = items[idx];
        var set = safeSrcset(it.srcset);
        img.classList.add('is-loading');
        img.removeAttribute('srcset');
        if (set) { img.sizes = sizesFor(it); img.srcset = set; }
        img.src = safeSrc(it.src);
        img.alt = it.alt || ('Ảnh cưới ' + (idx + 1));
        if (img.complete) img.classList.remove('is-loading');
      }
      counter.textContent = (idx + 1) + ' / ' + items.length;
      prefetch(idx + 1); prefetch(idx - 1);
    };
    var open = function (i) {
      show(i); lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false'); isOpen = true; lockScroll();
      try { $('#lb-close').focus({ preventScroll: true }); } catch (e) {}
    };
    var close = function () {
      if (!isOpen) return;
      lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true'); isOpen = false; unlockScroll();
    };
    document.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-lightbox]') : null;
      if (t) open(parseInt(t.getAttribute('data-lightbox'), 10));
    });
    $('#lb-prev').addEventListener('click', function () { show(idx - 1); });
    $('#lb-next').addEventListener('click', function () { show(idx + 1); });
    $('#lb-close').addEventListener('click', close);
    $('[data-lb-backdrop]', lb).addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (!isOpen) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(idx - 1);
      else if (e.key === 'ArrowRight') show(idx + 1);
    });
    lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 45) show(idx + (dx < 0 ? 1 : -1));
    });
  }

  W.initLightbox = initLightbox;
})(window.Wedding = window.Wedding || {});
