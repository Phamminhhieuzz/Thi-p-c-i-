/* Đếm ngược tới ngày cưới */
(function (W) {
  'use strict';
  var $ = W.$, eventStart = W.eventStart, EVENT_TAB = W.EVENT_TAB, pad = W.pad;

  function initCountdown(ctx) {
    var targets = ctx.events.map(function (ev) { return { ev: ev, t: eventStart(ev).getTime() }; })
      .sort(function (a, b) { return a.t - b.t; });
    var label = $('#cd-label'), done = $('#cd-done'), box = $('#countdown');
    var cells = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
    var timer;
    function tick() {
      var now = Date.now();
      var next = targets.filter(function (x) { return x.t > now; })[0];
      if (!next) {
        box.hidden = true; label.hidden = true; done.hidden = false;
        done.textContent = 'Hôn lễ đã diễn ra — cảm ơn bạn đã luôn bên chúng mình!';
        clearInterval(timer); return;
      }
      if (ctx.isBoth) label.textContent = 'Đếm ngược tới ' + EVENT_TAB[next.ev.key];
      var diff = Math.floor((next.t - now) / 1000);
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
