'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { openDatabase } = require('../src/db');
const { createApp } = require('../src/app');

const SITE = 'groom:dinh-ket-minh-nguyet';
const validBody = (over = {}) => ({ site: SITE, name: 'Nguyễn Văn A', message: 'Chúc mừng hạnh phúc!', ...over });

const openServers = [];
test.after(() => openServers.forEach((close) => close())); // đảm bảo luôn đóng server kể cả khi test lỗi

async function boot(overrides = {}) {
  const config = {
    env: 'test', trustProxy: false, corsOrigins: [],
    frontendDir: path.resolve(__dirname, '..', '..', 'frontend'),
    rateLimit: { windowMs: 60000, postsPerWindow: 1000 }, ...overrides,
  };
  const db = openDatabase(':memory:');
  const server = await new Promise((ok) => { const s = createApp({ db, config }).listen(0, '127.0.0.1', () => ok(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = (p, init = {}) => fetch(base + p, { redirect: 'manual', ...init });
  const post = (body, headers = {}) => call('/api/wishes', { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) });
  const wishes = async (site = SITE) => (await (await call('/api/wishes?site=' + encodeURIComponent(site))).json()).wishes;
  const close = () => { try { server.closeAllConnections(); server.close(); db.close(); } catch (e) { /* đã đóng */ } };
  openServers.push(close);
  return { call, post, wishes, close, db };
}

test('health', async () => {
  const t = await boot();
  const res = await t.call('/api/health');
  assert.equal(res.status, 200);
  assert.equal((await res.json()).status, 'ok');
  t.close();
});

test('POST /api/wishes lưu lời chúc, trả giờ của server; lời chúc hiện ngay ở GET (mới nhất trước, chỉ 3 trường)', async () => {
  const t = await boot();
  const r1 = await t.post(validBody({ name: 'Bác Hai', createdAt: '2000-01-01T00:00:00Z', hidden: true }));
  assert.equal(r1.status, 201);
  const b1 = await r1.json();
  assert.equal(b1.ok, true);
  assert.ok(Number.isInteger(b1.id));
  assert.notEqual(b1.createdAt, '2000-01-01T00:00:00Z', 'không tin giờ của client');
  await new Promise((r) => setTimeout(r, 5));
  await t.post(validBody({ name: 'Cô Ba', message: 'Trăm năm hạnh phúc\nnhé!' }));
  const list = await t.wishes();
  assert.deepEqual(list.map((w) => w.name), ['Cô Ba', 'Bác Hai'], 'khách tự gửi hidden=true cũng không ẩn được');
  assert.deepEqual(Object.keys(list[0]).sort(), ['createdAt', 'message', 'name']);
  assert.equal(list[0].message, 'Trăm năm hạnh phúc\nnhé!');
  t.close();
});

test('mỗi thiệp một sổ lưu bút: lời chúc Nhà Trai không hiện ở Nhà Gái', async () => {
  const t = await boot();
  await t.post(validBody());
  assert.equal((await t.wishes(SITE)).length, 1);
  assert.deepEqual(await t.wishes('bride:dinh-ket-minh-nguyet'), []);
  t.close();
});

test('tương thích client gửi Content-Type text/plain', async () => {
  const t = await boot();
  const res = await t.post(JSON.stringify(validBody()), { 'Content-Type': 'text/plain' });
  assert.equal(res.status, 201);
  t.close();
});

test('validate: sai dữ liệu → 400 kèm chi tiết từng trường, không lưu gì', async () => {
  const t = await boot();
  const cases = [
    [validBody({ name: '' }), 'name'],
    [validBody({ name: '   ' }), 'name'],
    [validBody({ name: 'x'.repeat(61) }), 'name'],
    [validBody({ name: 123 }), 'name'],
    [validBody({ message: '' }), 'message'],
    [validBody({ message: 'x'.repeat(501) }), 'message'],
    [validBody({ message: ['a'] }), 'message'],
    [validBody({ site: '' }), 'site'],
    [validBody({ site: 'both:dinh-ket-minh-nguyet' }), 'site'], // thiệp chung đã bỏ
    [validBody({ site: 'groom:CHU HOA' }), 'site'],
  ];
  for (const [body, field] of cases) {
    const res = await t.post(body);
    assert.equal(res.status, 400, JSON.stringify(body).slice(0, 80));
    const j = await res.json();
    assert.equal(j.error, 'validation_error');
    assert.ok(j.details[field], `phải báo lỗi trường ${field}`);
  }
  assert.equal((await t.post('[1,2]')).status, 400);
  assert.equal((await t.post('{"name":')).status, 400);
  assert.deepEqual(await t.wishes(), []);
  t.close();
});

test('ký tự điều khiển bị loại; tên gọn khoảng trắng; lời chúc giữ xuống dòng', async () => {
  const t = await boot();
  await t.post(validBody({ name: '  Nguyễn \t  Văn\u0007 B  ', message: ' dòng 1\r\ndòng 2\u0000 ' }));
  const [w] = await t.wishes();
  assert.equal(w.name, 'Nguyễn Văn B');
  assert.equal(w.message, 'dòng 1\ndòng 2');
  t.close();
});

test('XSS: lưu nguyên văn dưới dạng dữ liệu (frontend tự escape), không làm hỏng JSON', async () => {
  const t = await boot();
  const evil = '<img src=x onerror="alert(1)"></script>';
  await t.post(validBody({ name: evil.slice(0, 40), message: evil }));
  const [w] = await t.wishes();
  assert.equal(w.message, evil);
  t.close();
});

test('wishes: thiếu / sai site → 400', async () => {
  const t = await boot();
  assert.equal((await t.call('/api/wishes')).status, 400);
  assert.equal((await t.call('/api/wishes?site=both:x')).status, 400);
  assert.equal((await t.call('/api/wishes?site=%3Cscript%3E')).status, 400);
  const ok = await t.call('/api/wishes?site=' + SITE);
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get('cache-control'), 'no-store');
  t.close();
});

test('API cũ đã bỏ (xác nhận tham dự, mừng cưới, quản trị) → 404 JSON', async () => {
  const t = await boot();
  for (const [method, p] of [['POST', '/api/rsvps'], ['POST', '/api/gifts'], ['GET', '/api/admin/rsvps'], ['GET', '/api/admin/gifts'], ['GET', '/api/khong-co']]) {
    const res = await t.call(p, { method, headers: { 'Content-Type': 'application/json' }, body: method === 'POST' ? '{}' : undefined });
    assert.equal(res.status, 404, p);
    assert.equal((await res.json()).error, 'not_found', p);
  }
  t.close();
});

test('rate limit: vượt ngưỡng → 429', async () => {
  const t = await boot({ rateLimit: { windowMs: 60000, postsPerWindow: 2 } });
  assert.equal((await t.post(validBody())).status, 201);
  assert.equal((await t.post(validBody())).status, 201);
  const res = await t.post(validBody());
  assert.equal(res.status, 429);
  assert.equal((await res.json()).error, 'rate_limited');
  t.close();
});

test('CORS: chỉ origin được liệt kê mới có header cho phép', async () => {
  const t = await boot({ corsOrigins: ['https://thiep.example.com'] });
  const ok = await t.call('/api/health', { headers: { Origin: 'https://thiep.example.com' } });
  assert.equal(ok.headers.get('access-control-allow-origin'), 'https://thiep.example.com');
  const bad = await t.call('/api/health', { headers: { Origin: 'https://evil.example' } });
  assert.equal(bad.headers.get('access-control-allow-origin'), null);
  t.close();
});

test('cache: HTML, css, js và file config phải kiểm tra lại (no-cache); ảnh vẫn cache 1 giờ ở production', async () => {
  const t = await boot({ env: 'production' });
  assert.equal((await t.call('/nha-trai')).headers.get('cache-control'), 'no-cache');
  assert.equal((await t.call('/configs/nha-trai.config.js')).headers.get('cache-control'), 'no-cache');
  assert.equal((await t.call('/css/styles.css')).headers.get('cache-control'), 'no-cache');
  const js = await t.call('/js/features/autoscroll.js');
  assert.equal(js.headers.get('cache-control'), 'no-cache');
  const etag = js.headers.get('etag');
  assert.ok(etag); // có ETag → lần sau trình duyệt hỏi lại, file không đổi thì nhận 304 (không tải lại)
  // fetch của Node tự thêm "Cache-Control: no-cache" khi tự đặt If-None-Match → dùng http thuần như trình duyệt
  const status304 = await new Promise((ok, fail) => {
    const url = new URL(js.url);
    require('node:http').get({ host: url.hostname, port: url.port, path: url.pathname, headers: { 'If-None-Match': etag } }, (res) => { res.resume(); ok(res.statusCode); }).on('error', fail);
  });
  assert.equal(status304, 304);
  const img = await t.call('/images/3K5A9059-720.jpg');
  assert.equal(img.status, 200);
  assert.equal(img.headers.get('content-type'), 'image/jpeg');
  assert.equal(img.headers.get('cache-control'), 'public, max-age=3600');
  t.close();
});

test('link đẹp: /nha-trai, /nha-gai mở trang thiệp; dạng chưa chuẩn chuyển 301; "?t=" kiểu cũ chuyển về link đẹp', async () => {
  const t = await boot();
  for (const p of ['/nha-trai', '/nha-gai']) {
    const res = await t.call(p);
    assert.equal(res.status, 200, p);
    assert.match(await res.text(), /<div id="cover"/, p);
  }
  for (const [from, to] of [['/NHA-TRAI', '/nha-trai'], ['/nha-gai/', '/nha-gai'], ['/nha-trai/?x=1', '/nha-trai?x=1'],
    ['/?t=nha-gai', '/nha-gai'], ['/index.html?t=nha-trai', '/nha-trai'], ['/?t=NHA-TRAI', '/nha-trai']]) {
    const res = await t.call(from);
    assert.equal(res.status, 301, from);
    assert.equal(res.headers.get('location'), to, from);
  }
  t.close();
});

test('xem trước link (Zalo/Messenger): /nha-trai, /nha-gai có sẵn tiêu đề, mô tả, ảnh og: tuyệt đối lấy từ khối share', async () => {
  const t = await boot();
  for (const [p, name, img] of [['/nha-trai', 'Đình Kết &amp; Minh Nguyệt — Lễ Thành Hôn', 'share-nha-trai.jpg'], ['/nha-gai', 'Minh Nguyệt &amp; Đình Kết — Lễ Vu Quy', 'share-nha-gai.jpg']]) {
    const html = await (await t.call(p)).text();
    assert.match(html, new RegExp('<title>' + name + '</title>'), p);
    assert.match(html, new RegExp('<meta property="og:title" content="' + name + '" />'), p);
    assert.match(html, /<meta property="og:description" content="Trân trọng kính mời[^"]+27\/12\/2026/, p);
    assert.match(html, new RegExp('<meta property="og:url" content="http://127\\.0\\.0\\.1:\\d+' + p + '" />'), p);
    const m = html.match(/<meta property="og:image" content="([^"]+)" \/>/);
    assert.ok(m && m[1].endsWith('/images/' + img), p);
    const res = await t.call(new URL(m[1]).pathname); // ảnh xem trước phải tải được
    assert.equal(res.status, 200, m[1]);
    assert.equal(res.headers.get('content-type'), 'image/jpeg');
    assert.match(html, /<div id="cover"/, p); // trang thiệp vẫn nguyên vẹn
  }
  t.close();
});

