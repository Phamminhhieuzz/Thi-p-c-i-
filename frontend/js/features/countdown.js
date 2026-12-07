/* Đếm ngược tới giờ đón khách của tiệc */
(function (W) {
  'use strict';
  var $ = W.$, eventStart = W.eventStart, pad = W.pad;

  function initCountdown(ctx) {
    var target = eventStart(ctx.event).getTime();
    var label = $('#cd-label'), done = $('#cd-done'), box = $('#countdown');
    var cells = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
    var timer;
    function tick() {
      var diff = Math.floor((target - Date.now()) / 1000);
      if (diff <= 0) {
        box.hidden = true; label.hidden = true; done.hidden = false;
        done.textContent = 'Cảm ơn bạn đã cùng chúng mình đi qua ngày vui.';
        clearInterval(timer); return;
      }
      cells.d.textContent = pad(Math.floor(diff / 86400));
      cells.h.textContent = pad(Math.floor(diff % 86400 / 3600));
      cells.m.textContent = pad(Math.floor(diff % 3600 / 60));
      cells.s.textContent = pad(diff % 60);
    }
    tick();
    timer = setInterval(tick, 1000);
  }

  W.initCountdown = initCountdown;
})(window.Wedding = window.Wedding || {});
