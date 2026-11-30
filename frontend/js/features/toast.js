/* Thông báo nhanh (toast) */
(function (W) {
  'use strict';
  var $ = W.$;

  var toastTimer;
  function toast(msg, kind) {
    var t = $('#toast');
    $('#toast-text').textContent = msg;
    t.setAttribute('data-kind', kind || 'success');
    t.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('is-show'); }, 2800);
  }

  W.toast = toast;
})(window.Wedding = window.Wedding || {});