test('phiên bản js/css: trang thiệp gắn ?v= vào mọi đường dẫn ./js và ./css; file vẫn tải được với ?v=', async () => {
  const t = await boot();
  const html = await (await t.call('/nha-trai')).text();
  const scripts = [...html.matchAll(/\ssrc="(\.\/js\/[^"]+)"/g)].map((m) => m[1]);
  assert.ok(scripts.length > 20, 'phải có đủ các file js');
  for (const src of scripts) assert.match(src, /\.js\?v=[0-9a-f]{10}$/, src);
  assert.match(html, /href="\.\/css\/styles\.css\?v=[0-9a-f]{10}"/);
  assert.doesNotMatch(html, /https:\/\/[^"]+\?v=[0-9a-f]{10}"/); // không đụng link ngoài (CDN)
  const v = /\?v=([0-9a-f]{10})/.exec(html)[1];
  const js = await t.call('/js/features/autoscroll.js?v=' + v);
  assert.equal(js.status, 200);
  assert.match(js.headers.get('content-type'), /javascript/);
  t.close();
});

test('phiên bản js/css: trên Render dùng mã commit (RENDER_GIT_COMMIT)', async () => {
  const old = process.env.RENDER_GIT_COMMIT;
  process.env.RENDER_GIT_COMMIT = 'abcdef1234567890abcdef1234567890abcdef12';
  try {
    const t = await boot();
    assert.match(await (await t.call('/nha-gai')).text(), /\.\/js\/main\.js\?v=abcdef1234"/);
    t.close();
  } finally {
    if (old === undefined) delete process.env.RENDER_GIT_COMMIT; else process.env.RENDER_GIT_COMMIT = old;
  }
});

test('xem trước link: file config hỏng hoặc thiếu khối share → trang vẫn mở, chỉ không có thẻ og:', async () => {
  const fs = require('node:fs');
  const os = require('node:os');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'thiep-'));
  fs.mkdirSync(path.join(dir, 'configs'));
  fs.copyFileSync(path.resolve(__dirname, '..', '..', 'frontend', 'index.html'), path.join(dir, 'index.html'));
  fs.writeFileSync(path.join(dir, 'configs', 'nha-trai.config.js'), 'window.WEDDING_CONFIG = { share: { title: "A" ');
  fs.writeFileSync(path.join(dir, 'configs', 'nha-gai.config.js'), 'window.WEDDING_CONFIG = {}; while (true) {}');
  const t = await boot({ frontendDir: dir });
  const errors = [];
  const orig = console.error;
  console.error = (...a) => errors.push(a.join(' '));
  try {
    for (const p of ['/nha-trai', '/nha-gai']) {
      const res = await t.call(p);
      assert.equal(res.status, 200, p);
      const html = await res.text();
      assert.doesNotMatch(html, /og:title/, p);
      assert.match(html, /<div id="cover"/, p);
    }
  } finally { console.error = orig; t.close(); fs.rmSync(dir, { recursive: true, force: true }); }
  assert.equal(errors.length, 2); // lỗi được ghi log, không âm thầm bỏ qua
});

