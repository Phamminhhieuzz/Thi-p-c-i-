/* Client gọi backend sổ lưu bút: GET /wishes, POST /wishes. Để apiEndpoint trống → chế độ demo (chỉ lưu localStorage). */
(function (W) {
  'use strict';
  var slug = W.slug;

  /* Khoá nhận diện 1 thiệp (dùng cho localStorage và cột "site" ở backend), vd "groom:dinh-ket-minh-nguyet" */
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

  /* Gửi lời chúc { site, name, message } → hiện ngay trong sổ (không cần duyệt) */
  function submitWish(endpoint, payload) {
    return fetch(endpoint + '/wishes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(parse);
  }

  W.api = { siteKey: siteKey, resolveEndpoint: resolveEndpoint, fetchWishes: fetchWishes, submitWish: submitWish };
})(window.Wedding = window.Wedding || {});
