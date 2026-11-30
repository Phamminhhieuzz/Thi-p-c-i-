/* Client gọi backend: GET /wishes, POST /rsvps, POST /gifts. Để apiEndpoint trống → chế độ demo (chỉ lưu localStorage). */
(function (W) {
  'use strict';
  var slug = W.slug;

  /* Khoá nhận diện 1 thiệp (dùng cho localStorage và cột "site" ở backend), vd "both:nguyen-minh-khoi-tran-ngoc-han" */
  function siteKey(cfg) {
    return cfg.invitationType + ':' + slug(cfg.groom.shortName) + '-' + slug(cfg.bride.shortName);
  }

  /* apiEndpoint hợp lệ: "https://host/api" hoặc "/api" (cùng origin với backend). Trả '' nếu không dùng được. */
  function resolveEndpoint(raw) {
    var s = String(raw || '').trim().replace(/\/+$/, '');
    if (!s) return '';
    if (s.charAt(0) === '/' && location.protocol === 'file:') {
      console.info('[Thiệp cưới] apiEndpoint "' + s + '" là đường dẫn tương đối nhưng trang đang mở bằng file:// → chế độ demo. Hãy mở qua backend (npm start) hoặc dùng link http(s)://… đầy đủ.');
      return '';
    }
    return s;
  }

  function parse(res) {
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  }

  function fetchWishes(endpoint, site) {
    return fetch(endpoint + '/wishes?site=' + encodeURIComponent(site)).then(parse).then(function (data) {
      return Array.isArray(data) ? data : ((data && data.wishes) || []);
    });
  }

  function submitRsvp(endpoint, payload) {
    return fetch(endpoint + '/rsvps', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(parse);
  }

  /* Khách báo "đã chuyển khoản mừng cưới" (tự khai) → admin xem ở mục Mừng cưới */
  function submitGift(endpoint, payload) {
    return fetch(endpoint + '/gifts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(parse);
  }

  W.api = { siteKey: siteKey, resolveEndpoint: resolveEndpoint, fetchWishes: fetchWishes, submitRsvp: submitRsvp, submitGift: submitGift };
})(window.Wedding = window.Wedding || {});