test('trang gốc, link thiệp chung cũ và đường dẫn lạ → trang nhắc mở đúng link (404 HTML)', async () => {
  const t = await boot();
  for (const p of ['/', '/index.html', '/?t=ca-hai', '/ca-hai', '/CA-HAI/', '/admin/khong-co.html', '/khong-co', '/configs/ca-hai.config.js', '/config.js']) {
    const res = await t.call(p);
    assert.equal(res.status, 404, p);
    assert.match(res.headers.get('content-type'), /text\/html/, p);
    assert.match(await res.text(), /mở đúng đường link/, p);
  }
  t.close();
});

test('header bảo mật có mặt; POST vào đường dẫn lạ → 404', async () => {
  const t = await boot();
  const res = await t.call('/nha-trai');
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(res.headers.get('x-frame-options'), 'SAMEORIGIN');
  assert.equal(res.headers.get('x-powered-by'), null);
  assert.equal((await t.call('/khong-co', { method: 'POST' })).status, 404);
  t.close();
});

// ---------------------------------------------------------------------------------------------------------------------
// Trang /admin đổi nhạc nền (08/12/2026)
// ---------------------------------------------------------------------------------------------------------------------
const KEY = 'mat-khau-thu-123';
const auth = (k = KEY) => ({ Authorization: 'Bearer ' + k });
const mp3 = (n = 4000) => { const b = Buffer.alloc(n, 7); b.write('ID3', 0, 'latin1'); return b; };   // đầu file MP3 có thẻ ID3
const m4a = (n = 4000) => { const b = Buffer.alloc(n, 9); b.writeUInt32BE(32, 0); b.write('ftypM4A ', 4, 'latin1'); return b; };
const upload = (t, body, headers = {}) => t.call('/api/admin/music', { method: 'PUT', headers: { ...auth(), 'Content-Type': 'application/octet-stream', 'X-File-Name': encodeURIComponent('Bài hát cưới.mp3'), ...headers }, body });

