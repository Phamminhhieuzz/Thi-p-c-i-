'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { openDatabase } = require('../src/db');
const { createApp } = require('../src/app');

const SITE = 'both:minh-khoi-ngoc-han';
const validBody = (over = {}) => ({
  site: SITE, invitationType: 'both', couple: 'Minh Khôi & Ngọc Hân', name: 'Nguyễn Văn A',
  side: 'Khách Nhà Trai', attending: true, guests: 2, message: 'Chúc mừng hạnh phúc!', ...over,
});

const openServers = [];
test.after(() => openServers.forEach((close) => close())); // đảm bảo luôn đóng server kể cả khi test lỗi

async function boot(overrides = {}) {
  const config = {
    env: 'test', trustProxy: false, corsOrigins: [], adminKey: 'khoa-test',
    frontendDir: path.resolve(__dirname, '..', '..', 'frontend'),
    rateLimit: { windowMs: 60000, postsPerWindow: 1000 }, ...overrides,
  };
  const db = openDatabase(':memory:');
  const server = await new Promise((ok) => { const s = createApp({ db, config }).listen(0, '127.0.0.1', () => ok(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = (p, init = {}) => fetch(base + p, init);
  const post = (body, headers = {}) => call('/api/rsvps', { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) });
  const close = () => { try { server.closeAllConnections(); server.close(); db.close(); } catch (e) { /* đã đóng */ } };
  openServers.push(close);
  const AUTH = { 'X-Admin-Key': 'khoa-test' };
  const setApproved = (id, approved) => call('/api/admin/rsvps/' + id, { method: 'PATCH', headers: { 'Content-Type': 'application/json', ...AUTH }, body: JSON.stringify({ approved }) });
  /** Duyệt mọi dòng đang có lời chúc (lời chúc mới mặc định chờ duyệt nên chưa hiện ở /api/wishes). */
  const approveAll = async (site = SITE) => {
    const rows = (await (await call('/api/admin/rsvps?site=' + site, { headers: AUTH })).json()).rsvps;
    for (const r of rows.filter((x) => x.message)) await setApproved(r.id, true);
  };
  return { call, post, close, setApproved, approveAll };
}

test('health', async () => {
  const t = await boot();
  const res = await t.call('/api/health');
  assert.equal(res.status, 200);
  assert.equal((await res.json()).status, 'ok');
  t.close();
});

test('POST /api/rsvps lưu RSVP, trả giờ của server; GET /api/wishes trả lời chúc (mới nhất trước)', async () => {
  const t = await boot();
  const r1 = await t.post(validBody({ name: 'An', message: 'Lời chúc 1' }));
  assert.equal(r1.status, 201);
  const saved = await r1.json();
  assert.equal(saved.ok, true);
  assert.ok(Number.isInteger(saved.id) && !Number.isNaN(Date.parse(saved.createdAt)));
  await new Promise((r) => setTimeout(r, 5));
  await t.post(validBody({ name: 'Bình', message: 'Lời chúc 2' }));
  await t.post(validBody({ name: 'Cường', message: '', attending: false, guests: 0 })); // không có lời chúc → không vào sổ lưu bút
  await t.approveAll();
  const wishes = (await (await t.call('/api/wishes?site=' + SITE)).json()).wishes;
  assert.deepEqual(wishes.map((w) => w.name), ['Bình', 'An']);
  assert.deepEqual(Object.keys(wishes[0]).sort(), ['createdAt', 'message', 'name', 'side']);
  assert.deepEqual((await (await t.call('/api/wishes?site=groom:khac')).json()).wishes, []);
  t.close();
});

test('tương thích client gửi Content-Type text/plain', async () => {
  const t = await boot();
  const res = await t.post(JSON.stringify(validBody()), { 'Content-Type': 'text/plain;charset=utf-8' });
  assert.equal(res.status, 201);
  t.close();
});

test('validate: sai dữ liệu → 400 kèm chi tiết từng trường, không lưu gì', async () => {
  const t = await boot();
  const cases = [
    [{ name: '   ' }, 'name'],
    [{ name: 'x'.repeat(61) }, 'name'],
    [{ message: 'y'.repeat(501) }, 'message'],
    [{ attending: 'yes' }, 'attending'],
    [{ guests: 0 }, 'guests'],
    [{ guests: 21 }, 'guests'],
    [{ guests: 1.5 }, 'guests'],
    [{ invitationType: 'khac' }, 'invitationType'],
    [{ site: 'both:Co Dau!' }, 'site'],
    [{ site: 'groom:minh-khoi-ngoc-han' }, 'site'], // lệch invitationType
  ];
  for (const [over, field] of cases) {
    const res = await t.post(validBody(over));
    assert.equal(res.status, 400, field);
    const body = await res.json();
    assert.equal(body.error, 'validation_error');
    assert.ok(body.details[field], `thiếu lỗi cho ${field}: ${JSON.stringify(body.details)}`);
  }
  assert.equal((await t.post('{khong-phai-json')).status, 400);
  assert.equal((await t.post(JSON.stringify([1, 2]))).status, 400);
  assert.equal((await t.post(validBody({ message: 'z'.repeat(20000) }))).status, 413);
  assert.deepEqual((await (await t.call('/api/wishes?site=' + SITE)).json()).wishes, []);
  t.close();
});

test('không đi dự → guests tự về 0; ký tự điều khiển bị loại; khoảng trắng thừa được gọn', async () => {
  const t = await boot({ adminKey: 'k' });
  await t.post(validBody({ name: '  Lan \u0007  Anh ', attending: false, guests: 9, message: 'ok\r\nhai dòng' }));
  const rows = (await (await t.call('/api/admin/rsvps', { headers: { 'X-Admin-Key': 'k' } })).json()).rsvps;
  assert.equal(rows[0].name, 'Lan Anh');
  assert.equal(rows[0].attending, false);
  assert.equal(rows[0].guests, 0);
  assert.equal(rows[0].message, 'ok\nhai dòng');
  t.close();
});

test('XSS: lưu nguyên văn dưới dạng dữ liệu (frontend tự escape), không làm hỏng JSON', async () => {
  const t = await boot();
  await t.post(validBody({ message: '<img src=x onerror=alert(1)>' }));
  await t.approveAll();
  const w = (await (await t.call('/api/wishes?site=' + SITE)).json()).wishes[0];
  assert.equal(w.message, '<img src=x onerror=alert(1)>');
  t.close();
});

test('wishes: thiếu / sai site → 400', async () => {
  const t = await boot();
  assert.equal((await t.call('/api/wishes')).status, 400);
  assert.equal((await t.call('/api/wishes?site=abc')).status, 400);
  t.close();
});

test('admin: tắt khi chưa có khoá (503), sai khoá (401), đúng khoá xem được JSON/CSV/thống kê', async () => {
  const off = await boot({ adminKey: '' });
  assert.equal((await off.call('/api/admin/rsvps')).status, 503);
  off.close();

  const t = await boot();
  await t.post(validBody({ name: '=HYPERLINK("http://xau.example")', side: 'Khách Nhà Trai', guests: 3, message: 'a,b "c"' }));
  await t.post(validBody({ name: 'Dũng', side: 'Khách Nhà Gái', guests: 2, message: '' }));
  await t.post(validBody({ name: 'Em', side: 'Khách Nhà Gái', attending: false, guests: 0, message: '' }));
  assert.equal((await t.call('/api/admin/rsvps')).status, 401);
  assert.equal((await t.call('/api/admin/rsvps', { headers: { 'X-Admin-Key': 'sai' } })).status, 401);
  const auth = { headers: { Authorization: 'Bearer khoa-test' } };

  const list = await (await t.call('/api/admin/rsvps?site=' + SITE, auth)).json();
  assert.equal(list.total, 3);

  const csvRes = await t.call('/api/admin/rsvps?format=csv', { headers: { 'X-Admin-Key': 'khoa-test' } });
  assert.match(csvRes.headers.get('content-type'), /text\/csv/);
  const bytes = Buffer.from(await csvRes.arrayBuffer());
  assert.deepEqual([...bytes.subarray(0, 3)], [0xEF, 0xBB, 0xBF]); // BOM UTF-8 để Excel đọc đúng tiếng Việt
  const csv = bytes.toString('utf8');
  assert.ok(csv.includes(`"'=HYPERLINK(""http://xau.example"")"`), csv);   // chặn CSV injection
  assert.ok(csv.includes('"a,b ""c"""'));
  assert.ok(csv.split('\r\n')[0].endsWith(',Trạng thái lời chúc'), 'cột trạng thái ở cuối để các cột cũ giữ nguyên vị trí');
  assert.ok(csv.includes(',Chờ duyệt\r\n'), 'lời chúc mới chưa duyệt phải ghi Chờ duyệt');

  const sum = await (await t.call('/api/admin/summary', auth)).json();
  assert.deepEqual(sum.totals, { responses: 3, attendingResponses: 2, guests: 5 });
  assert.deepEqual(sum.groups.map((g) => [g.side, g.responses, g.guests]), [['Khách Nhà Gái', 2, 2], ['Khách Nhà Trai', 1, 3]]);
  assert.equal((await t.call('/api/admin/summary?site=xxx', auth)).status, 400);
  t.close();
});

test('kiểm duyệt lời chúc: mới gửi chưa hiện công khai; admin duyệt mới hiện; ẩn lại thì biến mất', async () => {
  const t = await boot();
  const AUTH = { 'X-Admin-Key': 'khoa-test' };
  const wishes = async () => (await (await t.call('/api/wishes?site=' + SITE)).json()).wishes.map((w) => w.name);
  const rows = async () => (await (await t.call('/api/admin/rsvps?site=' + SITE, { headers: AUTH })).json()).rsvps;

  const id = (await (await t.post(validBody({ name: 'Bé nghịch', message: 'dsdsds' }))).json()).id;
  const noWish = (await (await t.post(validBody({ name: 'Không chúc', message: '' }))).json()).id;
  assert.deepEqual(await wishes(), [], 'lời chúc mới gửi KHÔNG được hiện công khai');
  const before = (await rows()).find((r) => r.id === id);
  assert.equal(before.approved, false, 'admin thấy dòng này đang chờ duyệt');
  assert.equal(before.message, 'dsdsds', 'admin vẫn đọc được lời chờ duyệt');

  const ok = await t.setApproved(id, true);
  assert.equal(ok.status, 200);
  assert.deepEqual(await ok.json(), { ok: true, id, approved: true });
  assert.deepEqual(await wishes(), ['Bé nghịch']);
  assert.equal((await rows()).find((r) => r.id === id).approved, true);

  assert.equal((await t.setApproved(id, false)).status, 200);
  assert.deepEqual(await wishes(), [], 'ẩn lại thì biến mất khỏi sổ lưu bút');
  assert.equal((await rows()).find((r) => r.id === id).message, 'dsdsds', 'ẩn không xoá dữ liệu');
  assert.equal((await rows()).find((r) => r.id === noWish).approved, false);
  t.close();
});

test('PATCH /api/admin/rsvps/:id: cần khoá; id và body sai → 400; không có dòng → 404; không đổi RSVP khác', async () => {
  const t = await boot();
  const AUTH = { 'X-Admin-Key': 'khoa-test' };
  const patch = (id, body, headers = AUTH) => t.call('/api/admin/rsvps/' + id, { method: 'PATCH', headers: { 'Content-Type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) });
  const a = (await (await t.post(validBody({ name: 'A', message: 'chúc A' }))).json()).id;
  const b = (await (await t.post(validBody({ name: 'B', message: 'chúc B' }))).json()).id;

  assert.equal((await patch(a, { approved: true }, {})).status, 401, 'không khoá → 401');
  assert.equal((await patch(a, { approved: true }, { 'X-Admin-Key': 'sai' })).status, 401);
  for (const bad of ['abc', '0', '-1', '1.5', '1e3', '99999999999999999999']) assert.equal((await patch(bad, { approved: true })).status, 400, 'id ' + bad);
  for (const bad of [{}, { approved: 'true' }, { approved: 1 }, { approved: null }, [], 'khong-phai-json']) assert.equal((await patch(a, bad)).status, 400, JSON.stringify(bad));
  assert.equal((await patch(999999, { approved: true })).status, 404);

  assert.equal((await patch(a, { approved: true })).status, 200);
  const rows = (await (await t.call('/api/admin/rsvps?site=' + SITE, { headers: AUTH })).json()).rsvps;
  assert.equal(rows.find((r) => r.id === a).approved, true);
  assert.equal(rows.find((r) => r.id === b).approved, false, 'chỉ dòng được chọn thay đổi');
  assert.equal((await t.call('/api/admin/rsvps/' + a, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: '{"approved":false}' })).status, 401);
  t.close();
});

test('khách không tự duyệt được: POST kèm approved=true bị bỏ qua, lời chúc vẫn chờ duyệt', async () => {
  const t = await boot();
  await t.post(validBody({ name: 'Lách luật', message: 'tự duyệt', approved: true }));
  assert.deepEqual((await (await t.call('/api/wishes?site=' + SITE)).json()).wishes, []);
  assert.equal((await t.call('/api/rsvps/1', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: '{"approved":true}' })).status, 404);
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
  const bad = await t.call('/api/health', { headers: { Origin: 'https://xau.example' } });
  assert.equal(bad.headers.get('access-control-allow-origin'), null);
  const noCors = await boot();
  assert.equal((await noCors.call('/api/health', { headers: { Origin: 'https://x.example' } })).headers.get('access-control-allow-origin'), null);
  t.close(); noCors.close();
});

test('cache: HTML và file config phải kiểm tra lại (no-cache); css/js vẫn cache 1 giờ ở production', async () => {
  const t = await boot({ env: 'production' });
  for (const p of ['/', '/index.html', '/config.js', '/configs/nha-trai.config.js']) {
    const res = await t.call(p);
    assert.equal(res.status, 200, p);
    assert.equal(res.headers.get('cache-control'), 'no-cache', p);
    assert.ok(res.headers.get('etag'), p + ' phải có ETag để kiểm tra lại');
  }
  for (const p of ['/css/styles.css', '/js/main.js']) {
    const res = await t.call(p);
    assert.equal(res.status, 200, p);
    assert.match(res.headers.get('cache-control'), /max-age=3600/, p);
  }
  t.close();
});

test('link đẹp: /nha-trai, /nha-gai, /ca-hai mở đúng trang thiệp; dạng chưa chuẩn chuyển 301 về dạng chuẩn; tên lạ vẫn 404', async () => {
  const t = await boot({ env: 'production' });
  const home = await (await t.call('/')).text();
  for (const name of ['nha-trai', 'nha-gai', 'ca-hai']) {
    const res = await t.call('/' + name);
    assert.equal(res.status, 200, name);
    assert.match(res.headers.get('content-type'), /text\/html/, name);
    assert.equal(res.headers.get('cache-control'), 'no-cache', name);   // như mọi file .html: luôn kiểm tra lại bằng ETag
    assert.ok(res.headers.get('etag'), name);
    assert.equal(await res.text(), home, name + ' phải trả đúng trang thiệp (index.html)');
    assert.equal((await t.call('/' + name, { method: 'HEAD' })).status, 200, name + ' (HEAD)');
    // viết hoa, có "/" ở cuối, kèm tham số → 301 về dạng chuẩn và giữ nguyên phần ?query
    for (const [from, to] of [['/' + name + '/', '/' + name], ['/' + name.toUpperCase(), '/' + name], ['/' + name + '/?utm=zalo', '/' + name + '?utm=zalo']]) {
      const r = await t.call(from, { redirect: 'manual' });
      assert.equal(r.status, 301, from);
      assert.equal(r.headers.get('location'), to, from);
    }
  }
  // không nuốt nhầm: tên lạ, đường dẫn con, sai phương thức đều 404; API vẫn chạy như cũ
  for (const p of ['/khong-co', '/nha-trai-2', '/nha-trai/index.html', '/nha-trai/config.js', '/api/nha-trai']) assert.equal((await t.call(p)).status, 404, p);
  assert.equal((await t.call('/nha-trai', { method: 'POST' })).status, 404);
  assert.equal((await t.call('/api/health')).status, 200);
  t.close();
});

test('API lạ → 404 JSON; serve frontend: / và file tĩnh; header bảo mật', async () => {
  const t = await boot();
  const nf = await t.call('/api/khong-co');
  assert.equal(nf.status, 404);
  assert.equal((await nf.json()).error, 'not_found');
  const home = await t.call('/');
  assert.equal(home.status, 200);
  assert.match(await home.text(), /<html lang="vi">/);
  assert.equal(home.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(home.headers.get('x-powered-by'), null);
  assert.equal((await t.call('/js/main.js')).status, 200);
  assert.equal((await t.call('/.env')).status, 404);                              // file ẩn không được phục vụ
  assert.notEqual((await t.call('/..%2f..%2fbackend%2fpackage.json')).status, 200); // không thoát khỏi thư mục frontend
  t.close();
});

test('/admin: phục vụ trang quản trị tĩnh với header chặt, không lộ dữ liệu khi chưa có khoá', async () => {
  const t = await boot();
  const redirect = await t.call('/admin', { redirect: 'manual' });
  assert.equal(redirect.status, 301);
  const page = await t.call('/admin/');
  assert.equal(page.status, 200);
  assert.match(page.headers.get('content-type'), /text\/html/);
  assert.equal(page.headers.get('cache-control'), 'no-store');
  assert.equal(page.headers.get('x-frame-options'), 'DENY');
  assert.match(page.headers.get('x-robots-tag'), /noindex/);
  assert.match(page.headers.get('content-security-policy'), /script-src 'self'/);
  assert.doesNotMatch(page.headers.get('content-security-policy'), /unsafe-inline/);
  const html = await page.text();
  assert.match(html, /name="robots" content="noindex/);
  assert.doesNotMatch(html, /khoa-test/); // khoá thật không bao giờ nằm trong trang
  assert.equal((await t.call('/admin/admin.js')).status, 200);
  assert.equal((await t.call('/admin/admin.css')).status, 200);
  assert.equal((await t.call('/api/admin/rsvps')).status, 401); // trang là giao diện, dữ liệu vẫn sau khoá
  t.close();
});

/* ---------- Mừng cưới (khách tự báo đã chuyển khoản) ---------- */
const giftBody = (over = {}) => ({ site: SITE, couple: 'Minh Khôi & Ngọc Hân', recipient: 'groom', name: 'Bác Hai', amount: 500000, message: 'Mừng hai cháu trăm năm hạnh phúc', ...over });

test('mừng cưới: khách báo → admin thấy đủ tên/số tiền/lời nhắn; công khai không lộ; đối chiếu bật/tắt; CSV đúng', async () => {
  const t = await boot();
  const AUTH = { 'X-Admin-Key': 'khoa-test' };
  const postGift = (body, headers = {}) => t.call('/api/gifts', { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
  const r1 = await postGift(giftBody());
  assert.equal(r1.status, 201);
  const saved = await r1.json();
  assert.equal(saved.ok, true);
  assert.ok(Number.isInteger(saved.id) && !Number.isNaN(Date.parse(saved.createdAt)));
  await new Promise((r) => setTimeout(r, 5));
  assert.equal((await postGift(giftBody({ name: 'Chị Ba', amount: undefined, recipient: 'bride', message: '' }))).status, 201, 'số tiền & lời nhắn là tuỳ chọn');

  const list = await t.call('/api/admin/gifts', { headers: AUTH });
  assert.equal(list.status, 200);
  assert.equal(list.headers.get('cache-control'), 'no-store');
  const data = await list.json();
  assert.equal(data.total, 2);
  assert.deepEqual(data.gifts.map((g) => g.name), ['Chị Ba', 'Bác Hai']);
  assert.deepEqual(data.gifts[1], { id: saved.id, site: SITE, couple: 'Minh Khôi & Ngọc Hân', recipient: 'groom', name: 'Bác Hai', amount: 500000, message: 'Mừng hai cháu trăm năm hạnh phúc', reconciled: false, createdAt: saved.createdAt });
  assert.equal(data.gifts[0].amount, null);

  // không lộ ra API công khai và không lẫn vào RSVP
  assert.deepEqual((await (await t.call('/api/wishes?site=' + SITE)).json()).wishes, []);
  assert.equal((await (await t.call('/api/admin/rsvps', { headers: AUTH })).json()).total, 0);
  assert.equal((await t.call('/api/gifts')).status, 404, 'không có API công khai để đọc lại');

  // đối chiếu
  const patch = (id, body, headers = AUTH) => t.call('/api/admin/gifts/' + id, { method: 'PATCH', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
  assert.equal((await patch(saved.id, { reconciled: true })).status, 200);
  const after = (await (await t.call('/api/admin/gifts', { headers: AUTH })).json()).gifts;
  assert.equal(after.find((g) => g.id === saved.id).reconciled, true);
  assert.equal(after.find((g) => g.id !== saved.id).reconciled, false);
  assert.equal((await patch(saved.id, { reconciled: false })).status, 200);
  assert.equal((await patch(saved.id, { reconciled: 'yes' })).status, 400);
  assert.equal((await patch(saved.id, {})).status, 400);
  assert.equal((await patch('abc', { reconciled: true })).status, 400);
  assert.equal((await patch(999999, { reconciled: true })).status, 404);
  assert.equal((await patch(saved.id, { reconciled: true }, {})).status, 401, 'không khoá → 401');
  assert.equal((await patch(saved.id, { reconciled: true }, { 'X-Admin-Key': 'sai' })).status, 401);
  assert.equal((await t.call('/api/admin/gifts')).status, 401);
  assert.equal((await t.call('/api/admin/gifts?format=csv')).status, 401);

  // lọc theo thiệp + CSV
  assert.equal((await (await t.call('/api/admin/gifts?site=groom:khac', { headers: AUTH })).json()).total, 0);
  assert.equal((await t.call('/api/admin/gifts?site=%3Cx%3E', { headers: AUTH })).status, 400);
  const csv = await t.call('/api/admin/gifts?format=csv', { headers: AUTH });
  assert.match(csv.headers.get('content-type'), /text\/csv/);
  assert.match(csv.headers.get('content-disposition'), /mung-cuoi\.csv/);
  const bytes = new Uint8Array(await csv.arrayBuffer());
  assert.deepEqual([...bytes.slice(0, 3)], [0xEF, 0xBB, 0xBF], 'có BOM UTF-8 để Excel đọc đúng tiếng Việt');
  const text = new TextDecoder('utf-8', { ignoreBOM: true }).decode(bytes).replace(/^\uFEFF/, '');
  const lines = text.trim().split('\r\n');
  assert.equal(lines.length, 3);
  assert.equal(lines[0], 'Thời gian (UTC),Thiệp,Họ tên,Người nhận,Số tiền khách khai (VND),Lời nhắn,Đối chiếu sao kê');
  assert.match(lines[2], /Bác Hai,Chú rể,500000,Mừng hai cháu trăm năm hạnh phúc,Chưa$/);
  assert.match(lines[1], /Chị Ba,Cô dâu,,,Chưa$/, 'không ghi tiền/lời nhắn → ô trống');
  t.close();
});

test('mừng cưới: validate chặt, sai dữ liệu → 400 và không lưu gì; CSV chặn công thức độc hại', async () => {
  const t = await boot();
  const AUTH = { 'X-Admin-Key': 'khoa-test' };
  const postGift = (body, raw) => t.call('/api/gifts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: raw || JSON.stringify(body) });
  const cases = [
    [{ name: '   ' }, 'name'],
    [{ name: undefined }, 'name'],
    [{ name: 'x'.repeat(61) }, 'name'],
    [{ name: 123 }, 'name'],
    [{ message: 'y'.repeat(301) }, 'message'],
    [{ message: 5 }, 'message'],
    [{ amount: 0 }, 'amount'],
    [{ amount: -1000 }, 'amount'],
    [{ amount: 1.5 }, 'amount'],
    [{ amount: '500000' }, 'amount'],
    [{ amount: 10_000_000_001 }, 'amount'],
    [{ amount: Number.MAX_SAFE_INTEGER }, 'amount'],
    [{ recipient: 'both' }, 'recipient'],
    [{ recipient: undefined }, 'recipient'],
    [{ site: 'khong-hop-le' }, 'site'],
    [{ site: undefined }, 'site'],
    [{ site: 'groom:minh-khoi', recipient: 'bride' }, 'recipient'],
    [{ site: 'bride:ngoc-han', recipient: 'groom' }, 'recipient'],
    [{ couple: 'z'.repeat(121) }, 'couple'],
  ];
  for (const [over, field] of cases) {
    const res = await postGift(giftBody(over));
    assert.equal(res.status, 400, JSON.stringify(over));
    assert.ok((await res.json()).details[field], `phải báo lỗi ở trường ${field}: ${JSON.stringify(over)}`);
  }
  for (const raw of ['{', '[]', 'null', '"x"']) assert.equal((await postGift(null, raw)).status, 400, raw);
  assert.equal((await (await t.call('/api/admin/gifts', { headers: AUTH })).json()).total, 0, 'không dòng nào được lưu');

  // hợp lệ ở biên: thiệp một bên đúng người nhận; amount = trần; null được phép; trường lạ bị bỏ qua
  assert.equal((await postGift(giftBody({ site: 'groom:minh-khoi', recipient: 'groom', amount: 10_000_000_000 }))).status, 201);
  assert.equal((await postGift(giftBody({ site: 'bride:ngoc-han', recipient: 'bride', amount: null }))).status, 201);
  assert.equal((await postGift(giftBody({ reconciled: true, id: 1, createdAt: '2000-01-01T00:00:00.000Z' }))).status, 201);
  const gifts = (await (await t.call('/api/admin/gifts', { headers: AUTH })).json()).gifts;
  assert.equal(gifts.length, 3);
  const extra = gifts.find((g) => g.site === SITE);
  assert.equal(extra.reconciled, false, 'khách không tự đánh dấu đã đối chiếu được');
  assert.notEqual(extra.createdAt, '2000-01-01T00:00:00.000Z', 'giờ do server quyết định');
  assert.equal(extra.id > 1 || gifts.length === 3, true);

  // công thức độc hại trong tên/lời nhắn bị vô hiệu khi xuất CSV
  await postGift(giftBody({ name: '=HYPERLINK("http://x")', message: '+cmd|calc' }));
  const text = await (await t.call('/api/admin/gifts?format=csv', { headers: AUTH })).text();
  assert.match(text, /"'=HYPERLINK\(""http:\/\/x""\)"/);
  assert.match(text, /'\+cmd\|calc/);
  t.close();
});

test('mừng cưới: có giới hạn tốc độ (429) và dùng chung quy tắc với RSVP', async () => {
  const t = await boot({ rateLimit: { windowMs: 60000, postsPerWindow: 2 } });
  const postGift = () => t.call('/api/gifts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(giftBody()) });
  assert.equal((await postGift()).status, 201);
  assert.equal((await postGift()).status, 201);
  const res = await postGift();
  assert.equal(res.status, 429);
  assert.equal((await res.json()).error, 'rate_limited');
  t.close();
});
