/* Khối 4: ĐỊA ĐIỂM & GIỜ */
(function (W) {
  'use strict';
  var esc = W.esc, safeUrl = W.safeUrl, parseYMD = W.parseYMD, dotDate = W.dotDate, WEEKDAYS = W.WEEKDAYS, EVENT_LABEL = W.EVENT_LABEL, sectionTitle = W.sectionTitle;

  function renderVenue(ctx) {
    var ev = ctx.event;
    var p = parseYMD(ev.date);
    var map = safeUrl(ev.mapUrl);
    var time = function (label, val) {
      return val ? '<div class="time"><p class="label">' + label + '</p><p class="time-val">' + esc(val) + '</p></div>' : '';
    };
    return '<section id="venue" class="sec">' + sectionTitle('Địa điểm') +
      '<p class="venue-kicker">' + esc(ev.title || EVENT_LABEL[ev.key]) + '</p>' +
      '<p class="venue-date">' + WEEKDAYS[p.wd] + ', ' + esc(dotDate(ev.date)) + '</p>' +
      // Đón khách và khai tiệc cùng giờ (vd tiệc Nhà Gái chỉ có 1 mốc) → gộp 1 ô cho khỏi lặp
      '<div class="times">' + (ev.partyTime && ev.partyTime !== ev.guestTime ? time('Đón khách', ev.guestTime) + time('Khai tiệc', ev.partyTime) : time('Đón khách & khai tiệc', ev.guestTime)) + '</div>' +
      '<h3 class="venue-name">' + esc(ev.venue || '') + '</h3>' +
      (ev.hall ? '<p class="venue-hall">' + esc(ev.hall) + '</p>' : '') +
      (ev.address ? '<p class="venue-addr">' + esc(ev.address) + '</p>' : '') +
      (map ? '<a href="' + esc(map) + '" target="_blank" rel="noopener noreferrer" class="btn btn-solid mt-7"><i data-lucide="map-pin" class="h-[18px] w-[18px]"></i>Chỉ đường Google Maps</a>' : '') +
      '</section>';
  }

  W.renderVenue = renderVenue;
})(window.Wedding = window.Wedding || {});
