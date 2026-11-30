/* Luật riêng theo loại thiệp: groom (Nhà Trai) · bride (Nhà Gái) · both (chung) */
(function (W) {
  'use strict';

  var TYPES = {
    groom: { ceremony: 'Lễ Thành Hôn', nameOrder: ['groom', 'bride'], parentOrder: ['groom', 'bride'], events: ['groom'], gifts: ['groom'], side: 'Nhà Trai' },
    bride: { ceremony: 'Lễ Vu Quy', nameOrder: ['bride', 'groom'], parentOrder: ['bride', 'groom'], events: ['bride'], gifts: ['bride'], side: 'Nhà Gái' },
    both: { ceremony: 'Lễ Thành Hôn & Lễ Vu Quy', nameOrder: ['groom', 'bride'], parentOrder: ['groom', 'bride'], events: ['groom', 'bride'], gifts: ['groom', 'bride'], side: null }
  };
  var FAMILY_LABEL = { groom: 'Nhà Trai', bride: 'Nhà Gái' };
  var PERSON_LABEL = { groom: 'Chú rể', bride: 'Cô dâu' };
  var EVENT_TAB = { groom: 'Tiệc Nhà Trai', bride: 'Tiệc Nhà Gái' };
  var GIFT_TAB = { groom: 'Mừng Chú Rể', bride: 'Mừng Cô Dâu' };
  var RSVP_SIDES = ['Khách Nhà Trai', 'Khách Nhà Gái', 'Bạn chung'];

  W.TYPES = TYPES;
  W.FAMILY_LABEL = FAMILY_LABEL;
  W.PERSON_LABEL = PERSON_LABEL;
  W.EVENT_TAB = EVENT_TAB;
  W.GIFT_TAB = GIFT_TAB;
  W.RSVP_SIDES = RSVP_SIDES;
})(window.Wedding = window.Wedding || {});
