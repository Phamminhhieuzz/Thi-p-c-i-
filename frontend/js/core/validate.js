/* Kiểm tra config.js — sai ở đâu báo rõ ở đó (không âm thầm bỏ qua) */
(function (W) {
  'use strict';
  var TYPES = W.TYPES, PERSON_LABEL = W.PERSON_LABEL, EVENT_TAB = W.EVENT_TAB, GIFT_TAB = W.GIFT_TAB, parseYMD = W.parseYMD, safeUrl = W.safeUrl, $ = W.$, esc = W.esc;

  function validateConfig(c) {
    var errs = [];
    if (!c || typeof c !== 'object') return ['Không đọc được window.WEDDING_CONFIG — kiểm tra file config.js có nằm cùng thư mục và đúng cú pháp không.'];
    var type = TYPES[c.invitationType];
    if (!type) errs.push('invitationType phải là "groom", "bride" hoặc "both" (đang là: ' + JSON.stringify(c.invitationType) + ').');
    ['groom', 'bride'].forEach(function (k) {
      if (!c[k] || !c[k].shortName) errs.push('Thiếu ' + k + '.shortName (tên gọi của ' + PERSON_LABEL[k].toLowerCase() + ').');
    });
    if (type) {
      type.events.forEach(function (k) {
        var ev = c.events && c.events[k];
        if (!ev) { errs.push('Thiếu events.' + k + ' (' + EVENT_TAB[k] + ').'); return; }
        if (!parseYMD(ev.date).valid) errs.push('events.' + k + '.date phải là ngày hợp lệ dạng "YYYY-MM-DD" (đang là: ' + JSON.stringify(ev.date) + ').');
        if (!/^\d{2}:\d{2}$/.test(String(ev.guestTime || ''))) errs.push('events.' + k + '.guestTime phải dạng "HH:MM" (đang là: ' + JSON.stringify(ev.guestTime) + ').');
        if (ev.mapUrl && !safeUrl(ev.mapUrl)) errs.push('events.' + k + '.mapUrl phải bắt đầu bằng http:// hoặc https://');
      });
      type.gifts.forEach(function (k) {
        var g = c.gifts && c.gifts[k];
        if (!g || !g.bankId || !g.accountNo) errs.push('Thiếu gifts.' + k + '.bankId / accountNo (tài khoản ' + GIFT_TAB[k] + ').');
      });
    }
    if (c.timezone && !/^[+-]\d{2}:\d{2}$/.test(c.timezone)) errs.push('timezone phải dạng "+07:00".');
    if (c.apiEndpoint && !/^(https?:\/\/|\/(?!\/))/i.test(String(c.apiEndpoint).trim())) errs.push('apiEndpoint phải là link https://…, đường dẫn bắt đầu bằng "/" (vd "/api") hoặc để trống "".');
    return errs;
  }

  function showFatal(title, errs) {
    var cover = $('#cover'); if (cover) cover.parentNode.removeChild(cover);
    document.documentElement.classList.remove('is-locked');
    $('#main').innerHTML =
      '<div class="m-5 rounded-2xl border border-red-300 bg-red-50 p-5 text-[14px] leading-6 text-red-800">' +
      '<p class="font-semibold">⚠ ' + esc(title) + '</p>' +
      '<ul class="mt-2 list-disc space-y-1 pl-5">' + errs.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul></div>';
    console.error('[Thiệp cưới] ' + title + ':', errs);
  }

  W.validateConfig = validateConfig;
  W.showFatal = showFatal;
})(window.Wedding = window.Wedding || {});