test('admin: trang /admin có CSP chặt, không cache; "/admin" chuyển sang "/admin/"', async () => {
  const t = await boot({ adminKey: KEY });
  const r = await t.call('/admin');
  assert.equal(r.status, 301);
  assert.equal(r.headers.get('location'), '/admin/');
  const page = await t.call('/admin/');
  assert.equal(page.status, 200);
  assert.match(await page.text(), /Nhạc nền thiệp cưới/);
  assert.match(page.headers.get('content-security-policy'), /script-src 'self'/);
  assert.match(page.headers.get('content-security-policy'), /media-src 'self' blob:/);
  assert.equal(page.headers.get('x-frame-options'), 'DENY');
  assert.equal(page.headers.get('cache-control'), 'no-store');
  assert.equal((await t.call('/admin/admin.js')).status, 200);
  t.close();
});

test('admin: chưa đặt ADMIN_KEY → 503; sai mật khẩu → 401; đúng → 200 (chưa có bài riêng, có nhạc mặc định)', async () => {
  const off = await boot();
  assert.equal((await off.call('/api/admin/music', { headers: auth() })).status, 503);
  off.close();
  const t = await boot({ adminKey: KEY });
  assert.equal((await t.call('/api/admin/music')).status, 401);
  assert.equal((await t.call('/api/admin/music', { headers: auth('sai') })).status, 401);
  const ok = await t.call('/api/admin/music', { headers: auth() });
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get('cache-control'), 'no-store');
  const body = await ok.json();
  assert.equal(body.custom, false);
  assert.match(body.defaultSrc, /^https:\/\/upload\.wikimedia\.org\/.+\.mp3$/);
  assert.equal(body.maxBytes, 15 * 1024 * 1024);
  assert.equal((await t.call('/api/music')).status, 404); // chưa có bài tải lên
  t.close();
});

