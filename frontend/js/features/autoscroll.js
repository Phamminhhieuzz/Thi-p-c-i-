/* Tự trôi: sau khi mở thiệp, trang tự cuộn chậm xuống.
 * Dừng khi: chạm giữ / bấm giữ chuột · khách tự vuốt, lăn chuột, bấm phím cuộn · đang nhập form · mở popup (mừng cưới, ảnh) · bấm nút ⏸.
 * Thả tay / hết thao tác một lúc thì tự chạy tiếp. Khách bật "giảm chuyển động" trên máy → tắt hẳn. */
(function (W) {
  'use strict';
  var cfg = W.cfg, $ = W.$;

  var DEFAULT_SPEED = 40;     // điểm ảnh / giây
  var START_DELAY = 2600;     // chờ cửa mở xong + nhìn ảnh bìa một lúc rồi mới trôi
  var RESUME_AFTER_HOLD = 900;    // sau khi thả tay/nhả chuột
  var RESUME_AFTER_SCROLL = 2500; // sau khi khách tự cuộn (chờ quán tính vuốt, cho kịp đọc)
  var SCROLL_KEYS = { ArrowUp: 1, ArrowDown: 1, PageUp: 1, PageDown: 1, Home: 1, End: 1, ' ': 1, Spacebar: 1 };

  function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }

  function initAutoScroll() {
    var opt = cfg.autoScroll || {};
    var btn = $('#scroll-btn');
    var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var noop = { start: function () {} };
    if (!btn || opt.enabled === false || reduce) return noop;

    var speed = Number(opt.speed === undefined ? DEFAULT_SPEED : opt.speed);
    if (!(speed >= 5 && speed <= 300)) {
      console.warn('[Thiệp cưới] autoScroll.speed phải từ 5 đến 300 (đang là: ' + JSON.stringify(opt.speed) + ') → dùng ' + DEFAULT_SPEED);
      speed = DEFAULT_SPEED;
    }

    var html = document.documentElement;
    var userOff = false;      // khách bấm nút tắt
    var touching = false, mouseDown = false;
    var pausedUntil = 0;
    var pos = 0, expected = null, last = 0, raf = 0, started = false;
    var iconOn = btn.querySelector('[data-scroll-icon="on"]'), iconOff = btn.querySelector('[data-scroll-icon="off"]');

    function pauseFor(ms) { var t = now() + ms; if (t > pausedUntil) pausedUntil = t; }
    function inField() {
      var el = document.activeElement;
      return !!(el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
    }
    function blocked() {
      return userOff || document.hidden || html.classList.contains('is-locked') || touching || mouseDown || inField() || now() < pausedUntil;
    }
    function setUi() {
      btn.setAttribute('aria-pressed', String(!userOff));
      btn.setAttribute('aria-label', userOff ? 'Bật tự cuộn' : 'Tạm dừng tự cuộn');
      if (iconOn) iconOn.hidden = userOff;
      if (iconOff) iconOff.hidden = !userOff;
    }
    function scrollToY(y) {
      try { window.scrollTo({ top: y, left: 0, behavior: 'instant' }); } // 'instant' để bỏ qua scroll-behavior: smooth của trang
      catch (e) { window.scrollTo(0, y); }
    }

    function frame(t) {
      raf = window.requestAnimationFrame(frame);
      var dt = Math.min(64, t - last); last = t; // chặn bước nhảy khi tab bị treo
      var y = window.pageYOffset || html.scrollTop || 0;
      // Có ai khác làm trang cuộn (vuốt, lăn chuột, kéo thanh cuộn, cuộn tới ô lỗi…) → coi là khách đang tự cuộn
      if (expected !== null && Math.abs(y - expected) > 1.5) pauseFor(RESUME_AFTER_SCROLL);
      if (blocked()) { pos = y; expected = y; return; }
      var max = Math.max(0, Math.max(html.scrollHeight, document.body ? document.body.scrollHeight : 0) - window.innerHeight);
      if (y >= max - 1) { pos = y; expected = y; return; } // tới cuối trang thì đứng yên
      pos = Math.min(max, pos + speed * dt / 1000);
      expected = pos;
      scrollToY(pos);
    }

    function begin() {
      if (started) return; started = true;
      pos = window.pageYOffset || 0; expected = pos; last = now();
      raf = window.requestAnimationFrame(frame);
    }

    // --- Nhận biết thao tác của khách (listener thụ động, không cản việc cuộn/nhấn) ---
    var passive = { passive: true };
    document.addEventListener('touchstart', function (e) { touching = e.touches.length > 0; }, passive);
    document.addEventListener('touchend', function (e) { touching = e.touches.length > 0; if (!touching) pauseFor(RESUME_AFTER_HOLD); }, passive);
    document.addEventListener('touchcancel', function () { touching = false; pauseFor(RESUME_AFTER_HOLD); }, passive);
    document.addEventListener('mousedown', function () { mouseDown = true; }, passive);
    window.addEventListener('mouseup', function () { if (mouseDown) { mouseDown = false; pauseFor(RESUME_AFTER_HOLD); } }, passive);
    window.addEventListener('blur', function () { mouseDown = false; touching = false; });
    document.addEventListener('wheel', function () { pauseFor(RESUME_AFTER_SCROLL); }, passive);
    document.addEventListener('keydown', function (e) { if (SCROLL_KEYS[e.key]) pauseFor(RESUME_AFTER_SCROLL); });
    document.addEventListener('focusout', function () { pauseFor(RESUME_AFTER_HOLD); });
    btn.addEventListener('click', function () { userOff = !userOff; setUi(); });
    setUi();

    return {
      start: function () {
        btn.hidden = false;           // nút hiện ngay khi mở thiệp
        setTimeout(begin, START_DELAY);
      }
    };
  }

  W.initAutoScroll = initAutoScroll;
})(window.Wedding = window.Wedding || {});
