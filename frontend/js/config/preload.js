/* Tải trước ảnh bìa ngoài (thứ khách thấy đầu tiên) để bìa hiện ngay, đủ nét theo màn hình.
   SIZES phải trùng thuộc tính sizes của ảnh bìa trong sections/shared.js (W.SIZES.screen). */
(function () {
  var c = (window.WEDDING_CONFIG && window.WEDDING_CONFIG.cover) || {};
  var SIZES = '(min-width: 480px) 67vh, (max-aspect-ratio: 2/3) 67vh, 100vw';
  if (!c.image) return;
  var link = document.createElement('link');
  link.rel = 'preload';
  link.as = 'image';
  link.href = c.image;
  if (c.srcset) { link.setAttribute('imagesrcset', c.srcset); link.setAttribute('imagesizes', SIZES); }
  link.setAttribute('fetchpriority', 'high');
  document.head.appendChild(link);
})();
