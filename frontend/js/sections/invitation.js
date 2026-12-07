/* Khối 2: THƯ MỜI — phụ huynh hai bên, lời báo hỷ, ảnh chú rể & cô dâu, lời mời */
(function (W) {
  'use strict';
  var cfg = W.cfg, esc = W.esc, FAMILY_LABEL = W.FAMILY_LABEL, PERSON_LABEL = W.PERSON_LABEL, imgTag = W.imgTag, SIZES = W.SIZES, sectionTitle = W.sectionTitle;

  function renderInvitation(ctx) {
    var inv = cfg.invitation || {};
    var parents = cfg.parents || {};
    var portraits = cfg.portraits || {};
    var family = function (k) {
      var p = parents[k] || {};
      return '<div class="family" data-family="' + k + '">' +
        '<p class="label">' + FAMILY_LABEL[k] + '</p>' +
        (p.father ? '<p class="family-name">' + esc(p.father) + '</p>' : '') +
        (p.mother ? '<p class="family-name">' + esc(p.mother) + '</p>' : '') +
        (p.address ? '<p class="family-addr">' + esc(p.address) + '</p>' : '') +
        '</div>';
    };
    var person = function (k) {
      var p = cfg[k] || {};
      var ph = portraits[k] || {};
      return '<figure class="person" data-person="' + k + '">' +
        (ph.image ? '<div class="ph person-ph">' + imgTag({ src: ph.image, srcset: ph.srcset, sizes: SIZES.portrait, alt: PERSON_LABEL[k] + ' ' + (p.fullName || p.shortName), w: ph.width, h: ph.height }) + '</div>' : '') +
        '<figcaption><span class="label">' + PERSON_LABEL[k] + '</span>' +
        '<span class="person-name">' + esc(p.fullName || p.shortName) + '</span>' +
        (p.role ? '<span class="person-role">' + esc(p.role) + '</span>' : '') +
        '</figcaption></figure>';
    };
    return '<section id="invitation" class="sec">' + sectionTitle('Thư mời') +
      '<div class="families">' + ctx.type.parentOrder.map(family).join('') + '</div>' +
      (inv.announcement ? '<p class="announce">' + esc(inv.announcement) + '</p>' : '') +
      '<div class="couple">' + person(ctx.type.nameOrder[0]) + person(ctx.type.nameOrder[1]) + '</div>' +
      (inv.message ? '<p class="lede">' + esc(inv.message) + '</p>' : '') +
      '</section>';
  }

  W.renderInvitation = renderInvitation;
})(window.Wedding = window.Wedding || {});
