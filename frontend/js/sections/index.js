/* Dựng toàn bộ trang theo thứ tự 9 khối */
(function (W) {
  'use strict';
  var $ = W.$, renderHero = W.renderHero, renderInvitation = W.renderInvitation, renderCalendar = W.renderCalendar, renderVenue = W.renderVenue, renderSchedule = W.renderSchedule, renderAlbum = W.renderAlbum, renderRsvp = W.renderRsvp, renderGiftSection = W.renderGiftSection, renderFooter = W.renderFooter, fillCover = W.fillCover, fillGiftModal = W.fillGiftModal;

  function renderAll(ctx) {
    document.title = (ctx.isBoth ? ctx.people.groom.shortName + ' & ' + ctx.people.bride.shortName : ctx.first.shortName + ' & ' + ctx.second.shortName) + ' — ' + ctx.ceremony;
    $('#main').innerHTML = [
      renderHero(ctx), renderInvitation(ctx), renderCalendar(ctx), renderVenue(ctx), renderSchedule(),
      renderAlbum(ctx), renderRsvp(ctx), renderGiftSection(), renderFooter(ctx)
    ].join('');
    fillCover(ctx);
    fillGiftModal(ctx);
  }

  W.renderAll = renderAll;
})(window.Wedding = window.Wedding || {});
