/* Tự trôi: sau khi mở thiệp, trang tự cuộn chậm xuống.
 * Dừng khi: chạm giữ / bấm giữ chuột · khách tự vuốt, lăn chuột, bấm phím cuộn · đang nhập form · mở popup (mừng cưới, ảnh) · bấm nút ⏸.
 * Thả tay / hết thao tác một lúc thì tự chạy tiếp. Khách bật "giảm chuyển động" trên máy → tắt hẳn.
 *
 * Cách trôi (08/12/2026, lần 3 — sau khi chủ dự án thử iPhone vẫn "rung, nhích từng nấc"):
 *  - Trang KHÔNG cuộn từng khung hình nữa. Nội dung (#main) được trình duyệt tự dịch lên bằng animation transform
 *    (Web Animations API). Animation kiểu này chạy ở bộ dựng hình của trình duyệt (iPhone: Core Animation, Chrome: luồng
 *    compositor), không phụ thuộc JavaScript từng khung, nên mượt như video kể cả khi trang đang bận tải/giải mã ảnh.
 *  - Trôi theo từng đoạn 8 giây; đoạn sau bắt đầu đúng chỗ, đúng tốc độ đoạn trước đang chạy (nối ở giữa đoạn, không đổi
 *    vị trí cuộn). Đoạn đầu tăng tốc êm 2 giây, đoạn cuối chậm dần 2,2 giây trước khi tới cuối trang.
 *  - Khi khách chạm / cuộn / mở popup / gõ chữ: phần đã trôi bằng transform được đổi thành vị trí cuộn thật trong cùng một
 *    khung hình (trang đứng yên đúng chỗ đang thấy), rồi khách thao tác bình thường.
 *  - Trình duyệt không có Web Animations API (rất cũ) thì dùng cách cũ: cuộn từng khung + bù phần lẻ bằng transform.
 *    Thêm ?troi=raf vào link để ép dùng cách cũ (so sánh), ?troi=xem để hiện bảng số đo ở góc trên (?troi=raf-xem: cả hai). */
