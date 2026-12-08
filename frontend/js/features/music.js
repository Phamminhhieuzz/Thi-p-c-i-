/* Nhạc nền + nút bật/tắt */
(function (W) {
  'use strict';
  var cfg = W.cfg, $ = W.$, safeUrl = W.safeUrl;

  function initMusic() {
    var audio = $('#bgm'), btn = $('#music-btn');
    // Bài cô dâu chú rể tải lên ở trang /admin (máy chủ gắn vào trang) được ưu tiên; không có thì dùng nhạc trong file cấu hình
    var src = safeUrl(window.WEDDING_MUSIC_SRC) || safeUrl((cfg.music || {}).src);
    var setUi = function (on) { btn.classList.toggle('is-playing', on); btn.setAttribute('aria-pressed', String(on)); };
    if (!src) { btn.hidden = true; return { play: function () {} }; }
    audio.volume = 0.8;
    audio.addEventListener('play', function () { setUi(true); });
    audio.addEventListener('pause', function () { setUi(false); });
    audio.addEventListener('error', function () { setUi(false); console.warn('[Thiệp cưới] Không tải được file nhạc nền:', src); });
    var play = function () {
      if (!audio.getAttribute('src')) audio.src = src;
      var p = audio.play();
      if (p && p.catch) p.catch(function (err) { setUi(false); console.warn('[Thiệp cưới] Trình duyệt chặn/không phát được nhạc nền:', err && err.message); });
    };
    btn.addEventListener('click', function () { if (audio.paused) play(); else audio.pause(); });
    // Tạm dừng khi khách chuyển tab/ứng dụng, phát lại khi quay về
    var resume = false;
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { resume = !audio.paused; if (resume) audio.pause(); }
      else if (resume) { resume = false; play(); }
    });
    return { play: play };
  }

  W.initMusic = initMusic;
})(window.Wedding = window.Wedding || {});
