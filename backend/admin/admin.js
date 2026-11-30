(function () {
  'use strict';

  var API = '/api/admin';
  var STORE_KEY = 'wedding-admin-key'; // sessionStorage: tự xoá khi đóng tab; không bao giờ đưa vào địa chỉ trang
  var TYPE_LABEL = { both: 'Thiệp chung', groom: 'Nhà Trai', bride: 'Nhà Gái' };
  var ALL = '*';          // giá trị ô lọc "Tất cả" của Bên
  var NO_SIDE = '__none__'; // giá trị ô lọc cho lượt phản hồi không ghi bên (side rỗng)
  var state = { key: '', rows: [], gifts: [], site: '' };
  var RECIPIENT_LABEL = { groom: 'Chú rể', bride: 'Cô dâu' };

  var $ = function (id) { return document.getElementById(id); };
  var el = {
    login: $('login'), app: $('app'), form: $('login-form'), key: $('key'), loginBtn: $('login-btn'), loginMsg: $('login-msg'),
    status: $('status'), updated: $('updated'), refresh: $('refresh-btn'), csv: $('csv-btn'), logout: $('logout-btn'),
    stResponses: $('st-responses'), stAttending: $('st-attending'), stGuests: $('st-guests'), stAbsent: $('st-absent'), stPending: $('st-pending'),
    sideBody: document.querySelector('#side-table tbody'), body: document.querySelector('#rsvp-table tbody'),
    fSite: $('f-site'), fSide: $('f-side'), fAtt: $('f-att'), fWish: $('f-wish'), fQ: $('f-q'), count: $('count'), empty: $('empty'),
    tabRsvp: $('tab-rsvp'), tabGifts: $('tab-gifts'), viewRsvp: $('view-rsvp'), viewGifts: $('view-gifts'), badge: $('gift-badge'),
    sgCount: $('sg-count'), sgSum: $('sg-sum'), sgSumLbl: $('sg-sum-lbl'), sgOk: $('sg-ok'), sgWait: $('sg-wait'),
    gSite: $('g-site'), gRec: $('g-rec'), gRc: $('g-rc'), gQ: $('g-q'), gCount: $('g-count'), gEmpty: $('g-empty'),
    gBody: document.querySelector('#gift-table tbody'), gPrint: $('g-print-btn'), gCsv: $('g-csv-btn'), printMeta: $('print-meta')
  };

  /* ---------- tiện ích ---------- */
  function store(key) { try { if (key) sessionStorage.setItem(STORE_KEY, key); else sessionStorage.removeItem(STORE_KEY); } catch (e) { /* trình duyệt chặn lưu trữ: bỏ qua */ } }
  function stored() { try { return sessionStorage.getItem(STORE_KEY) || ''; } catch (e) { return ''; } }
  function show(node, on) { node.hidden = !on; }
  function say(node, text, isErr) { node.textContent = text || ''; node.classList.toggle('err', !!isErr); show(node, !!text); }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd'); } // tìm không phân biệt dấu
  function fmtTime(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return String(iso);
    return d.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }
  function make(tag, text, cls) { var n = document.createElement(tag); if (text !== undefined && text !== null) n.textContent = text; if (cls) n.className = cls; return n; }
  function cell(tr, text, opts) {
    var td = make('td', text, opts && opts.cls);
    if (opts && opts.label) td.setAttribute('data-label', opts.label);
    tr.appendChild(td);
    return td;
  }
  function siteLabel(site, rows) {
    var type = site.split(':')[0];
    var couple = '';
    for (var i = 0; i < rows.length; i += 1) { if (rows[i].site === site && rows[i].couple) { couple = rows[i].couple; break; } }
    return (TYPE_LABEL[type] || type) + (couple ? ' — ' + couple : ' — ' + site.slice(type.length + 1));
  }

  /* ---------- gọi API ---------- */
  function call(path, opts) {
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, 60000) : null; // Render gói free ngủ → lần đầu có thể chờ ~50 giây
    var headers = { 'X-Admin-Key': state.key };
    if (opts && opts.body) headers['Content-Type'] = 'application/json';
    return fetch(API + path, { method: (opts && opts.method) || 'GET', headers: headers, body: opts && opts.body, cache: 'no-store', signal: ctl ? ctl.signal : undefined })
      .finally(function () { if (timer) clearTimeout(timer); });
  }
  function explain(res) {
    if (res.status === 401) return 'Sai khoá quản trị.';
    if (res.status === 503) return 'Máy chủ chưa đặt ADMIN_KEY nên trang quản trị đang tắt.';
    return 'Máy chủ báo lỗi ' + res.status + '. Thử lại sau ít phút.';
  }
  function netError(err) {
    return err && err.name === 'AbortError' ? 'Máy chủ không phản hồi sau 60 giây. Thử lại.' : 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.';
  }

  function load() {
    el.refresh.disabled = true;
    say(el.status, 'Đang tải… (nếu máy chủ đang ngủ có thể mất khoảng 1 phút)');
    return Promise.all([getJson('/rsvps'), getJson('/gifts')]).then(function (both) {
      var data = both[0], gdata = both[1];
      state.rows = (data.rsvps || []).map(function (r) {
        return { id: r.id, site: r.site, couple: r.couple || '', name: r.name, side: r.side || '', attending: !!r.attending, guests: Number(r.guests) || 0, message: r.message || '', approved: !!r.approved, createdAt: r.createdAt };
      });
      state.gifts = (gdata.gifts || []).map(function (g) {
        return { id: g.id, site: g.site, couple: g.couple || '', recipient: g.recipient, name: g.name, amount: g.amount === null || g.amount === undefined ? null : Number(g.amount), message: g.message || '', reconciled: !!g.reconciled, createdAt: g.createdAt };
      });
      el.updated.textContent = 'Cập nhật ' + new Date().toLocaleTimeString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
      say(el.status, '');
      buildFilters();
      render();
      buildGiftFilters();
      renderGifts();
    }).finally(function () { el.refresh.disabled = false; });
  }
  function getJson(path) {
    return call(path).then(function (res) {
      if (!res.ok) { var e = new Error(explain(res)); e.status = res.status; throw e; }
      return res.json();
    });
  }

  /* ---------- bộ lọc ---------- */
  function fill(select, options, keep) {
    select.textContent = '';
    options.forEach(function (o) { var op = make('option', o.label); op.value = o.value; select.appendChild(op); });
    select.value = options.some(function (o) { return o.value === keep; }) ? keep : options[0].value;
  }
  function buildFilters() {
    var sites = [], sides = [];
    state.rows.forEach(function (r) {
      if (sites.indexOf(r.site) < 0) sites.push(r.site);
      var s = r.side || '';
      if (sides.indexOf(s) < 0) sides.push(s);
    });
    sites.sort(); sides.sort();
    fill(el.fSite, [{ value: '', label: 'Tất cả thiệp' }].concat(sites.map(function (s) { return { value: s, label: siteLabel(s, state.rows) }; })), el.fSite.value);
    fill(el.fSide, [{ value: ALL, label: 'Tất cả' }].concat(sides.map(function (s) { return { value: s || NO_SIDE, label: s || '(không ghi)' }; })), el.fSide.value);
  }
  /* Trạng thái lời chúc của 1 dòng: 'none' (không viết gì) · 'pending' (chờ duyệt) · 'approved' (đang hiện trên thiệp) */
  function wishState(r) { return !r.message ? 'none' : (r.approved ? 'approved' : 'pending'); }
  function filtered() {
    var site = el.fSite.value, side = el.fSide.value, att = el.fAtt.value, wish = el.fWish.value, q = norm(el.fQ.value.trim());
    return state.rows.filter(function (r) {
      if (site && r.site !== site) return false;
      if (side !== ALL && (r.side || NO_SIDE) !== side) return false;
      if (att === 'yes' && !r.attending) return false;
      if (att === 'no' && r.attending) return false;
      if (wish && wishState(r) !== wish) return false;
      if (q && norm(r.name + ' ' + r.message).indexOf(q) < 0) return false;
      return true;
    });
  }

  /* ---------- hiển thị ---------- */
  function render() {
    var rows = filtered();
    var attending = rows.filter(function (r) { return r.attending; });
    var guests = attending.reduce(function (t, r) { return t + r.guests; }, 0);
    el.stResponses.textContent = rows.length;
    el.stAttending.textContent = attending.length;
    el.stGuests.textContent = guests;
    el.stAbsent.textContent = rows.length - attending.length;
    el.stPending.textContent = rows.filter(function (r) { return wishState(r) === 'pending'; }).length;

    // theo bên
    var groups = {};
    rows.forEach(function (r) {
      var g = groups[r.side] || (groups[r.side] = { responses: 0, attending: 0, guests: 0 });
      g.responses += 1;
      if (r.attending) { g.attending += 1; g.guests += r.guests; }
    });
    el.sideBody.textContent = '';
    Object.keys(groups).sort().forEach(function (side) {
      var g = groups[side], tr = make('tr');
      cell(tr, side || '(không ghi)');
      cell(tr, g.responses, { cls: 'r' }); cell(tr, g.attending, { cls: 'r' }); cell(tr, g.guests, { cls: 'r' });
      el.sideBody.appendChild(tr);
    });
    if (!rows.length) { var e = make('tr'); var td = make('td', 'Chưa có dữ liệu'); td.colSpan = 4; e.appendChild(td); el.sideBody.appendChild(e); }

    // danh sách
    el.body.textContent = '';
    rows.forEach(function (r) {
      var tr = make('tr');
      cell(tr, fmtTime(r.createdAt), { cls: 'time', label: 'Thời gian' });
      cell(tr, r.name, { label: 'Họ tên' });
      cell(tr, r.side || '—', { label: 'Bên' });
      var t = cell(tr, null, { label: 'Tham dự' });
      t.appendChild(make('span', r.attending ? 'Có' : 'Không', 'pill ' + (r.attending ? 'yes' : 'no')));
      cell(tr, r.attending ? r.guests : '—', { cls: 'r', label: 'Số người' });
      cell(tr, r.message, { cls: 'msgcell', label: 'Lời chúc' });
      moderationCell(tr, r);
      el.body.appendChild(tr);
    });
    show(el.empty, rows.length === 0);
    el.count.textContent = rows.length + ' / ' + state.rows.length + ' lượt phản hồi';
  }

  /* ---------- duyệt / ẩn lời chúc ---------- */
  function moderationCell(tr, r) {
    var td = cell(tr, null, { cls: 'modcell', label: 'Hiển thị trên thiệp' });
    var st = wishState(r);
    if (st === 'none') { td.textContent = '—'; return; }
    td.appendChild(make('span', st === 'approved' ? 'Đang hiện' : 'Chờ duyệt', 'pill ' + (st === 'approved' ? 'shown' : 'wait')));
    var btn = make('button', st === 'approved' ? 'Ẩn' : 'Duyệt', 'btn small' + (st === 'approved' ? '' : ' approve'));
    btn.type = 'button';
    btn.addEventListener('click', function () { setApproval(r, st !== 'approved', btn); });
    td.appendChild(btn);
  }
  function setApproval(r, approved, btn) {
    btn.disabled = true;
    call('/rsvps/' + encodeURIComponent(r.id), { method: 'PATCH', body: JSON.stringify({ approved: approved }) }).then(function (res) {
      if (res.status === 404) { var nf = new Error('Dòng này không còn trong dữ liệu. Bấm “Làm mới” để tải lại.'); nf.status = 404; throw nf; }
      if (!res.ok) { var e = new Error(explain(res)); e.status = res.status; throw e; }
      r.approved = approved; // máy chủ đã nhận → cập nhật bảng ngay, không cần tải lại
      say(el.status, (approved ? 'Đã duyệt: lời chúc của ' : 'Đã ẩn: lời chúc của ') + r.name + '.');
      render();
    }).catch(function (err) {
      btn.disabled = false;
      if (err && err.status === 401) leave('Phiên hết hiệu lực, hãy đăng nhập lại.');
      else say(el.status, err && err.status ? err.message : netError(err), true);
    });
  }

  /* ---------- CSV (do máy chủ tạo, đã chặn CSV injection) ---------- */
  function downloadCsv() { downloadFile('/rsvps', el.fSite.value, 'rsvp', el.csv); }
  function downloadFile(path, site, base, button) {
    button.disabled = true;
    call(path + '?format=csv' + (site ? '&site=' + encodeURIComponent(site) : '')).then(function (res) {
      if (!res.ok) throw new Error(explain(res));
      return res.blob();
    }).then(function (blob) {
      var a = document.createElement('a');
      var url = URL.createObjectURL(blob);
      var day = new Date().toISOString().slice(0, 10);
      a.href = url; a.download = base + '-' + day + '.csv';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    }).catch(function (err) {
      say(el.status, err && err.message && err.name !== 'TypeError' && err.name !== 'AbortError' ? err.message : netError(err), true);
    }).finally(function () { button.disabled = false; });
  }

  /* ---------- mục Mừng cưới (khách tự báo đã chuyển khoản) ---------- */
  function money(n) { return n === null ? '—' : n.toLocaleString('vi-VN') + ' ₫'; }
  function buildGiftFilters() {
    var sites = [];
    state.gifts.forEach(function (g) { if (sites.indexOf(g.site) < 0) sites.push(g.site); });
    sites.sort();
    fill(el.gSite, [{ value: '', label: 'Tất cả thiệp' }].concat(sites.map(function (s) { return { value: s, label: siteLabel(s, state.gifts) }; })), el.gSite.value);
  }
  function filteredGifts() {
    var site = el.gSite.value, rec = el.gRec.value, rc = el.gRc.value, q = norm(el.gQ.value.trim());
    return state.gifts.filter(function (g) {
      if (site && g.site !== site) return false;
      if (rec && g.recipient !== rec) return false;
      if (rc === 'yes' && !g.reconciled) return false;
      if (rc === 'no' && g.reconciled) return false;
      if (q && norm(g.name + ' ' + g.message).indexOf(q) < 0) return false;
      return true;
    });
  }
  function renderGifts() {
    var rows = filteredGifts();
    var withAmount = rows.filter(function (g) { return g.amount !== null; });
    var sum = withAmount.reduce(function (t, g) { return t + g.amount; }, 0);
    var done = rows.filter(function (g) { return g.reconciled; }).length;
    el.sgCount.textContent = rows.length;
    el.sgSum.textContent = money(sum);
    el.sgSumLbl.textContent = 'Tổng tiền khách khai (' + withAmount.length + '/' + rows.length + ' lượt có ghi số tiền)';
    el.sgOk.textContent = done;
    el.sgWait.textContent = rows.length - done;

    el.gBody.textContent = '';
    rows.forEach(function (g) {
      var tr = make('tr');
      cell(tr, fmtTime(g.createdAt), { cls: 'time', label: 'Thời gian' });
      cell(tr, g.name, { label: 'Họ tên' });
      cell(tr, RECIPIENT_LABEL[g.recipient] || g.recipient, { label: 'Người nhận' });
      var a = cell(tr, money(g.amount), { cls: 'r amt', label: 'Số tiền khách khai' });
      if (g.amount === null) a.title = 'Khách không ghi số tiền';
      cell(tr, g.message || '—', { cls: 'msgcell', label: 'Lời nhắn' });
      reconcileCell(tr, g);
      el.gBody.appendChild(tr);
    });
    show(el.gEmpty, rows.length === 0);
    el.gCount.textContent = rows.length + ' / ' + state.gifts.length + ' lượt mừng cưới';

    var waiting = state.gifts.filter(function (g) { return !g.reconciled; }).length; // huy hiệu trên tab: số lượt chưa đối chiếu (toàn bộ, không theo bộ lọc)
    el.badge.textContent = waiting;
    show(el.badge, waiting > 0);
  }
  function reconcileCell(tr, g) {
    var td = cell(tr, null, { cls: 'modcell', label: 'Đối chiếu sao kê' });
    td.appendChild(make('span', g.reconciled ? 'Đã khớp' : 'Chưa đối chiếu', 'pill ' + (g.reconciled ? 'shown' : 'wait')));
    var btn = make('button', g.reconciled ? 'Bỏ đánh dấu' : 'Đánh dấu khớp', 'btn small' + (g.reconciled ? '' : ' approve'));
    btn.type = 'button';
    btn.addEventListener('click', function () { setReconciled(g, !g.reconciled, btn); });
    td.appendChild(btn);
  }
  function setReconciled(g, value, btn) {
    btn.disabled = true;
    call('/gifts/' + encodeURIComponent(g.id), { method: 'PATCH', body: JSON.stringify({ reconciled: value }) }).then(function (res) {
      if (res.status === 404) { var nf = new Error('Dòng này không còn trong dữ liệu. Bấm “Làm mới” để tải lại.'); nf.status = 404; throw nf; }
      if (!res.ok) { var e = new Error(explain(res)); e.status = res.status; throw e; }
      g.reconciled = value; // máy chủ đã nhận → cập nhật bảng ngay
      say(el.status, (value ? 'Đã đánh dấu khớp: ' : 'Đã bỏ đánh dấu: ') + g.name + '.');
      renderGifts();
    }).catch(function (err) {
      btn.disabled = false;
      if (err && err.status === 401) leave('Phiên hết hiệu lực, hãy đăng nhập lại.');
      else say(el.status, err && err.status ? err.message : netError(err), true);
    });
  }
  /* In / Lưu PDF: dùng hộp thoại in của trình duyệt (chọn "Lưu dưới dạng PDF"). Chỉ in các dòng đang hiển thị; CSS @media print lo bố cục. */
  function printGifts() {
    var rows = filteredGifts(), sum = 0;
    rows.forEach(function (g) { if (g.amount !== null) sum += g.amount; });
    var filters = [];
    if (el.gSite.value) filters.push('Thiệp: ' + el.gSite.options[el.gSite.selectedIndex].textContent);
    if (el.gRec.value) filters.push('Người nhận: ' + RECIPIENT_LABEL[el.gRec.value]);
    if (el.gRc.value) filters.push(el.gRc.value === 'yes' ? 'Chỉ các dòng đã đối chiếu' : 'Chỉ các dòng chưa đối chiếu');
    if (el.gQ.value.trim()) filters.push('Tìm: “' + el.gQ.value.trim() + '”');
    el.printMeta.textContent = 'In lúc ' + fmtTime(new Date().toISOString()) + ' · ' + rows.length + ' lượt · tổng ' + money(sum) + (filters.length ? ' · ' + filters.join(' · ') : ' · Tất cả thiệp');
    var oldTitle = document.title; // tên file PDF gợi ý lấy từ tiêu đề trang
    document.title = 'so-mung-cuoi-' + new Date().toISOString().slice(0, 10);
    var restore = function () { document.title = oldTitle; window.removeEventListener('afterprint', restore); };
    window.addEventListener('afterprint', restore);
    window.print();
  }

  /* ---------- chuyển mục ---------- */
  function showTab(name) {
    var gifts = name === 'gifts';
    show(el.viewRsvp, !gifts); show(el.viewGifts, gifts); show(el.csv, !gifts); // nút "Tải CSV" ở đầu trang là của mục Khách phản hồi
    [[el.tabRsvp, !gifts], [el.tabGifts, gifts]].forEach(function (p) {
      p[0].classList.toggle('active', p[1]); p[0].setAttribute('aria-selected', p[1] ? 'true' : 'false'); p[0].tabIndex = p[1] ? 0 : -1;
    });
  }

  /* ---------- đăng nhập / đăng xuất ---------- */
  function enter() { show(el.login, false); show(el.app, true); }
  function leave(msg) {
    state.key = ''; state.rows = []; state.gifts = []; store('');
    el.key.value = '';
    // xoá cả dữ liệu khách khỏi trang (không chỉ ẩn đi)
    el.body.textContent = ''; el.sideBody.textContent = ''; el.gBody.textContent = ''; el.updated.textContent = ''; say(el.status, ''); el.printMeta.textContent = '';
    el.sgCount.textContent = '0'; el.sgSum.textContent = '0 ₫'; el.sgOk.textContent = '0'; el.sgWait.textContent = '0'; el.badge.textContent = '0'; show(el.badge, false);
    el.gQ.value = ''; el.gRec.value = ''; el.gRc.value = ''; el.gSite.textContent = ''; showTab('rsvp');
    [el.stResponses, el.stAttending, el.stGuests, el.stAbsent, el.stPending].forEach(function (n) { n.textContent = '0'; });
    el.fQ.value = ''; el.fAtt.value = ''; el.fWish.value = ''; el.fSite.textContent = ''; el.fSide.textContent = '';
    show(el.app, false); show(el.login, true);
    say(el.loginMsg, msg, !!msg);
    el.key.focus();
  }
  function tryLogin(key, fromStore) {
    state.key = key;
    el.loginBtn.disabled = true;
    say(el.loginMsg, fromStore ? '' : 'Đang kiểm tra… (máy chủ đang ngủ có thể mất khoảng 1 phút)');
    return load().then(function () {
      store(key);
      el.key.value = '';
      say(el.loginMsg, '');
      enter();
    }).catch(function (err) {
      if (err && err.status) { leave(fromStore ? '' : err.message); show(el.login, true); }
      else { leave(netError(err)); }
    }).finally(function () { el.loginBtn.disabled = false; });
  }

  el.form.addEventListener('submit', function (e) { e.preventDefault(); var k = el.key.value.trim(); if (k) tryLogin(k, false); });
  el.logout.addEventListener('click', function () { leave(''); });
  el.refresh.addEventListener('click', function () {
    load().catch(function (err) {
      if (err && err.status === 401) leave('Phiên hết hiệu lực, hãy đăng nhập lại.');
      else say(el.status, err && err.status ? err.message : netError(err), true);
    });
  });
  el.csv.addEventListener('click', downloadCsv);
  el.gCsv.addEventListener('click', function () { downloadFile('/gifts', el.gSite.value, 'mung-cuoi', el.gCsv); });
  el.gPrint.addEventListener('click', printGifts);
  el.tabRsvp.addEventListener('click', function () { showTab('rsvp'); });
  el.tabGifts.addEventListener('click', function () { showTab('gifts'); });
  [el.gSite, el.gRec, el.gRc].forEach(function (n) { n.addEventListener('change', renderGifts); });
  el.gQ.addEventListener('input', renderGifts);
  [el.fSite, el.fSide, el.fAtt, el.fWish].forEach(function (n) { n.addEventListener('change', render); });
  el.fQ.addEventListener('input', render);

  var saved = stored();
  if (saved) { show(el.login, false); tryLogin(saved, true); } else { show(el.login, true); el.key.focus(); }
})();
