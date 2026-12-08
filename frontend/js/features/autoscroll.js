/* Tự trôi: sau khi mở thiệp, trang tự cuộn chậm xuống.
 * Dừng khi: chạm giữ / bấm giữ chuột · khách tự vuốt, lăn chuột, bấm phím cuộn · đang nhập form · mở popup (mừng cưới, ảnh) · bấm nút ⏸.
 * Thả tay / hết thao tác một lúc thì tự chạy tiếp. Khách bật "giảm chuyển động" trên máy → tắt hẳn.
 *
 * Cho mượt (08/12/2026):
 *  - Tăng tốc / giảm tốc êm (đường cong chữ S) khi bắt đầu, khi chạy lại sau lúc dừng và khi sắp tới cuối trang.
 *  - Mỗi khung hình đi một quãng bằng nhau: thời gian được làm tròn theo nhịp màn hình (60/90/120 Hz…) nên không giật cục vì lệch nhịp.
 *  - Trình duyệt chỉ cuộn tới từng điểm ảnh của màn hình (hoặc từng điểm ảnh CSS), nên phần lẻ còn lại được bù bằng transform
 *    của #main ở Chrome và các trình duyệt nhân Chrome (Edge, Cốc Cốc, Zalo trên Android…) → trang trôi liền như video.
 *    Trình duyệt khác (Safari/iPhone…): cuộn theo từng điểm ảnh màn hình nếu được; nếu chỉ cuộn được số nguyên điểm ảnh CSS
 *    thì tốc độ được làm tròn để bước nhích đều nhau (vd 60 Hz: 40 → 30 điểm ảnh/giây). */
