/* Khối 3: NGÀY VUI — ngày lớn có đóng dấu son, ngày âm lịch, đếm ngược tới giờ đón khách (phần khung HTML) */
(function (W) {
  'use strict';
  var esc = W.esc, pad = W.pad, parseYMD = W.parseYMD, WEEKDAYS = W.WEEKDAYS, sealSvg = W.sealSvg, sectionTitle = W.sectionTitle;

  function renderCalendar(ctx) {
    var ev = ctx.event;
    var p = parseYMD(ev.date);
    var unit = function (key, label) {
      return '<div class="cd-unit"><span data-cd="' + key + '" class="cd-num">00</span><span class="cd-label">' + label + '</span></div>';
    };
    return '<section id="calendar" class="band sec">' + sectionTitle('Ngày vui') +
      '<div class="bigdate">' +
      '<p class="bigdate-wd">' + WEEKDAYS[p.wd] + '</p>' +
      '<p class="bigdate-day"><span>' + pad(p.d) + '</span>' + sealSvg('bigdate-seal') + '</p>' +
      '<p class="bigdate-my">tháng ' + p.m + ', ' + p.y + '</p>' +
      (ev.lunarDate ? '<p class="bigdate-lunar">' + esc(ev.lunarDate) + '</p>' : '') +
      '</div>' +
      '<div class="cd-wrap">' +
      '<p id="cd-label" class="cd-title">Còn lại tới giờ đón khách</p>' +
      '<div id="countdown" class="countdown">' + unit('d', 'ngày') + unit('h', 'giờ') + unit('m', 'phút') + unit('s', 'giây') + '</div>' +
      '<p id="cd-done" class="cd-done" hidden></p></div>' +
      '</section>';
  }

  W.renderCalendar = renderCalendar;
})(window.Wedding = window.Wedding || {});