(function (W) {
  'use strict';
  var cfg = W.cfg, $ = W.$;

  var DEFAULT_SPEED = 40;     // điểm ảnh / giây
  var START_DELAY = 2600;     // chờ cửa mở xong + nhìn ảnh bìa một lúc rồi mới trôi
  var RESUME_AFTER_HOLD = 900;    // sau khi thả tay/nhả chuột
  var RESUME_AFTER_SCROLL = 2500; // sau khi khách tự cuộn (chờ quán tính vuốt, cho kịp đọc)
  var EASE_IN_S = 2;          // giây tăng tốc từ đứng yên
  var EASE_OUT_S = 2.2;       // giây chậm dần trước khi tới cuối trang
  var SEGMENT_S = 8;          // mỗi đoạn trôi đều 8 giây, nối sang đoạn mới ở giữa đoạn (dư 4 giây phòng trang bận)
  var CHECK_MS = 150;         // nhịp kiểm tra điều kiện dừng / chạy lại
  var EASE_IN = 'cubic-bezier(0.333, 0, 0.667, 0.333)';  // đúng đường y = t²: từ 0 lên tốc độ đều, liền mạch
  var EASE_OUT = 'cubic-bezier(0.333, 0.667, 0.667, 1)'; // đúng đường y = 1 − (1 − t)²: từ tốc độ đều về 0
  var SCROLL_KEYS = { ArrowUp: 1, ArrowDown: 1, PageUp: 1, PageDown: 1, Home: 1, End: 1, ' ': 1, Spacebar: 1 };
  var REFRESH_RATES = [24, 30, 48, 50, 60, 72, 75, 90, 100, 120, 144, 165, 240];

  function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
  function query(name) {
    var m = new RegExp('[?&]' + name + '=([^&#]*)').exec(window.location.search);
    return m ? decodeURIComponent(m[1]) : '';
  }
  function tf(y) { return 'translate3d(0,' + (-y).toFixed(3) + 'px,0)'; }

  // Nhịp màn hình gần nhất với khoảng cách khung hình đo được (ms) — dùng cho cách cũ
  function snapInterval(ms) {
    var best = 1000 / 60;
    for (var i = 0; i < REFRESH_RATES.length; i++) {
      var f = 1000 / REFRESH_RATES[i];
      if (Math.abs(Math.log(ms / f)) < Math.abs(Math.log(ms / best))) best = f;
    }
    return best;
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
    var mode = query('troi');   // 'raf' = ép dùng cách cũ, 'xem' = hiện bảng số đo (ghép được: ?troi=raf-xem)
    var useAnim = !!(main && typeof main.animate === 'function' && window.getComputedStyle) && mode.indexOf('raf') < 0;
    var userOff = false;        // khách bấm nút tắt
    var touching = false, mouseDown = false;
    var pausedUntil = 0;
    var started = false;
    var expectedY = null;       // vị trí cuộn do chính tự trôi đặt; khác đi = khách (hoặc trình duyệt) tự cuộn
    var stats = { engine: useAnim ? 'animation' : 'raf', joins: 0, stops: 0 };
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
    function maxY() {
      return Math.max(0, Math.max(html.scrollHeight, document.body ? document.body.scrollHeight : 0) - window.innerHeight);
    }

    // =====================================================================================================
    // Cách chính: animation transform do trình duyệt tự chạy
    // =====================================================================================================
    var anim = null, joinTimer = 0;

    // Phần đã trôi bằng transform (điểm ảnh; dương = nội dung đã dịch lên)
    function shiftNow() {
      var t = window.getComputedStyle(main).transform;
      var m = t && /matrix(3d)?\(([^)]+)\)/.exec(t);
      if (!m) return 0;
      var p = m[2].split(','), ty = parseFloat(m[1] ? p[13] : p[5]);
      return isFinite(ty) ? -ty : 0;
    }

    // Dừng trôi: đổi phần đã trôi bằng transform thành vị trí cuộn thật, cùng một khung hình → trang đứng yên đúng chỗ
    function settle() {
      clearTimeout(joinTimer);
      if (!anim) return;
      var s = shiftNow();
      anim.cancel(); anim = null;
      main.style.transform = tf(0);
      if (Math.abs(s) > 0.01) scrollToY(getY() + s);
      expectedY = getY();
      stats.stops++;
    }

    // Tạo một đoạn trôi bắt đầu tại phần dịch `from` (điểm ảnh). fromRest = bắt đầu từ đứng yên (có tăng tốc)
    function segment(from, fromRest) {
      var y = getY();
      var remain = maxY() - (y + from);
      if (remain < 1) return null;
      var t1 = fromRest ? EASE_IN_S : 0, d1 = speed * t1 / 2;
      var dOut = speed * EASE_OUT_S / 2;
      var dLin = speed * SEGMENT_S;
      var keys = [], total, isLast = false;
      function key(at, dist, easing) { keys.push({ at: at, dist: dist, easing: easing }); }
      if (d1 + dLin + dOut < remain) { // đoạn giữa: (tăng tốc) + trôi đều
        if (fromRest) key(0, 0, EASE_IN);
        key(t1, d1, 'linear');
        total = t1 + SEGMENT_S;
        key(total, d1 + dLin);
      } else { // đoạn cuối: (tăng tốc) + trôi đều + chậm dần tới đúng cuối trang
        isLast = true;
        if (fromRest && remain <= d1 + dOut) { // quãng ngắn: tăng rồi giảm tốc đối xứng
          total = Math.max(0.6, 2 * remain / speed);
          key(0, 0, EASE_IN); key(total / 2, remain / 2, EASE_OUT); key(total, remain);
        } else if (!fromRest && remain <= dOut) { // đang chạy mà sắp hết: chỉ chậm dần
          total = 2 * remain / speed;
          key(0, 0, EASE_OUT); key(total, remain);
        } else {
          var tLin = (remain - d1 - dOut) / speed;
          if (fromRest) key(0, 0, EASE_IN);
          key(t1, d1, 'linear');
          key(t1 + tLin, remain - dOut, EASE_OUT);
          total = t1 + tLin + EASE_OUT_S;
          key(total, remain);
        }
      }
      var frames = keys.map(function (k) {
        var f = { transform: tf(from + k.dist), offset: total ? k.at / total : 0 };
        if (k.easing) f.easing = k.easing;
        return f;
      });
      var a = main.animate(frames, { duration: total * 1000, fill: 'forwards' });
      // Bắt đầu đúng thời điểm khung hình hiện tại → đoạn mới nối liền đoạn cũ, không khựng 1 khung
      try { if (document.timeline && document.timeline.currentTime != null) a.startTime = document.timeline.currentTime; } catch (e) { /* trình duyệt tự đặt */ }
      if (isLast) {
        a.onfinish = function () { if (anim === a) settle(); };
      } else {
        joinTimer = setTimeout(join, (t1 + SEGMENT_S / 2) * 1000);
      }
      return a;
    }

    // Nối sang đoạn mới giữa chừng (không đổi vị trí cuộn, chỉ thay animation) — làm trong khung hình để đúng thời điểm
    function join() {
      window.requestAnimationFrame(function () {
        if (!anim) return;
        var next = segment(shiftNow(), false);
        if (!next) { settle(); return; } // hết trang → dừng đúng chỗ (đoạn cũ vẫn còn để đọc vị trí)
        var old = anim;
        anim = next;
        old.cancel(); // huỷ đoạn cũ SAU khi đã có đoạn mới (cùng khung hình) → không lộ vị trí 0
        stats.joins++;
      });
    }

    function tickAnim() {
      if (!started) return;
      if (blocked()) { settle(); return; }
      if (anim) return;
      expectedY = getY();
      anim = segment(0, true);
    }

    // =====================================================================================================
    // Cách dự phòng: cuộn từng khung hình + bù phần lẻ bằng transform (Chrome đo mượt; iPhone có thể còn nhích)
    // =====================================================================================================
    var grid = 1, pos = 0, last = 0, v = 0, v1 = 0, shifted = 0;
    var frameAvg = 1000 / 60, frameMs = 1000 / 60, frameCount = 0;
    function setShift(px) {
      if (!(Math.abs(px) < 4)) px = 0;
      if (px === shifted) return;
      shifted = px;
      main.style.transform = tf(px);
    }
    function detectGrid() {
      var y0 = getY(), probe = Math.floor(y0) + 0.5, fractional = false;
      if (maxY() >= probe + 1) {
        scrollToY(probe);
        var got = getY();
        fractional = Math.abs(got - Math.round(got)) > 0.01;
        scrollToY(y0);
      }
      grid = fractional ? 1 / (window.devicePixelRatio || 1) : 1;
    }
    function rafFrame(t) {
      window.requestAnimationFrame(rafFrame);
      var dt = Math.min(100, Math.max(0, t - last)); last = t;
      if (dt > 3 && (dt < frameMs * 1.6 || frameCount < 20)) {
        frameAvg += (dt - frameAvg) * (frameCount++ < 20 ? 0.3 : 0.05);
        frameMs = snapInterval(frameAvg);
      }
      var step = Math.max(1, Math.round(dt / frameMs)) * frameMs;
      var y = getY();
      if (expectedY !== null && Math.abs(y - expectedY) > 1.5) pauseFor(RESUME_AFTER_SCROLL);
      if (blocked()) { v = 0; v1 = 0; setShift(0); pos = y; expectedY = y; return; }
      var max = maxY();
      if (pos >= max - 0.01) { v = 0; v1 = 0; setShift(0); pos = Math.max(y, Math.min(pos, max)); expectedY = y; return; }
      var target = speed, remain = max - pos, easeDist = speed * EASE_OUT_S;
      if (remain < easeDist) target *= Math.max(0.12, remain / easeDist);
      var k = 1 - Math.exp(-step / 420);
      v1 += (target - v1) * k;
      v += (v1 - v) * k;
      if (Math.abs(v - target) < target * 0.002 && remain >= easeDist) { v = target; v1 = target; }
      pos = Math.min(max, pos + v * step / 1000);
      var base = Math.floor(pos / grid + 1e-6) * grid;
      if (pos >= max - 0.01) base = max;
      if (Math.abs(base - y) > grid * 0.01) { scrollToY(base); y = getY(); }
      expectedY = y;
      setShift(pos - y);
    }

    // =====================================================================================================
    function stopNow() { if (useAnim) settle(); }
    function begin() {
      if (started) return; started = true;
      if (main) { main.style.willChange = 'transform'; main.style.transform = tf(0); } // tách lớp sẵn trước khi trôi
      expectedY = getY();
      if (useAnim) {
        setInterval(tickAnim, CHECK_MS);
        tickAnim();
      } else {
        detectGrid();
        pos = getY(); expectedY = pos; last = now();
        window.requestAnimationFrame(rafFrame);
      }
    }

    // --- Nhận biết thao tác của khách (listener thụ động, không cản việc cuộn/nhấn) ---
    var passive = { passive: true };
    document.addEventListener('touchstart', function (e) { touching = e.touches.length > 0; stopNow(); }, passive);
    document.addEventListener('touchend', function (e) { touching = e.touches.length > 0; if (!touching) pauseFor(RESUME_AFTER_HOLD); }, passive);
    document.addEventListener('touchcancel', function () { touching = false; pauseFor(RESUME_AFTER_HOLD); }, passive);
    document.addEventListener('mousedown', function () { mouseDown = true; stopNow(); }, passive);
    window.addEventListener('mouseup', function () { if (mouseDown) { mouseDown = false; pauseFor(RESUME_AFTER_HOLD); } }, passive);
    window.addEventListener('blur', function () { mouseDown = false; touching = false; });
    document.addEventListener('wheel', function () { pauseFor(RESUME_AFTER_SCROLL); stopNow(); }, passive);
    document.addEventListener('keydown', function (e) { if (SCROLL_KEYS[e.key]) { pauseFor(RESUME_AFTER_SCROLL); stopNow(); } });
    document.addEventListener('focusin', function () { stopNow(); });
    document.addEventListener('focusout', function () { pauseFor(RESUME_AFTER_HOLD); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stopNow(); });
    // Trang bị cuộn mà không phải do tự trôi (vuốt, quán tính, kéo thanh cuộn, trình duyệt tự cuộn…) → dừng, chờ rồi chạy lại
    window.addEventListener('scroll', function () {
      if (!useAnim || !started) return; // cách dự phòng tự so vị trí mỗi khung
      var y = getY();
      if (expectedY !== null && Math.abs(y - expectedY) > 1.5) { pauseFor(RESUME_AFTER_SCROLL); settle(); expectedY = getY(); }
    }, passive);
    btn.addEventListener('click', function () { userOff = !userOff; setUi(); if (userOff) stopNow(); });
    setUi();

    // ?troi=xem → bảng số đo nhỏ ở góc trên (để kiểm tra trên điện thoại thật)
    if (mode.indexOf('xem') >= 0) {
      var box = document.createElement('div');
      box.style.cssText = 'position:fixed;top:6px;left:6px;z-index:99;padding:6px 8px;border-radius:6px;background:rgba(0,0,0,.72);color:#fff;font:12px/1.35 monospace;pointer-events:none;white-space:pre';
      document.body.appendChild(box);
      var frames = 0, long = 0, prev = 0, fps = 0, since = now();
      (function meter(t) {
        frames++; if (prev && t - prev > 34) long++; prev = t;
        if (t - since >= 1000) { fps = Math.round(frames * 1000 / (t - since)); frames = 0; since = t; }
        var ver = (/[?&]v=([^&]+)/.exec(((document.querySelector('script[src*="autoscroll"]') || {}).src) || '') || [])[1] || '?';
        box.textContent = 'cách: ' + stats.engine + '  bản: ' + ver + '\nkhung/giây: ' + fps + '  khung trễ: ' + long +
          '\nnối đoạn: ' + stats.joins + '  dừng: ' + stats.stops + '\ncuộn: ' + Math.round(getY()) + ' / ' + Math.round(maxY());
        window.requestAnimationFrame(meter);
      })(0);
    }

    return {
      start: function () {
        btn.hidden = false;           // nút hiện ngay khi mở thiệp
        setTimeout(begin, START_DELAY);
      }
    };
  }

  W.initAutoScroll = initAutoScroll;
})(window.Wedding = window.Wedding || {});
