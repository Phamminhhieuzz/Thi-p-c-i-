/* Co chữ theo nhóm data-fit (2 tên cùng cỡ, không xuống dòng) */
(function (W) {
  'use strict';
  var $$ = W.$$;

  /* Co chữ theo nhóm data-fit: các tên trong cùng nhóm dùng chung 1 cỡ chữ, không xuống dòng */
  function fitText() {
    var groups = {};
    $$('[data-fit]').forEach(function (el) {
      var g = el.getAttribute('data-fit');
      (groups[g] = groups[g] || []).push(el);
    });
    Object.keys(groups).forEach(function (g) {
      var els = groups[g];
      els.forEach(function (el) { el.style.fontSize = ''; });
      var sizes = els.map(function (el) {
        var s = parseFloat(getComputedStyle(el).fontSize);
        while (el.scrollWidth > el.clientWidth + 1 && s > 18) { s -= 1; el.style.fontSize = s + 'px'; }
        return s;
      });
      var min = Math.min.apply(null, sizes);
      els.forEach(function (el) { el.style.fontSize = min + 'px'; });
    });
  }
  function initFitText() {
    fitText();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitText);
    var t;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(fitText, 150); });
  }

  W.fitText = fitText;
  W.initFitText = initFitText;
})(window.Wedding = window.Wedding || {});
