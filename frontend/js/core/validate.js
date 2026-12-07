/* Kiểm tra file config của thiệp — sai ở đâu báo rõ ở đó (không âm thầm bỏ qua) */
(function (W) {
  'use strict';
  var TYPES = W.TYPES, PERSON_LABEL = W.PERSON_LABEL, EVENT_LABEL = W.EVENT_LABEL, GIFT_LABEL = W.GIFT_LABEL, parseYMD = W.parseYMD, safeUrl = W.safeUrl, safeSrc = W.safeSrc, safeSrcset = W.safeSrcset, $ = W.$, esc = W.esc;

  function checkImage(errs, label, o) {
    if (!o || !o.image) return;
    if (!safeSrc(o.image)) errs.push(label + '.image phải là link https://… hoặc đường dẫn ảnh trong thư mục web (vd "images/ten-anh.jpg").');
    if (o.srcset && !safeSrcset(o.srcset)) errs.push(label + '.srcset sai dạng — cần "anh-640.jpg 640w, anh-1080.jpg 1080w".');
  }

  function validateConfig(c) {
    var errs = [];
    if (!c || typeof c !== 'object') return ['Không đọc được window.WEDDING_CONFIG — kiểm tra file config có đúng cú pháp không.'];
    var type = TYPES[c.invitationType];
    if (!type) errs.push('invitationType phải là "groom" hoặc "bride" (đang là: ' + JSON.stringify(c.invitationType) + ').');
    ['groom', 'bride'].forEach(function (k) {
      if (!c[k] || !c[k].shortName) errs.push('Thiếu ' + k + '.shortName (tên gọi của ' + PERSON_LABEL[k].toLowerCase() + ').');
    });
    if (type) {
      type.events.forEach(function (k) {
        var ev = c.events && c.events[k];
        if (!ev) { errs.push('Thiếu events.' + k + ' (' + EVENT_LABEL[k] + ').'); return; }
        if (!parseYMD(ev.date).valid) errs.push('events.' + k + '.date phải là ngày hợp lệ dạng "YYYY-MM-DD" (đang là: ' + JSON.stringify(ev.date) + ').');
        if (!/^\d{2}:\d{2}$/.test(String(ev.guestTime || ''))) errs.push('events.' + k + '.guestTime phải dạng "HH:MM" (đang là: ' + JSON.stringify(ev.guestTime) + ').');
        if (ev.mapUrl && !safeUrl(ev.mapUrl)) errs.push('events.' + k + '.mapUrl phải bắt đầu bằng http:// hoặc https://');
      });
      type.gifts.forEach(function (k) {
        var g = c.gifts && c.gifts[k];
        if (!g || !g.bankId || !g.accountNo) errs.push('Thiếu gifts.' + k + '.bankId / accountNo (tài khoản ' + GIFT_LABEL[k].toLowerCase() + ').');
      });
    }
    checkImage(errs, 'cover', c.cover);
    checkImage(errs, 'hero', c.hero);
    checkImage(errs, 'footer', c.footer);
    ['groom', 'bride'].forEach(function (k) { checkImage(errs, 'portraits.' + k, c.portraits && c.portraits[k]); });
    (Array.isArray(c.gallery) ? c.gallery : []).forEach(function (g, i) {
      if (!g || !safeSrc(g.src)) errs.push('gallery[' + i + '].src phải là link https://… hoặc đường dẫn ảnh trong thư mục web.');
      else if (g.srcset && !safeSrcset(g.srcset)) errs.push('gallery[' + i + '].srcset sai dạng — cần "anh-640.jpg 640w, anh-1080.jpg 1080w".');
    });
    if (c.timezone && !/^[+-]\d{2}:\d{2}$/.test(c.timezone)) errs.push('timezone phải dạng "+07:00".');
    if (c.apiEndpoint && !/^(https?:\/\/|\/(?!\/))/i.test(String(c.apiEndpoint).trim())) errs.push('apiEndpoint phải là link https://…, đường dẫn bắt đầu bằng "/" (vd "/api") hoặc để trống "".');
    return errs;
  }

  function showFatal(title, errs) {
    var cover = $('#cover'); if (cover) cover.parentNode.removeChild(cover);
    document.documentElement.classList.remove('is-locked');
    $('#main').innerHTML =
      '<div class="m-5 border border-red-300 bg-red-50 p-5 text-[14px] leading-6 text-red-800">' +
      '<p class="font-semibold">⚠ ' + esc(title) + '</p>' +
      '<ul class="mt-2 list-disc space-y-1 pl-5">' + errs.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul></div>';
    console.error('[Thiệp cưới] ' + title + ':', errs);
  }

  W.validateConfig = validateConfig;
  W.showFatal = showFatal;
})(window.Wedding = window.Wedding || {});
