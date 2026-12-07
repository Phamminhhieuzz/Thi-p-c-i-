/* Dựng toàn bộ trang theo thứ tự 9 khối */
(function (W) {
  'use strict';
  var $ = W.$, namesText = W.namesText, renderHero = W.renderHero, renderInvitation = W.renderInvitation, renderCalendar = W.renderCalendar, renderVenue = W.renderVenue, renderSchedule = W.renderSchedule, renderAlbum = W.renderAlbum, renderGuestbook = W.renderGuestbook, renderGiftSection = W.renderGiftSection, renderFooter = W.renderFooter, fillCover = W.fillCover, fillGiftModal = W.fillGiftModal;

  function renderAll(ctx) {
    document.title = namesText(ctx) + ' — ' + ctx.ceremony;
    $('#main').innerHTML = [
      renderHero(ctx), renderInvitation(ctx), renderCalendar(ctx), renderVenue(ctx), renderSchedule(),
      renderAlbum(ctx), renderGuestbook(ctx), renderGiftSection(ctx), renderFooter(ctx)
    ].join('');
    fillCover(ctx);
    fillGiftModal(ctx);
  }

  W.renderAll = renderAll;
})(window.Wedding = window.Wedding || {});
