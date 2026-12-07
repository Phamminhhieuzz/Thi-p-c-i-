/* Hàm dựng HTML dùng chung: tiêu đề khối, tên cặp đôi, thẻ ảnh nhiều độ phân giải, con dấu Song Hỷ */
(function (W) {
  'use strict';
  var esc = W.esc, safeSrc = W.safeSrc, safeSrcset = W.safeSrcset;

  /* Kích thước hiển thị thật của ảnh (thuộc tính sizes) để trình duyệt chọn đúng bản trong srcset → ảnh luôn nét, không tải thừa.
     screen: ảnh dọc 2:3 phủ kín màn hình (bìa) — trên điện thoại cao, bề rộng ảnh = 2/3 chiều cao màn hình. */
  var SIZES = {
    screen: '(min-width: 480px) 67vh, (max-aspect-ratio: 2/3) 67vh, 100vw',
    tall: '(min-width: 480px) 55vh, (max-aspect-ratio: 2/3) 55vh, 100vw',
    full: '(min-width: 480px) 480px, 100vw',
    half: '(min-width: 480px) 240px, 50vw',
    portrait: '(min-width: 480px) 210px, 45vw'
  };

  /* <img> có srcset/sizes; o = { src, srcset, sizes, alt, w, h, cls, eager, priority, attrs } */
  function imgTag(o) {
    var src = safeSrc(o.src);
    if (!src) return '';
    var srcset = safeSrcset(o.srcset);
    return '<img src="' + esc(src) + '"' +
      (srcset ? ' srcset="' + esc(srcset) + '" sizes="' + esc(o.sizes || SIZES.full) + '"' : '') +
      ' alt="' + esc(o.alt || '') + '"' +
      (o.w && o.h ? ' width="' + Number(o.w) + '" height="' + Number(o.h) + '"' : '') +
      (o.eager ? '' : ' loading="lazy"') + ' decoding="async"' +
      (o.priority ? ' fetchpriority="' + o.priority + '"' : '') +
      (o.cls ? ' class="' + o.cls + '"' : '') + (o.attrs || '') + ' />';
  }

  /* Con dấu son chữ Song Hỷ 囍 — vẽ bằng hình khối (không phụ thuộc phông chữ Hán trên máy khách) */
  var R = [
    [8, 6, 104, 7], [28.5, 1, 7, 25], [84.5, 1, 7, 25], [16, 19, 32, 7], [72, 19, 32, 7],
    [14, 30, 36, 7], [14, 43, 36, 7], [14, 30, 7, 20], [43, 30, 7, 20],
    [70, 30, 36, 7], [70, 43, 36, 7], [70, 30, 7, 20], [99, 30, 7, 20],
    [20, 52, 6, 6], [38, 52, 6, 6], [76, 52, 6, 6], [94, 52, 6, 6],
    [8, 60, 104, 7],
    [14, 71, 36, 7], [14, 88, 36, 7], [14, 71, 7, 24], [43, 71, 7, 24],
    [70, 71, 36, 7], [70, 88, 36, 7], [70, 71, 7, 24], [99, 71, 7, 24]
  ];
  var GLYPH = R.map(function (r) { return 'M' + r[0] + ' ' + r[1] + 'h' + r[2] + 'v' + r[3] + 'h' + (-r[2]) + 'z'; }).join('');
  function sealSvg(cls) {
    return '<svg viewBox="0 0 100 100" class="seal ' + (cls || '') + '" aria-hidden="true" focusable="false">' +
      '<rect class="seal-bg" x="4" y="4" width="92" height="92" rx="13" filter="url(#seal-ink)" />' +
      '<g class="seal-fg" filter="url(#seal-edge)">' +
      '<rect x="11" y="11" width="78" height="78" rx="8" fill="none" stroke-width="2.2" />' +
      '<path transform="translate(14 21.2) scale(.6)" d="' + GLYPH + '" /></g></svg>';
  }

  function sectionTitle(text, cls) {
    return '<h2 class="sec-title' + (cls ? ' ' + cls : '') + '">' + esc(text) + '</h2>';
  }

  /* "Đình Kết & Minh Nguyệt" theo thứ tự của thiệp (bên chủ tiệc đứng trước) */
  function namesHtml(ctx, ampCls) {
    return esc(ctx.first.shortName) + ' <span class="amp' + (ampCls ? ' ' + ampCls : '') + '">&amp;</span> ' + esc(ctx.second.shortName);
  }
  function namesText(ctx) { return ctx.first.shortName + ' & ' + ctx.second.shortName; }

  W.SIZES = SIZES;
  W.imgTag = imgTag;
  W.sealSvg = sealSvg;
  W.sectionTitle = sectionTitle;
  W.namesHtml = namesHtml;
  W.namesText = namesText;
})(window.Wedding = window.Wedding || {});
