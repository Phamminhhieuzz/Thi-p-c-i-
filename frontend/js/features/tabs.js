/* Tabs (Địa điểm & Mừng cưới của thiệp chung) */
(function (W) {
  'use strict';
  var $ = W.$, $$ = W.$$;

  function initTabs() {
    $$('[data-tabs]').forEach(function (bar) {
      var id = bar.getAttribute('data-tabs');
      var btns = $$('[data-tab-index]', bar);
      var pillEl = $('.tab-pill', bar);
      var panels = $$('[data-tab-panels="' + id + '"] > [data-tab-panel]');
      var select = function (i) {
        btns.forEach(function (b, j) { b.setAttribute('aria-selected', String(i === j)); b.tabIndex = i === j ? 0 : -1; });
        pillEl.style.transform = 'translateX(' + (i * 100) + '%)';
        panels.forEach(function (p, j) {
          if (j === i) { p.hidden = false; p.classList.remove('tab-enter'); void p.offsetWidth; p.classList.add('tab-enter'); }
          else { p.hidden = true; }
        });
      };
      btns.forEach(function (b, i) { b.addEventListener('click', function () { select(i); }); });
      bar.addEventListener('keydown', function (e) {
        var cur = btns.findIndex(function (b) { return b.getAttribute('aria-selected') === 'true'; });
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          var n = (cur + (e.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length;
          select(n); btns[n].focus(); e.preventDefault();
        }
      });
    });
  }

  W.initTabs = initTabs;
})(window.Wedding = window.Wedding || {});
