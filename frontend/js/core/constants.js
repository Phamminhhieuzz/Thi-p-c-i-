/* Luật riêng theo loại thiệp: groom (Nhà Trai) · bride (Nhà Gái) */
(function (W) {
  'use strict';

  var TYPES = {
    groom: { ceremony: 'Lễ Thành Hôn', nameOrder: ['groom', 'bride'], parentOrder: ['groom', 'bride'], events: ['groom'], gifts: ['groom'], side: 'Nhà Trai' },
    bride: { ceremony: 'Lễ Vu Quy', nameOrder: ['bride', 'groom'], parentOrder: ['bride', 'groom'], events: ['bride'], gifts: ['bride'], side: 'Nhà Gái' }
  };
  var FAMILY_LABEL = { groom: 'Nhà Trai', bride: 'Nhà Gái' };
  var PERSON_LABEL = { groom: 'Chú rể', bride: 'Cô dâu' };
  var EVENT_LABEL = { groom: 'Tiệc cưới Nhà Trai', bride: 'Tiệc cưới Nhà Gái' };
  var GIFT_LABEL = { groom: 'Mừng chú rể', bride: 'Mừng cô dâu' };

  W.TYPES = TYPES;
  W.FAMILY_LABEL = FAMILY_LABEL;
  W.PERSON_LABEL = PERSON_LABEL;
  W.EVENT_LABEL = EVENT_LABEL;
  W.GIFT_LABEL = GIFT_LABEL;
})(window.Wedding = window.Wedding || {});
