/* Trang quản trị nhạc nền: đăng nhập bằng mật khẩu ADMIN_KEY, xem/nghe bài đang dùng, tải bài mới, quay về nhạc mặc định.
 * Mật khẩu chỉ giữ trong sessionStorage của tab này (đóng tab là mất) và gửi qua header Authorization, không bao giờ nằm trên URL. */
(function () {
  'use strict';
  var API = '/api/admin/music';
  var STORE = 'thiep-admin-key';
  var $ = function (id) { return document.getElementById(id); };
  var key = '';
  var state = null;      // thông tin bài đang dùng (từ máy chủ)
  var picked = null;     // file vừa chọn
  var pickedUrl = '';
  var confirmTimer = 0;

  function getStored() { try { return sessionStorage.getItem(STORE) || ''; } catch (e) { return ''; } }
  function setStored(v) { try { if (v) sessionStorage.setItem(STORE, v); else sessionStorage.removeItem(STORE); } catch (e) { /* trình duyệt chặn lưu → vẫn dùng được trong lần này */ } }

  function mb(bytes) { return (bytes / 1024 / 1024).toFixed(1).replace('.', ',') + ' MB'; }
  function when(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return '';
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return p(d.getHours()) + ':' + p(d.getMinutes()) + ' ngày ' + p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear();
  }
  function nameFromUrl(url) {
    var last = String(url || '').split('?')[0].split('/').pop() || '';
    try { last = decodeURIComponent(last); } catch (e) { /* giữ nguyên */ }
    return last.replace(/\.[a-z0-9]+$/i, '').replace(/_/g, ' ');
  }
  function show(el, text, kind) {
    el.textContent = text;
    el.className = 'msg' + (kind ? ' ' + kind : '');
    el.hidden = !text;
  }

  // Gọi API quản trị; trả { status, body }
  function call(method, body, extraHeaders) {
    var headers = { Authorization: 'Bearer ' + key };
    Object.keys(extraHeaders || {}).forEach(function (k) { headers[k] = extraHeaders[k]; });
    return fetch(API, { method: method, headers: headers, body: body, cache: 'no-store' })
      .then(function (res) { return res.json().catch(function () { return {}; }).then(function (b) { return { status: res.status, body: b }; }); });
  }
  function errorText(r) {
    if (r.status === 401) return 'Sai mật khẩu quản trị.';
    if (r.status === 413) return 'File quá lớn — tối đa ' + mb((state && state.maxBytes) || 15 * 1024 * 1024) + '.';
    return (r.body && r.body.message) || 'Có lỗi (mã ' + r.status + '), vui lòng thử lại.';
  }

  // ---------- Đăng nhập ----------
  function showLogin(message) {
    $('app').hidden = true;
    $('login').hidden = false;
    show($('login-msg'), message || '', message ? 'bad' : '');
    $('key').focus();
  }
  function enter(k, fromForm) {
    key = k;
    $('login-btn').disabled = true;
    return call('GET').then(function (r) {
      $('login-btn').disabled = false;
      if (r.status === 200) {
        setStored(key);
        $('login').hidden = true;
        $('app').hidden = false;
        render(r.body);
        return;
      }
      setStored('');
      if (fromForm || r.status !== 401) showLogin(errorText(r)); else showLogin('');
    }).catch(function () {
      $('login-btn').disabled = false;
      showLogin('Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.');
    });
  }
  $('login-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var k = $('key').value.trim();
    if (!k) { showLogin('Nhập mật khẩu quản trị.'); return; }
    enter(k, true);
  });
  $('logout-btn').addEventListener('click', function () {
    setStored('');
    key = '';
    $('key').value = '';
    clearPicked();
    showLogin('');
  });

  // ---------- Bài đang phát ----------
  function render(s) {
    state = s;
    $('limits').textContent = 'File .mp3 hoặc .m4a, tối đa ' + mb(s.maxBytes) + '.';
    var audio = $('now-audio');
    if (s.custom) {
      $('now-name').textContent = s.filename;
      $('now-meta').textContent = mb(s.size) + ' · tải lên lúc ' + when(s.updatedAt);
      audio.src = s.url;
      $('reset-row').hidden = false;
    } else {
      var def = nameFromUrl(s.defaultSrc);
      $('now-name').textContent = def ? 'Nhạc mặc định: ' + def : 'Chưa có nhạc nền';
      $('now-meta').textContent = 'Chưa tải bài riêng.';
      if (s.defaultSrc) audio.src = s.defaultSrc; else audio.removeAttribute('src');
      $('reset-row').hidden = true;
    }
    audio.hidden = !audio.getAttribute('src');
    resetConfirm();
  }

  // Xoá bài riêng: bấm 2 lần để xác nhận (không dùng hộp thoại của trình duyệt)
  function resetConfirm() {
    clearTimeout(confirmTimer);
    var b = $('reset-btn');
    b.classList.remove('confirm');
    b.textContent = 'Dùng lại nhạc mặc định';
    b.disabled = false;
  }
  $('reset-btn').addEventListener('click', function () {
    var b = $('reset-btn');
    if (!b.classList.contains('confirm')) {
      b.classList.add('confirm');
      b.textContent = 'Bấm lần nữa để xoá bài này';
      confirmTimer = setTimeout(resetConfirm, 5000);
      return;
    }
    clearTimeout(confirmTimer);
    b.disabled = true;
    call('DELETE').then(function (r) {
      if (r.status === 200) { render(r.body); show($('msg'), 'Đã quay về nhạc mặc định.', 'ok'); return; }
      if (r.status === 401) { showLogin('Phiên đăng nhập hết hạn, vui lòng nhập lại mật khẩu.'); return; }
      resetConfirm();
      show($('msg'), errorText(r), 'bad');
    }).catch(function () { resetConfirm(); show($('msg'), 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.', 'bad'); });
  });

  // ---------- Chọn & tải bài mới ----------
  function clearPicked() {
    picked = null;
    if (pickedUrl) { URL.revokeObjectURL(pickedUrl); pickedUrl = ''; }
    $('picked-audio').removeAttribute('src');
    $('picked').hidden = true;
    $('file').value = '';
  }
  $('file').addEventListener('change', function () {
    var f = this.files && this.files[0];
    show($('msg'), '', '');
    if (!f) return;
    var max = (state && state.maxBytes) || 15 * 1024 * 1024;
    if (f.size > max) { clearPicked(); show($('msg'), 'File "' + f.name + '" nặng ' + mb(f.size) + ', quá giới hạn ' + mb(max) + '. Hãy chọn bản nhẹ hơn.', 'bad'); return; }
    if (!/\.(mp3|m4a|aac|mp4)$/i.test(f.name) && !/^audio\//.test(f.type)) { clearPicked(); show($('msg'), 'Hãy chọn file nhạc .mp3 hoặc .m4a.', 'bad'); return; }
    picked = f;
    if (pickedUrl) URL.revokeObjectURL(pickedUrl);
    pickedUrl = URL.createObjectURL(f);
    $('picked-name').textContent = f.name;
    $('picked-meta').textContent = mb(f.size) + ' · nghe thử trước khi lưu';
    $('picked-audio').src = pickedUrl;
    $('picked').hidden = false;
    $('save-btn').disabled = false;
    $('progress').hidden = true;
  });

  $('save-btn').addEventListener('click', function () {
    if (!picked) return;
    var btn = $('save-btn');
    btn.disabled = true;
    $('progress').hidden = false;
    $('progress-bar').style.width = '0%';
    show($('msg'), 'Đang tải lên…', '');
    // XMLHttpRequest để có thanh tiến độ (fetch chưa báo được tiến độ gửi lên)
    var xhr = new XMLHttpRequest();
    xhr.open('PUT', API);
    xhr.setRequestHeader('Authorization', 'Bearer ' + key);
    xhr.setRequestHeader('Content-Type', 'application/octet-stream');
    xhr.setRequestHeader('X-File-Name', encodeURIComponent(picked.name));
    xhr.upload.onprogress = function (e) { if (e.lengthComputable) $('progress-bar').style.width = Math.round(e.loaded * 100 / e.total) + '%'; };
    xhr.onload = function () {
      var body = {};
      try { body = JSON.parse(xhr.responseText || '{}'); } catch (e) { /* bỏ qua */ }
      if (xhr.status === 200) {
        render(body);
        clearPicked();
        show($('msg'), 'Đã lưu. Khách mở thiệp từ giờ sẽ nghe bài này.', 'ok');
        return;
      }
      btn.disabled = false;
      $('progress').hidden = true;
      if (xhr.status === 401) { showLogin('Phiên đăng nhập hết hạn, vui lòng nhập lại mật khẩu.'); return; }
      show($('msg'), errorText({ status: xhr.status, body: body }), 'bad');
    };
    xhr.onerror = function () {
      btn.disabled = false;
      $('progress').hidden = true;
      show($('msg'), 'Mất kết nối khi đang tải lên. Kiểm tra mạng rồi bấm lưu lại.', 'bad');
    };
    xhr.send(picked);
  });

  // ---------- Bắt đầu ----------
  var saved = getStored();
  if (saved) enter(saved, false); else showLogin('');
})();