test('admin: tải mp3 lên → trang thiệp dùng bài đó; phát được từng đoạn (iPhone); xoá → về nhạc mặc định', async () => {
  const t = await boot({ adminKey: KEY });
  const file = mp3(5000);
  const up = await upload(t, file);
  assert.equal(up.status, 200);
  const meta = await up.json();
  assert.equal(meta.custom, true);
  assert.equal(meta.filename, 'Bài hát cưới.mp3');
  assert.equal(meta.size, 5000);
  assert.equal(meta.mime, 'audio/mpeg');
  assert.match(meta.url, /^\/api\/music\?v=[0-9a-z]+$/);

  // Cả 2 link thiệp đều được gắn link bài mới (dùng chung)
  for (const p of ['/nha-trai', '/nha-gai']) {
    const html = await (await t.call(p)).text();
    const m = /window\.WEDDING_MUSIC_SRC = "([^"]+)";/.exec(html);
    assert.ok(m, p);
    assert.equal(new URL(m[1]).pathname + new URL(m[1]).search, meta.url, p);
  }

  // Phát cả bài
  const full = await t.call(meta.url);
  assert.equal(full.status, 200);
  assert.equal(full.headers.get('content-type'), 'audio/mpeg');
  assert.equal(full.headers.get('accept-ranges'), 'bytes');
  assert.match(full.headers.get('cache-control'), /immutable/);
  assert.deepEqual(Buffer.from(await full.arrayBuffer()), file);
  // Từng đoạn (Safari/iPhone hỏi "bytes=0-1" trước)
  const part = await t.call(meta.url, { headers: { Range: 'bytes=0-1' } });
  assert.equal(part.status, 206);
  assert.equal(part.headers.get('content-range'), 'bytes 0-1/5000');
  assert.deepEqual(Buffer.from(await part.arrayBuffer()), file.subarray(0, 2));
  const tail = await t.call(meta.url, { headers: { Range: 'bytes=4990-' } });
  assert.equal(tail.status, 206);
  assert.equal(tail.headers.get('content-range'), 'bytes 4990-4999/5000');
  assert.equal((await tail.arrayBuffer()).byteLength, 10);
  const bad = await t.call(meta.url, { headers: { Range: 'bytes=9000-' } });
  assert.equal(bad.status, 416);
  assert.equal(bad.headers.get('content-range'), 'bytes */5000');
  assert.equal((await t.call('/api/music')).headers.get('cache-control'), 'no-cache'); // không ?v= → luôn hỏi lại

  // Bài mới thay bài cũ: link đổi
  const up2 = await upload(t, m4a(6000), { 'X-File-Name': encodeURIComponent('C:\\nhac\\ban-moi.m4a') });
  const meta2 = await up2.json();
  assert.equal(meta2.filename, 'ban-moi.m4a'); // bỏ đường dẫn thư mục
  assert.equal(meta2.mime, 'audio/mp4');
  assert.notEqual(meta2.url, meta.url);
  assert.match(await (await t.call('/nha-trai')).text(), new RegExp(meta2.url.replace(/[?]/g, '\\?')));

  // Xoá → về nhạc mặc định, trang thiệp không còn gắn link
  const del = await t.call('/api/admin/music', { method: 'DELETE', headers: auth() });
  assert.equal(del.status, 200);
  assert.equal((await del.json()).custom, false);
  assert.doesNotMatch(await (await t.call('/nha-trai')).text(), /WEDDING_MUSIC_SRC/);
  assert.equal((await t.call('/api/music')).status, 404);
  t.close();
});

