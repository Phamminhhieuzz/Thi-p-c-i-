/* Sổ lưu bút: gửi lời chúc qua W.api khi có apiEndpoint (hiện ngay, không cần duyệt), ngược lại lưu localStorage (chế độ demo) */
(function (W) {
  'use strict';
  var cfg = W.cfg, $ = W.$, esc = W.esc, pad = W.pad, wishStore = W.wishStore, api = W.api, toast = W.toast;

  var PAGE = 6; // số lời chúc hiện sẵn; còn lại bấm "Xem thêm"

  function timeAgo(iso) {
    var t = new Date(iso).getTime();
    if (!t) return '';
    var s = Math.max(0, (Date.now() - t) / 1000);
    if (s < 60) return 'vừa xong';
    if (s < 3600) return Math.floor(s / 60) + ' phút trước';
    if (s < 86400) return Math.floor(s / 3600) + ' giờ trước';
    if (s < 604800) return Math.floor(s / 86400) + ' ngày trước';
    var d = new Date(t);
    return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear();
  }

  function initGuestbook() {
    var form = $('#wish-form');
    var site = api.siteKey(cfg);
    var wishes = wishStore('wedding-card:' + site + ':wishes');
    var endpoint = api.resolveEndpoint(cfg.apiEndpoint);
    var list = $('#wish-list'), empty = $('#wish-empty'), count = $('#wish-count'), more = $('#wish-more');
    var nameEl = $('#f-name'), msgEl = $('#f-message');
    var shown = [], expanded = false, newest = null;

    var wishHtml = function (w) {
      return '<li class="wish' + (w === newest ? ' wish-new' : '') + '">' +
        '<p class="wish-msg">' + esc(w.message) + '</p>' +
        '<p class="wish-meta"><span class="wish-name">' + esc(String(w.name || 'Khách mời')) + '</span>' +
        '<span class="wish-time">' + esc(timeAgo(w.createdAt)) + '</span></p></li>';
    };
    var draw = function () {
      var visible = expanded ? shown : shown.slice(0, PAGE);
      list.innerHTML = visible.map(wishHtml).join('');
      count.textContent = shown.length;
      empty.hidden = shown.length > 0;
      list.hidden = shown.length === 0;
      more.hidden = shown.length <= PAGE;
      more.textContent = expanded ? 'Thu gọn' : 'Xem thêm ' + (shown.length - PAGE) + ' lời chúc';
    };
    var byNewest = function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); };
    var keyOf = function (w) { return String(w.name) + '|' + String(w.createdAt); };
    more.addEventListener('click', function () { expanded = !expanded; draw(); });

    // Tải lời chúc: từ apiEndpoint (nếu có) + bản lưu trên máy người gửi (để họ thấy ngay lời mình vừa gửi)
    var local = wishes.all().filter(function (w) { return w && w.message; });
    shown = local.slice().sort(byNewest);
    draw();
    if (!endpoint) {
      console.info('[Thiệp cưới] apiEndpoint đang để trống → chế độ demo: lời chúc chỉ lưu trong trình duyệt của người gửi (localStorage).');
    } else {
      api.fetchWishes(endpoint, site)
        .then(function (remote) {
          var seen = {};
          remote.forEach(function (w) { seen[keyOf(w)] = 1; });
          shown = remote.concat(local.filter(function (w) { return !seen[keyOf(w)]; }))
            .filter(function (w) { return w && w.message; }).sort(byNewest);
          draw();
        })
        .catch(function (err) { console.warn('[Thiệp cưới] Không tải được lời chúc từ apiEndpoint → hiển thị bản lưu trên máy:', err && err.message); });
    }

    var clearError = function (el, key) { el.classList.remove('is-invalid'); $('[data-error="' + key + '"]', form).hidden = true; };
    nameEl.addEventListener('input', function () { clearError(nameEl, 'name'); });
    msgEl.addEventListener('input', function () { clearError(msgEl, 'message'); });

    var setLoading = function (on) {
      var btn = $('#wish-submit');
      btn.disabled = on;
      $('[data-state="idle"]', btn).classList.toggle('hidden', on);
      $('[data-state="loading"]', btn).classList.toggle('hidden', !on);
      $('[data-state="loading"]', btn).classList.toggle('inline-flex', on);
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if ($('#wish-submit').disabled) return;
      var name = nameEl.value.trim(), message = msgEl.value.trim();
      var invalid = null;
      if (!name) { nameEl.classList.add('is-invalid'); $('[data-error="name"]', form).hidden = false; invalid = nameEl; }
      if (!message) { msgEl.classList.add('is-invalid'); $('[data-error="message"]', form).hidden = false; invalid = invalid || msgEl; }
      if (invalid) { invalid.focus(); toast('Bạn điền đủ tên và lời chúc nhé', 'error'); return; }

      var payload = { site: site, name: name, message: message };
      setLoading(true);
      var send = endpoint ? api.submitWish(endpoint, payload) : Promise.resolve(null);
      send.then(function (saved) {
        var w = { name: name, message: message, createdAt: (saved && saved.createdAt) || new Date().toISOString() }; // giờ của server để không trùng khi tải lại
        wishes.add(w);
        newest = w;
        shown = [w].concat(shown);
        draw();
        form.reset();
        toast('Cảm ơn ' + name + '! Lời chúc đã vào sổ lưu bút.');
      }).catch(function (err) {
        console.error('[Thiệp cưới] Gửi lời chúc thất bại:', err);
        toast(err && /429/.test(err.message) ? 'Bạn gửi nhiều quá, thử lại sau ít phút nhé' : 'Gửi chưa được, bạn thử lại giúp mình nhé', 'error');
      }).then(function () { setLoading(false); });
    });
  }

  W.initGuestbook = initGuestbook;
})(window.Wedding = window.Wedding || {});
