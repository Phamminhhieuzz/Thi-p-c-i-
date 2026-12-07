/* Màn hình mở thiệp: khách chạm con dấu Song Hỷ → con dấu "đóng" xuống, hai cánh bìa mở ra, ảnh bìa trong hiện dần, nhạc nền bật */
(function (W) {
  'use strict';
  var $ = W.$, lockScroll = W.lockScroll, unlockScroll = W.unlockScroll;

  var STAMP_MS = 520; // thời gian con dấu đóng xuống trước khi bìa mở

  function initCover(music, onOpen) {
    var cover = $('#cover'), btn = $('#open-btn');
    var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    lockScroll();
    setTimeout(function () { try { btn.focus({ preventScroll: true }); } catch (e) { btn.focus(); } }, 400);
    btn.addEventListener('click', function () {
      music.play(); // gọi ngay trong sự kiện chạm để trình duyệt cho phép phát nhạc
      cover.classList.add('is-stamping');
      setTimeout(function () {
        cover.classList.add('is-leaving');
        document.body.classList.add('is-opened');
        $('#fab').classList.add('is-visible');
        unlockScroll();
        if (onOpen) onOpen(); // bắt đầu tự trôi (nếu bật)
        setTimeout(function () { if (cover.parentNode) cover.parentNode.removeChild(cover); }, 1700);
      }, reduce ? 0 : STAMP_MS);
    }, { once: true });
  }

  W.initCover = initCover;
})(window.Wedding = window.Wedding || {});
