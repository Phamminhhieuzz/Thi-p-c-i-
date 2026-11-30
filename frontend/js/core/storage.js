/* Lưu trên máy khách (localStorage) — dùng cho chế độ demo & bản nháp lời chúc */
(function (W) {
  'use strict';

  /* Lưu lời chúc: localStorage (luôn có) + apiEndpoint (nếu điền) */
  function wishStore(key) {
    return {
      all: function () {
        try { var v = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(v) ? v : []; }
        catch (e) { return []; }
      },
      add: function (item) {
        try { var a = this.all(); a.push(item); localStorage.setItem(key, JSON.stringify(a.slice(-200))); }
        catch (e) { console.warn('[Thiệp cưới] Không ghi được localStorage:', e); }
      }
    };
  }

  W.wishStore = wishStore;
})(window.Wedding = window.Wedding || {});
