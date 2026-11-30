/* Màn hình mở thiệp: nút "Mở thiệp", mở cửa, bật nhạc */
(function (W) {
  'use strict';
  var $ = W.$, lockScroll = W.lockScroll, unlockScroll = W.unlockScroll;

  function initCover(music, onOpen) {
    var cover = $('#cover'), btn = $('#open-btn');
    lockScroll();
    setTimeout(function () { try { btn.focus({ preventScroll: true }); } catch (e) { btn.focus(); } }, 400);
    btn.addEventListener('click', function () {
      music.play(); // gọi ngay trong sự kiện click để trình duyệt cho phép phát nhạc
      cover.classList.add('is-leaving');
      document.body.classList.add('is-opened');
      $('#fab').classList.add('is-visible');
      unlockScroll();
      if (onOpen) onOpen(); // bắt đầu tự trôi (nếu bật)
      setTimeout(function () { if (cover.parentNode) cover.parentNode.removeChild(cover); }, 1700);
    }, { once: true });
  }

  W.initCover = initCover;
})(window.Wedding = window.Wedding || {});