(function (W) {
  'use strict';
  var cfg = W.cfg, $ = W.$;

  var DEFAULT_SPEED = 40;     // điểm ảnh / giây
  var START_DELAY = 2600;     // chờ cửa mở xong + nhìn ảnh bìa một lúc rồi mới trôi
  var RESUME_AFTER_HOLD = 900;    // sau khi thả tay/nhả chuột
  var RESUME_AFTER_SCROLL = 2500; // sau khi khách tự cuộn (chờ quán tính vuốt, cho kịp đọc)
  var EASE_MS = 420;          // độ êm khi tăng/giảm tốc (2 tầng lọc → tới ~95% tốc độ sau khoảng 2 giây)
  var EASE_OUT_SECONDS = 2.2; // bắt đầu chậm dần khi còn cách cuối trang ~2,2 giây đường đi
  var SCROLL_KEYS = { ArrowUp: 1, ArrowDown: 1, PageUp: 1, PageDown: 1, Home: 1, End: 1, ' ': 1, Spacebar: 1 };
  var REFRESH_RATES = [24, 30, 48, 50, 60, 72, 75, 90, 100, 120, 144, 165, 240];

  function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }

  // Nhịp màn hình gần nhất với khoảng cách khung hình đo được (ms)
  function snapInterval(ms) {
    var best = 1000 / 60;
    for (var i = 0; i < REFRESH_RATES.length; i++) {
      var f = 1000 / REFRESH_RATES[i];
      if (Math.abs(Math.log(ms / f)) < Math.abs(Math.log(ms / best))) best = f;
    }
    return best;
  }

  // Tốc độ gần nhất cho bước nhích đều khi chỉ cuộn được số nguyên điểm ảnh: k điểm ảnh mỗi khung, hoặc 1 điểm ảnh mỗi N khung
  // (chọn mức gần nhất theo tỉ lệ: 40 điểm ảnh/giây ở 60 Hz → 30, không phải 60)
  function cadenceSpeed(speed, frameMs) {
    var perFrame = speed * frameMs / 1000, a, b;
    if (perFrame >= 1) { a = Math.floor(perFrame); b = a + 1; }
    else { a = 1 / Math.ceil(1 / perFrame); b = 1 / Math.max(1, Math.floor(1 / perFrame)); }
    var pick = Math.abs(Math.log(perFrame / a)) <= Math.abs(Math.log(b / perFrame)) ? a : b;
    return pick * 1000 / frameMs;
  }

  function initAutoScroll() {
    var opt = cfg.autoScroll || {};
    var btn = $('#scroll-btn');
    var main = $('#main');
    var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var noop = { start: function () {} };
    if (!btn || opt.enabled === false || reduce) return noop;

    var speed = Number(opt.speed === undefined ? DEFAULT_SPEED : opt.speed);
    if (!(speed >= 5 && speed <= 300)) {
      console.warn('[Thiệp cưới] autoScroll.speed phải từ 5 đến 300 (đang là: ' + JSON.stringify(opt.speed) + ') → dùng ' + DEFAULT_SPEED);
      speed = DEFAULT_SPEED;
    }

    var html = document.documentElement;
    var ua = navigator.userAgent || '';
    var blink = /Chrome\/\d/.test(ua) && !/iPhone|iPad|iPod/.test(ua); // Chrome, Edge, Cốc Cốc, Samsung Internet, WebView Android (Zalo…)
    var mode = 'int';           // 'shift': cuộn theo lưới + bù phần lẻ bằng transform · 'frac': cuộn theo lưới điểm ảnh màn hình · 'int': số nguyên, bước đều
    var grid = 1;               // bước cuộn nhỏ nhất trình duyệt nhận (điểm ảnh CSS): 1, hoặc 1/devicePixelRatio
    var userOff = false;        // khách bấm nút tắt
    var touching = false, mouseDown = false;
    var pausedUntil = 0;
    var pos = 0, expected = null, last = 0, started = false;
    var v = 0, v1 = 0;          // tốc độ hiện tại (2 tầng lọc cho đường cong chữ S)
    var frameAvg = 1000 / 60, frameMs = 1000 / 60, frameCount = 0;
    var shifted = 0;            // phần lẻ đang bù bằng transform (điểm ảnh)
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
    function getY() { return window.pageYOffset || html.scrollTop || 0; }
    function scrollToY(y) {
      try { window.scrollTo({ top: y, left: 0, behavior: 'instant' }); } // 'instant' để bỏ qua scroll-behavior: smooth của trang
      catch (e) { // trình duyệt cũ không nhận 'instant' → tắt tạm smooth rồi cuộn
        var prev = html.style.scrollBehavior;
        html.style.scrollBehavior = 'auto';
        window.scrollTo(0, y);
        html.style.scrollBehavior = prev;
      }
    }
    function setShift(px) {
      if (mode !== 'shift' || !main || px === shifted) return;
      shifted = px;
      main.style.transform = 'translate3d(0,' + (-px).toFixed(3) + 'px,0)';
    }
    function maxY() {
      return Math.max(0, Math.max(html.scrollHeight, document.body ? document.body.scrollHeight : 0) - window.innerHeight);
    }
    // Thử cuộn tới vị trí lẻ nửa điểm ảnh: vị trí đọc lại không phải số nguyên → trình duyệt cuộn được theo điểm ảnh màn hình
    // (đo trên Chrome Windows, màn hình 150%: 0,5 → 0,667 = 1 điểm ảnh màn hình)
    function detectMode() {
      var y0 = getY(), probe = Math.floor(y0) + 0.5, fractional = false;
      if (maxY() >= probe + 1) {
        scrollToY(probe);
        var got = getY();
        fractional = Math.abs(got - Math.round(got)) > 0.01;
        scrollToY(y0);
      }
      grid = fractional ? 1 / (window.devicePixelRatio || 1) : 1;
      if (blink && main) return 'shift';
      return fractional ? 'frac' : 'int';
    }
    function stop(y) {
      v = 0; v1 = 0;
      setShift(0);
      pos = y; expected = y;
    }

    function frame(t) {
      window.requestAnimationFrame(frame);
      var dt = Math.min(100, Math.max(0, t - last)); last = t;
      // Đo nhịp màn hình (bỏ qua khung bị rớt) rồi làm tròn thời gian theo nhịp → mỗi khung đi quãng bằng nhau
      if (dt > 3 && (dt < frameMs * 1.6 || frameCount < 20)) { // 20 khung đầu đo nhanh, sau đó đo chậm cho ổn định
        frameAvg += (dt - frameAvg) * (frameCount++ < 20 ? 0.3 : 0.05);
        frameMs = snapInterval(frameAvg);
      }
      var step = Math.max(1, Math.round(dt / frameMs)) * frameMs;

      var y = getY();
      // Có ai khác làm trang cuộn (vuốt, lăn chuột, kéo thanh cuộn, cuộn tới ô lỗi…) → coi là khách đang tự cuộn
      if (expected !== null && Math.abs(y - expected) > 1.5) pauseFor(RESUME_AFTER_SCROLL);
      if (blocked()) { stop(y); return; }
      var max = maxY();
      if (pos >= max - 0.01) { stop(Math.max(y, Math.min(pos, max))); return; } // tới cuối trang thì đứng yên

      // Tốc độ đích: đều, chậm dần khi gần cuối trang
      var target = mode === 'int' ? cadenceSpeed(speed, frameMs) : speed;
      var remain = max - pos;
      var easeDist = speed * EASE_OUT_SECONDS;
      if (remain < easeDist) target *= Math.max(0.12, remain / easeDist);
      var k = 1 - Math.exp(-step / EASE_MS);
      v1 += (target - v1) * k;
      v += (v1 - v) * k;
      if (Math.abs(v - target) < target * 0.002 && remain >= easeDist) { v = target; v1 = target; } // khớp hẳn → bước đều tuyệt đối
      pos = Math.min(max, pos + v * step / 1000);

      // Vị trí cuộn thật nằm đúng trên lưới trình duyệt nhận; phần lẻ (nhỏ hơn 1 ô lưới) bù bằng transform nếu ở chế độ 'shift'
      var base = mode === 'shift' ? Math.floor(pos / grid + 1e-6) * grid : Math.round(pos / grid) * grid;
      if (pos >= max - 0.01) base = max;
      if (Math.abs(base - y) > grid * 0.01) scrollToY(base);
      expected = base;
      setShift(pos - base);
    }

    function begin() {
      if (started) return; started = true;
      mode = detectMode();
      if (mode === 'shift') { main.style.willChange = 'transform'; main.style.transform = 'translate3d(0,0,0)'; } // tách lớp sẵn trước khi trôi
      pos = getY(); expected = pos; last = now();
      window.requestAnimationFrame(frame);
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