test('admin: từ chối file không phải nhạc, wav/ogg, file rỗng, file quá lớn, tải lên khi sai mật khẩu', async () => {
  const t = await boot({ adminKey: KEY, musicMaxBytes: 10000 });
  const text = await upload(t, Buffer.from('<html><script>alert(1)</script></html>'.padEnd(200, ' ')));
  assert.equal(text.status, 415);
  const wav = Buffer.alloc(100); wav.write('RIFF', 0, 'latin1'); wav.write('WAVE', 8, 'latin1');
  assert.match((await (await upload(t, wav)).json()).message, /\.wav/);
  const ogg = Buffer.alloc(100); ogg.write('OggS', 0, 'latin1');
  assert.match((await (await upload(t, ogg)).json()).message, /iPhone/);
  assert.equal((await upload(t, Buffer.alloc(0))).status, 415);
  assert.equal((await upload(t, mp3(20000))).status, 413);
  assert.equal((await upload(t, mp3(), auth('sai'))).status, 401);
  assert.equal((await t.call('/api/admin/music', { method: 'DELETE' })).status, 401);
  assert.equal((await t.call('/api/music')).status, 404); // không có gì được lưu
  t.close();
});

test('admin: dò mật khẩu bị chặn sau nhiều lần sai (429), lần đúng không bị tính', async () => {
  const t = await boot({ adminKey: KEY, adminRateLimit: { windowMs: 60000, limit: 3 } });
  for (let i = 0; i < 5; i += 1) assert.equal((await t.call('/api/admin/music', { headers: auth() })).status, 200);
  for (let i = 0; i < 3; i += 1) assert.equal((await t.call('/api/admin/music', { headers: auth('sai' + i) })).status, 401);
  assert.equal((await t.call('/api/admin/music', { headers: auth('sai-nua') })).status, 429);
  t.close();
});
