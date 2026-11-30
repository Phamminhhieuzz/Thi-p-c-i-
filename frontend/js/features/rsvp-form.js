/* Form RSVP + sổ lưu bút (gửi qua W.api khi có apiEndpoint, ngược lại lưu localStorage) */
(function (W) {
  'use strict';
  var cfg = W.cfg, $ = W.$, esc = W.esc, pad = W.pad, wishStore = W.wishStore, api = W.api, toast = W.toast;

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

  function initRsvp(ctx) {
    var form = $('#rsvp-form');
    var site = api.siteKey(cfg);
    var base = 'wedding-card:' + site;
    var wishes = wishStore(base + ':wishes');
    var rsvps = wishStore(base + ':rsvps');
    var endpoint = api.resolveEndpoint(cfg.apiEndpoint);
    var list = $('#wish-list'), empty = $('#wish-empty'), count = $('#wish-count');
    var guestsWrap = $('[data-guests-wrap]', form);
    var shown = [];

    var wishHtml = function (w, isNew) {
      var name = String(w.name || 'Khách mời');
      return '<li class="' + (isNew ? 'wish-new ' : '') + 'flex gap-3 rounded-2xl border border-gold/10 bg-card p-4 shadow-soft">' +
        '<span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-soft font-serif text-lg text-gold">' + esc(name.trim().charAt(0).toUpperCase()) + '</span>' +
        '<div class="min-w-0 flex-1"><div class="flex flex-wrap items-center gap-x-2 gap-y-1">' +
        '<p class="max-w-full truncate font-medium text-ink">' + esc(name) + '</p>' +
        (ctx.isBoth && w.side ? '<span class="rounded-full bg-soft px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-gold">' + esc(w.side) + '</span>' : '') +
        '<span class="ml-auto text-[11px] text-muted">' + esc(timeAgo(w.createdAt)) + '</span></div>' +
        '<p class="mt-1.5 whitespace-pre-line break-words text-[13.5px] leading-6 text-ink/80">' + esc(w.message) + '</p></div></li>';
    };
    var renderWishes = function (arr, newest) {
      shown = arr;
      list.innerHTML = arr.map(function (w) { return wishHtml(w, w === newest); }).join('');
      count.textContent = arr.length;
      empty.hidden = arr.length > 0;
      list.hidden = arr.length === 0;
    };
    var byNewest = function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); };
    var keyOf = function (w) { return String(w.name) + '|' + String(w.createdAt); };

    // Tải lời chúc: từ apiEndpoint (nếu có) + bản lưu trên máy
    var local = wishes.all().filter(function (w) { return w && w.message; });
    renderWishes(local.slice().sort(byNewest));
    if (!endpoint) {
      console.info('[Thiệp cưới] apiEndpoint đang để trống → chế độ demo: RSVP & lời chúc chỉ lưu trong trình duyệt của người gửi (localStorage).');
    } else {
      api.fetchWishes(endpoint, site)
        .then(function (remote) {
          var seen = {};
          remote.forEach(function (w) { seen[keyOf(w)] = 1; });
          var merged = remote.concat(local.filter(function (w) { return !seen[keyOf(w)]; }))
            .filter(function (w) { return w && w.message; }).sort(byNewest);
          renderWishes(merged);
        })
        .catch(function (err) { console.warn('[Thiệp cưới] Không tải được lời chúc từ apiEndpoint → hiển thị bản lưu trên máy:', err && err.message); });
    }

    form.addEventListener('change', function (e) {
      if (e.target.name === 'attending') guestsWrap.hidden = e.target.value !== 'yes';
      if (e.target.name === 'guestSide') $('[data-error="side"]', form).hidden = true;
    });
    $('#f-name').addEventListener('input', function () { this.classList.remove('is-invalid'); $('[data-error="name"]', form).hidden = true; });

    var setLoading = function (on) {
      var btn = $('#rsvp-submit');
      btn.disabled = on;
      $('[data-state="idle"]', btn).classList.toggle('hidden', on);
      $('[data-state="loading"]', btn).classList.toggle('hidden', !on);
      $('[data-state="loading"]', btn).classList.toggle('inline-flex', on);
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameEl = $('#f-name');
      var name = nameEl.value.trim();
      var message = $('#f-message').value.trim();
      var attending = (form.querySelector('input[name="attending"]:checked') || {}).value !== 'no';
      var sideEl = form.querySelector('input[name="guestSide"]:checked');
      // Thiệp 1 bên: tự gắn ngầm side ("Nhà Trai" / "Nhà Gái"); thiệp chung: bắt buộc khách chọn
      var side = ctx.isBoth ? (sideEl ? sideEl.value : '') : ctx.type.side;

      var invalid = null;
      if (!name) { nameEl.classList.add('is-invalid'); $('[data-error="name"]', form).hidden = false; invalid = invalid || nameEl; }
      if (ctx.isBoth && !side) { $('[data-error="side"]', form).hidden = false; invalid = invalid || form.querySelector('input[name="guestSide"]'); }
      if (invalid) { invalid.focus(); toast('Bạn vui lòng điền đủ thông tin bắt buộc', 'error'); return; }

      var payload = {
        name: name,
        side: side,
        attending: attending,
        guests: attending ? parseInt($('#f-guests').value, 10) || 1 : 0,
        message: message,
        invitationType: cfg.invitationType,
        couple: cfg.groom.shortName + ' & ' + cfg.bride.shortName,
        createdAt: new Date().toISOString(),
        site: site
      };

      setLoading(true);
      var send = endpoint ? api.submitRsvp(endpoint, payload) : Promise.resolve(null);

      send.then(function (saved) {
        if (saved && saved.createdAt) payload.createdAt = saved.createdAt; // dùng giờ của server để không bị trùng lời chúc khi tải lại
        rsvps.add(payload);
        if (!endpoint) console.info('[Thiệp cưới] (demo) Đã lưu RSVP vào localStorage:', payload);
        if (message) {
          var w = { name: name, side: side, message: message, createdAt: payload.createdAt };
          wishes.add(w);
          renderWishes([w].concat(shown), w);
          list.scrollTop = 0;
        }
        form.reset();
        guestsWrap.hidden = false;
        toast(attending ? 'Cảm ơn ' + name + '! Hẹn gặp bạn tại tiệc cưới.' : 'Cảm ơn ' + name + ' đã gửi lời chúc!');
      }).catch(function (err) {
        console.error('[Thiệp cưới] Gửi RSVP thất bại:', err);
        toast('Gửi chưa thành công, bạn vui lòng thử lại', 'error');
      }).then(function () { setLoading(false); });
    });
  }

  W.initRsvp = initRsvp;
})(window.Wedding = window.Wedding || {});
