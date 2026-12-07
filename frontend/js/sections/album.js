/* Khối 6: ALBUM ẢNH — tràn viền, giữ đúng thứ tự ảnh trong config.
   Ảnh ngang → 1 hàng ngang; ảnh dọc lần lượt theo nhịp: 1 ảnh lớn, 2 ảnh ghép đôi, 1 ảnh lớn… (xem LAYOUT). Chạm ảnh để phóng to. */
(function (W) {
  'use strict';
  var esc = W.esc, imgTag = W.imgTag, SIZES = W.SIZES, sectionTitle = W.sectionTitle;

  var LAYOUT = ['full', 'pair', 'pair', 'full']; // nhịp cho ảnh dọc, lặp lại

  function tile(img, i, kind) {
    return '<button type="button" data-lightbox="' + i + '" class="ph album-tile album-' + kind + '" aria-label="Xem lớn ảnh ' + (i + 1) + '">' +
      imgTag({ src: img.src, srcset: img.srcset, sizes: kind === 'pair' ? SIZES.half : SIZES.full, alt: img.alt || ('Ảnh cưới ' + (i + 1)), w: img.width, h: img.height }) +
      '</button>';
  }

  function rows(g) {
    var out = [], k = 0;
    for (var i = 0; i < g.length; i++) {
      var img = g[i];
      if (img.width && img.height && img.width > img.height) { out.push('<div class="album-row">' + tile(img, i, 'wide') + '</div>'); continue; }
      var slot = LAYOUT[k % LAYOUT.length];
      var next = g[i + 1];
      var nextPortrait = next && !(next.width && next.height && next.width > next.height);
      if (slot === 'pair' && nextPortrait && LAYOUT[(k + 1) % LAYOUT.length] === 'pair') {
        out.push('<div class="album-row album-row-pair">' + tile(img, i, 'pair') + tile(next, i + 1, 'pair') + '</div>');
        i += 1; k += 2;
      } else {
        out.push('<div class="album-row">' + tile(img, i, 'full') + '</div>');
        k += 1;
      }
    }
    return out.join('');
  }

  function renderAlbum(ctx) {
    var g = ctx.gallery;
    if (!g.length) return '';
    return '<section id="album" class="sec sec-album">' + sectionTitle('Album ảnh cưới') +
      '<p class="album-hint">' + esc(g.length + ' khoảnh khắc. Chạm vào ảnh để xem lớn.') + '</p>' +
      '<div class="album">' + rows(g) + '</div></section>';
  }

  W.renderAlbum = renderAlbum;
})(window.Wedding = window.Wedding || {});
