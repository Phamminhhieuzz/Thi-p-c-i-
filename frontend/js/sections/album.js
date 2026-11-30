/* Khối 6: ALBUM ẢNH (lưới 2 cột so le) */
(function (W) {
  'use strict';
  var esc = W.esc, safeUrl = W.safeUrl, sectionHead = W.sectionHead;

  function renderAlbum(ctx) {
    var g = ctx.gallery;
    if (!g.length) return '';
    var ratiosA = ['aspect-[3/4]', 'aspect-[4/5]', 'aspect-[2/3]', 'aspect-[4/5]', 'aspect-[3/4]', 'aspect-[2/3]'];
    var ratiosB = ['aspect-[4/5]', 'aspect-[2/3]', 'aspect-[3/4]', 'aspect-[3/4]', 'aspect-[4/5]', 'aspect-[2/3]'];
    var colA = [], colB = [];
    g.forEach(function (img, i) {
      var col = i % 2 === 0 ? colA : colB;
      var ratio = (i % 2 === 0 ? ratiosA : ratiosB)[col.length % 6];
      col.push('<button type="button" data-lightbox="' + i + '" class="reveal group relative block w-full overflow-hidden rounded-[20px] bg-soft shadow-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-gold ' + ratio + '" style="--d:' + ((i % 4) * 80) + 'ms" aria-label="Xem ảnh ' + (i + 1) + '">' +
        '<img src="' + esc(safeUrl(img.src)) + '" alt="' + esc(img.alt || ('Ảnh cưới ' + (i + 1))) + '" loading="lazy" decoding="async" class="h-full w-full object-cover transition duration-700 group-hover:scale-105" />' +
        '<span class="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 to-transparent opacity-0 transition duration-500 group-hover:opacity-100"></span></button>');
    });
    return '<section id="album" class="px-4 py-20">' + sectionHead('Our Moments', 'Album ảnh cưới') +
      '<div class="grid grid-cols-2 gap-3"><div class="flex flex-col gap-3">' + colA.join('') + '</div>' +
      '<div class="flex flex-col gap-3 pt-12">' + colB.join('') + '</div></div>' +
      '<p class="reveal mt-6 text-center text-[12px] text-muted">Chạm vào ảnh để phóng to</p></section>';
  }

  W.renderAlbum = renderAlbum;
})(window.Wedding = window.Wedding || {});
