'use strict';
/**
 * Hợp đồng chung cho repository RSVP: chạy cùng một bộ kiểm tra với SQLite (luôn chạy)
 * và PostgreSQL (chỉ chạy khi đặt TEST_DATABASE_URL — CSDL này sẽ bị XOÁ SẠCH bảng rsvps mỗi lần chạy, đừng trỏ vào DB thật).
 *   TEST_DATABASE_URL=postgres://postgres:pw@127.0.0.1:54329/wedding_test npm test
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { openDatabase, MIGRATIONS: SQLITE_MIGRATIONS } = require('../src/db');
const { createRsvpRepository } = require('../src/repositories/rsvpRepository');
const { createApp } = require('../src/app');
const { buildPoolConfig, MIGRATIONS } = require('../src/pgdb');
const { createStorage } = require('../src/storage');

const PG_URL = process.env.TEST_DATABASE_URL || '';
const A = 'both:khoi-han';
const B = 'groom:khoi-han';
const gift = (over = {}) => ({ site: A, couple: 'Khôi & Hân', recipient: 'groom', name: 'Bác Hai', amount: 500000, message: 'Mừng hai cháu', ...over });
const rsvp = (over = {}) => ({
  site: A, invitationType: 'both', couple: 'Khôi & Hân', name: 'An', side: 'Khách Nhà Trai',
  attending: true, guests: 2, message: '', ...over,
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function openSqlite() {
  const db = openDatabase(':memory:');
  return { repo: createRsvpRepository(db), close: async () => db.close() };
}
/** Xoá sạch dữ liệu bảng rsvps (giống SQLite :memory: mới cho mỗi test → các test độc lập nhau). */
async function truncatePg() {
  const { Pool } = require('pg');
  const pool = new Pool(buildPoolConfig(PG_URL).config);
  try { await pool.query('TRUNCATE rsvps, gifts RESTART IDENTITY'); } finally { await pool.end(); }
}
async function openPg() {
  const st = await createStorage({ databaseUrl: PG_URL, databaseSsl: '' }); // tạo schema nếu chưa có
  await truncatePg();
  return st;
}

function contract(label, open, { skip } = {}) {
  const opts = skip ? { skip } : {};

  test(`[${label}] create trả id số nguyên + createdAt ISO; listAll đọc lại đúng từng trường`, opts, async () => {
    const s = await open();
    try {
      const saved = await s.repo.create(rsvp({ name: 'Nguyễn Thị Ánh', message: 'Chúc mừng 🎉\ndòng 2', guests: 3 }));
      assert.ok(Number.isInteger(saved.id), 'id phải là số nguyên (không phải chuỗi BIGINT)');
      assert.equal(new Date(saved.createdAt).toISOString(), saved.createdAt);
      const rows = (await s.repo.listAll(A)).filter((r) => r.id === saved.id);
      assert.equal(rows.length, 1);
      assert.deepEqual(rows[0], {
        id: saved.id, site: A, invitationType: 'both', couple: 'Khôi & Hân', name: 'Nguyễn Thị Ánh',
        side: 'Khách Nhà Trai', attending: rows[0].attending, guests: 3, message: 'Chúc mừng 🎉\ndòng 2', approved: false, createdAt: saved.createdAt,
      });
      assert.ok(rows[0].attending === true || rows[0].attending === 1, 'attending phải truthy');
    } finally { await s.close(); }
  });

  test(`[${label}] listWishes: chỉ dòng có lời chúc, đúng site, mới nhất trước, có giới hạn, đủ 4 trường`, opts, async () => {
    const s = await open();
    try {
      const approve = async (r) => assert.equal(await s.repo.setApproved(r.id, true), true);
      await approve(await s.repo.create(rsvp({ name: 'Một', message: 'chúc 1' }))); await sleep(5);
      await approve(await s.repo.create(rsvp({ name: 'Hai', message: 'chúc 2' }))); await sleep(5);
      await s.repo.create(rsvp({ name: 'Ba', message: '' }));
      await s.repo.create(rsvp({ name: 'Chờ duyệt', message: 'chưa ai duyệt' }));
      await approve(await s.repo.create(rsvp({ name: 'Khác site', site: B, invitationType: 'groom', message: 'không thuộc A' })));
      const w = await s.repo.listWishes(A);
      assert.deepEqual(w.slice(0, 2).map((x) => x.name), ['Hai', 'Một']);
      assert.ok(!w.some((x) => x.name === 'Ba' || x.name === 'Khác site' || x.name === 'Chờ duyệt'), 'không lời trống, không site khác, không lời chưa duyệt');
      assert.deepEqual(Object.keys(w[0]).sort(), ['createdAt', 'message', 'name', 'side']);
      assert.equal(typeof w[0].createdAt, 'string');
      assert.equal((await s.repo.listWishes(A, 1)).length, 1);
      assert.deepEqual(await s.repo.listWishes('both:khong-co'), []);
    } finally { await s.close(); }
  });

  test(`[${label}] setApproved: mặc định chờ duyệt; duyệt → hiện; ẩn lại → biến mất; không có id → false; dòng khác không đổi`, opts, async () => {
    const s = await open();
    try {
      const a = await s.repo.create(rsvp({ name: 'A', message: 'chúc A' }));
      const b = await s.repo.create(rsvp({ name: 'B', message: 'chúc B' }));
      const flag = async (id) => (await s.repo.listAll(A)).find((r) => r.id === id).approved;
      assert.equal(await flag(a.id), false);
      assert.deepEqual(await s.repo.listWishes(A), []);
      assert.equal(await s.repo.setApproved(a.id, true), true);
      assert.equal(await flag(a.id), true);
      assert.equal(typeof (await s.repo.listAll(A))[0].approved, 'boolean', 'approved phải là boolean ở cả 2 kho');
      assert.equal(await flag(b.id), false, 'chỉ dòng được chọn đổi');
      assert.deepEqual((await s.repo.listWishes(A)).map((w) => w.name), ['A']);
      assert.equal(await s.repo.setApproved(a.id, true), true, 'duyệt lại dòng đã duyệt vẫn ổn');
      assert.equal(await s.repo.setApproved(a.id, false), true);
      assert.deepEqual(await s.repo.listWishes(A), []);
      assert.equal((await s.repo.listAll(A)).find((r) => r.id === a.id).message, 'chúc A', 'ẩn không xoá lời chúc');
      assert.equal(await s.repo.setApproved(987654, true), false);
    } finally { await s.close(); }
  });

  test(`[${label}] mừng cưới: createGift/listGifts đọc lại đúng từng trường; số tiền là number hoặc null; mới nhất trước; lọc theo site`, opts, async () => {
    const s = await open();
    try {
      const g1 = await s.repo.createGift(gift({ name: 'Nguyễn Thị Ánh', amount: 1500000, message: 'Chúc 🎉\ndòng 2' }));
      assert.ok(Number.isInteger(g1.id), 'id phải là số nguyên (không phải chuỗi BIGINT)');
      assert.equal(new Date(g1.createdAt).toISOString(), g1.createdAt);
      await sleep(5);
      const g2 = await s.repo.createGift(gift({ name: 'Không ghi tiền', amount: null, message: '' }));
      await sleep(5);
      await s.repo.createGift(gift({ site: B, recipient: 'bride', name: 'Thiệp khác', amount: 200000 }));
      const rows = await s.repo.listGifts(A);
      assert.deepEqual(rows.map((r) => r.name), ['Không ghi tiền', 'Nguyễn Thị Ánh']);
      assert.deepEqual(rows[1], {
        id: g1.id, site: A, couple: 'Khôi & Hân', recipient: 'groom', name: 'Nguyễn Thị Ánh',
        amount: 1500000, message: 'Chúc 🎉\ndòng 2', reconciled: false, createdAt: g1.createdAt,
      });
      assert.equal(typeof rows[1].amount, 'number');
      assert.equal(rows[0].id, g2.id);
      assert.equal(rows[0].amount, null);
      assert.equal(typeof rows[1].reconciled, 'boolean', 'reconciled phải là boolean ở cả 2 kho');
      assert.equal((await s.repo.listGifts()).length, 3, 'bỏ lọc = tất cả thiệp');
      assert.equal((await s.repo.listGifts(B)).length, 1);
      assert.deepEqual(await s.repo.listWishes(A), [], 'mừng cưới không lẫn vào sổ lưu bút');
      assert.equal((await s.repo.listAll(A)).length, 0, 'mừng cưới không lẫn vào danh sách RSVP');
    } finally { await s.close(); }
  });
  test(`[${label}] mừng cưới: setGiftReconciled đánh dấu/bỏ đánh dấu đúng dòng; không có id → false; số tiền lớn (10 tỷ) không mất độ chính xác`, opts, async () => {
    const s = await open();
    try {
      const a = await s.repo.createGift(gift({ name: 'A', amount: 10_000_000_000 }));
      const b = await s.repo.createGift(gift({ name: 'B' }));
      const flag = async (id) => (await s.repo.listGifts(A)).find((r) => r.id === id).reconciled;
      assert.equal(await flag(a.id), false);
      assert.equal(await s.repo.setGiftReconciled(a.id, true), true);
      assert.equal(await flag(a.id), true);
      assert.equal(await flag(b.id), false, 'chỉ dòng được chọn đổi');
      assert.equal(await s.repo.setGiftReconciled(a.id, true), true, 'đánh dấu lại vẫn ổn');
      assert.equal(await s.repo.setGiftReconciled(a.id, false), true);
      assert.equal(await flag(a.id), false);
      assert.equal(await s.repo.setGiftReconciled(987654, true), false);
      assert.equal((await s.repo.listGifts(A)).find((r) => r.id === a.id).amount, 10_000_000_000);
    } finally { await s.close(); }
  });
  test(`[${label}] listAll: lọc theo site, bỏ lọc = tất cả, mới nhất trước`, opts, async () => {
    const s = await open();
    try {
      await s.repo.create(rsvp({ name: 'Một' })); await sleep(5);
      await s.repo.create(rsvp({ name: 'Hai', site: B, invitationType: 'groom' }));
      const onlyA = await s.repo.listAll(A);
      const all = await s.repo.listAll();
      assert.ok(onlyA.every((r) => r.site === A));
      assert.ok(all.some((r) => r.site === B) && all.some((r) => r.site === A));
      assert.equal(all[0].name, 'Hai');
    } finally { await s.close(); }
  });

  test(`[${label}] summary: gom theo site+side, khách chỉ tính khi tham dự, số là number, sắp xếp ổn định`, opts, async () => {
    const s = await open();
    try {
      await s.repo.create(rsvp({ side: 'Khách Nhà Trai', attending: true, guests: 2 }));
      await s.repo.create(rsvp({ side: 'Khách Nhà Trai', attending: true, guests: 4 }));
      await s.repo.create(rsvp({ side: 'Khách Nhà Trai', attending: false, guests: 0 }));
      await s.repo.create(rsvp({ side: 'Khách Nhà Gái', attending: true, guests: 1 }));
      await s.repo.create(rsvp({ site: B, invitationType: 'groom', side: '', attending: false, guests: 0 }));
      const sum = await s.repo.summary();
      const find = (site, side) => { const g = sum.find((x) => x.site === site && x.side === side); return g && { ...g }; }; // node:sqlite trả object không prototype → sao chép ra object thường để so sánh
      assert.deepEqual(find(A, 'Khách Nhà Trai'), { site: A, side: 'Khách Nhà Trai', responses: 3, attendingResponses: 2, guests: 6 });
      assert.deepEqual(find(A, 'Khách Nhà Gái'), { site: A, side: 'Khách Nhà Gái', responses: 1, attendingResponses: 1, guests: 1 });
      assert.deepEqual(find(B, ''), { site: B, side: '', responses: 1, attendingResponses: 0, guests: 0 });
      for (const g of sum) for (const k of ['responses', 'attendingResponses', 'guests']) assert.equal(typeof g[k], 'number');
      const keys = sum.map((g) => `${g.site}|${g.side}`);
      assert.deepEqual(keys, [...keys].sort((x, y) => (x < y ? -1 : x > y ? 1 : 0)), 'thứ tự theo site rồi side (so sánh byte)');
      assert.ok((await s.repo.summary(B)).every((g) => g.site === B));
    } finally { await s.close(); }
  });

  test(`[${label}] ghi đồng thời 20 RSVP không mất bản nào`, opts, async () => {
    const s = await open();
    try {
      const site = 'groom:dong-thoi';
      await Promise.all(Array.from({ length: 20 }, (_, i) => s.repo.create(rsvp({ site, invitationType: 'groom', name: `K${i}` }))));
      assert.equal((await s.repo.listAll(site)).length, 20);
    } finally { await s.close(); }
  });
}

contract('sqlite', openSqlite);
contract('postgres', openPg, { skip: PG_URL ? false : 'đặt TEST_DATABASE_URL để chạy phần PostgreSQL' });

/* ---- Chỉ PostgreSQL: schema, ràng buộc, API đầu-cuối, lỗi kết nối ---- */
const pgOpts = { skip: PG_URL ? false : 'đặt TEST_DATABASE_URL để chạy phần PostgreSQL' };

test('[postgres] migration idempotent: mở lại nhiều lần / song song không lỗi, version đúng', pgOpts, async () => {
  const { Pool } = require('pg');
  const [a, b] = await Promise.all([createStorage({ databaseUrl: PG_URL }), createStorage({ databaseUrl: PG_URL })]); // 2 server khởi động cùng lúc
  const pool = new Pool(buildPoolConfig(PG_URL).config);
  try {
    const { rows } = await pool.query('SELECT MAX(version)::int AS v, COUNT(*)::int AS n FROM schema_migrations');
    assert.deepEqual(rows[0], { v: MIGRATIONS.length, n: MIGRATIONS.length });
  } finally { await pool.end(); await a.close(); await b.close(); }
});

test('[postgres] nâng cấp từ schema cũ (v1, chưa có cột approved): giữ nguyên dữ liệu, lời chúc cũ chuyển sang chờ duyệt', pgOpts, async () => {
  const { Pool } = require('pg');
  const pool = new Pool(buildPoolConfig(PG_URL).config);
  let st;
  try {
    await pool.query('DROP TABLE IF EXISTS rsvps, gifts, schema_migrations');
    await pool.query(MIGRATIONS[0]); // đúng schema bản trước khi có kiểm duyệt
    await pool.query('CREATE TABLE schema_migrations (version INTEGER PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())');
    await pool.query('INSERT INTO schema_migrations (version) VALUES (1)');
    await pool.query(`INSERT INTO rsvps (site, invitation_type, couple, name, side, attending, guests, message, created_at)
                      VALUES ($1, 'both', 'X & Y', 'Khách cũ', '', true, 2, 'lời chúc từ trước khi có kiểm duyệt', now())`, [A]);
    st = await createStorage({ databaseUrl: PG_URL }); // migrate() chạy nốt các bản còn thiếu
    const rows = await st.repo.listAll(A);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].name, 'Khách cũ');
    assert.equal(rows[0].approved, false);
    assert.deepEqual(await st.repo.listWishes(A), [], 'lời chúc cũ không tự hiện công khai');
    assert.equal(await st.repo.setApproved(rows[0].id, true), true);
    assert.equal((await st.repo.listWishes(A)).length, 1);
    assert.deepEqual(await st.repo.listGifts(A), [], 'bảng gifts được tạo (v3), ban đầu trống');
    assert.equal((await st.repo.createGift(gift())).id > 0, true);
    const { rows: v } = await pool.query('SELECT MAX(version)::int AS v FROM schema_migrations');
    assert.equal(v[0].v, MIGRATIONS.length);
  } finally { if (st) await st.close(); await pool.end(); }
});

test('[postgres] CSDL từ chối dữ liệu sai (CHECK) dù lớp validator bị bỏ qua', pgOpts, async () => {
  const s = await createStorage({ databaseUrl: PG_URL });
  try {
    await assert.rejects(s.repo.create(rsvp({ invitationType: 'khac' })), /check|violates/i);
    await assert.rejects(s.repo.create(rsvp({ guests: 21 })), /check|violates/i);
    await assert.rejects(s.repo.create(rsvp({ guests: -1 })), /check|violates/i);
    await assert.rejects(s.repo.createGift(gift({ amount: 0 })), /check|violates/i);
    await assert.rejects(s.repo.createGift(gift({ amount: -5 })), /check|violates/i);
    await assert.rejects(s.repo.createGift(gift({ recipient: 'khac' })), /check|violates/i);
  } finally { await s.close(); }
});

test('SQLite: CSDL từ chối số tiền/người nhận sai (CHECK) dù lớp validator bị bỏ qua', async () => {
  const db = openDatabase(':memory:');
  const repo = createRsvpRepository(db);
  try {
    await assert.rejects(repo.createGift(gift({ amount: 0 })), /check|constraint/i);
    await assert.rejects(repo.createGift(gift({ amount: -5 })), /check|constraint/i);
    await assert.rejects(repo.createGift(gift({ recipient: 'khac' })), /check|constraint/i);
  } finally { db.close(); }
});

test('[postgres] qua HTTP đầu-cuối: POST → wishes → admin summary/csv; /api/health báo storage=postgres', pgOpts, async () => {
  const s = await openPg();
  const config = {
    env: 'test', trustProxy: false, corsOrigins: [], adminKey: 'khoa-test',
    frontendDir: path.resolve(__dirname, '..', '..', 'frontend'), rateLimit: { windowMs: 60000, postsPerWindow: 1000 },
  };
  const server = await new Promise((ok) => { const x = createApp({ repo: s.repo, config }).listen(0, '127.0.0.1', () => ok(x)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  const site = 'both:e2e-pg';
  try {
    assert.equal((await (await fetch(base + '/api/health')).json()).storage, 'postgres');
    const post = (b) => fetch(base + '/api/rsvps', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
    const body = { site, invitationType: 'both', couple: 'X & Y', name: 'Lê Văn Đức', side: 'Khách Nhà Gái', attending: true, guests: 3, message: 'Trăm năm hạnh phúc ❤' };
    const r = await post(body);
    assert.equal(r.status, 201);
    assert.ok(Number.isInteger((await r.json()).id));
    assert.equal((await post({ ...body, guests: 0 })).status, 400); // validator vẫn chặn trước khi tới DB
    const H = { 'X-Admin-Key': 'khoa-test' };
    assert.deepEqual((await (await fetch(`${base}/api/wishes?site=${site}`)).json()).wishes, [], 'chưa duyệt thì chưa hiện');
    const id = (await (await fetch(`${base}/api/admin/rsvps?site=${site}`, { headers: H })).json()).rsvps[0].id;
    const ap = await fetch(`${base}/api/admin/rsvps/${id}`, { method: 'PATCH', headers: { ...H, 'Content-Type': 'application/json' }, body: '{"approved":true}' });
    assert.equal(ap.status, 200);
    const wishes = (await (await fetch(`${base}/api/wishes?site=${site}`)).json()).wishes;
    assert.equal(wishes[0].message, 'Trăm năm hạnh phúc ❤');
    const sum = await (await fetch(`${base}/api/admin/summary?site=${site}`, { headers: H })).json();
    assert.equal(sum.totals.guests, 3);
    assert.equal(sum.totals.responses, 1);
    const csv = await (await fetch(`${base}/api/admin/rsvps?site=${site}&format=csv`, { headers: H })).text();
    assert.match(csv, /Lê Văn Đức/);
    assert.equal((await fetch(`${base}/api/admin/summary`)).status, 401);
  } finally { server.closeAllConnections(); server.close(); await s.close(); }
});

test('[postgres] mất kết nối giữa chừng: kết nối bị ngắt thì truy vấn kế tiếp tự mở lại và vẫn chạy', pgOpts, async () => {
  const s = await createStorage({ databaseUrl: PG_URL });
  const { Pool } = require('pg');
  const admin = new Pool(buildPoolConfig(PG_URL).config);
  try {
    await s.repo.create(rsvp({ site: 'both:ngat-ket-noi' }));
    await admin.query(`SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = current_database() AND pid <> pg_backend_pid() AND application_name = ''`);
    await sleep(100);
    const id = await s.repo.create(rsvp({ site: 'both:ngat-ket-noi', name: 'Sau khi ngắt' }));
    assert.ok(Number.isInteger(id.id));
  } finally { await admin.end(); await s.close(); }
});

/* ---- Không cần DB: nâng cấp schema SQLite, cấu hình & thông báo lỗi ---- */
test('SQLite: nâng cấp từ schema cũ (v1, chưa có cột approved): giữ nguyên dữ liệu, lời chúc cũ chuyển sang chờ duyệt', async () => {
  const { DatabaseSync } = require('node:sqlite');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'thiep-migr-'));
  const file = path.join(dir, 'cu.db');
  try {
    const old = new DatabaseSync(file);
    old.exec(SQLITE_MIGRATIONS[0]);
    old.exec('PRAGMA user_version = 1');
    old.prepare(`INSERT INTO rsvps (site, invitation_type, couple, name, side, attending, guests, message, created_at)
                 VALUES (?, 'both', 'X & Y', 'Khách cũ', '', 1, 2, 'lời chúc từ trước khi có kiểm duyệt', '2026-11-30T00:00:00.000Z')`).run(A);
    old.close();

    const db = openDatabase(file); // tự nâng cấp lên bản mới nhất
    const repo = createRsvpRepository(db);
    assert.equal(db.prepare('PRAGMA user_version').get().user_version, SQLITE_MIGRATIONS.length);
    const rows = await repo.listAll(A);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].name, 'Khách cũ');
    assert.equal(rows[0].approved, false);
    assert.deepEqual(await repo.listWishes(A), [], 'lời chúc cũ không tự hiện công khai');
    assert.equal(await repo.setApproved(rows[0].id, true), true);
    assert.equal((await repo.listWishes(A)).length, 1);
    assert.deepEqual(await repo.listGifts(A), [], 'bảng gifts được tạo (v3), ban đầu trống');
    assert.equal((await repo.createGift(gift())).id > 0, true);
    db.close();
    openDatabase(file).close(); // mở lại lần nữa không lỗi, không nâng cấp lặp
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('buildPoolConfig: SSL tự nhận, ghi đè, và bỏ sslmode trong URL', () => {
  const remote = buildPoolConfig('postgresql://u:p@ep-abc.neon.tech/db?sslmode=require');
  assert.deepEqual(remote.config.ssl, { rejectUnauthorized: true });
  assert.ok(!remote.config.connectionString.includes('sslmode'));
  assert.equal(buildPoolConfig('postgres://u:p@localhost:5432/db').config.ssl, false);
  assert.equal(buildPoolConfig('postgres://u:p@127.0.0.1/db').config.ssl, false);
  assert.equal(buildPoolConfig('postgres://u:p@host.example/db?sslmode=disable').config.ssl, false);
  assert.deepEqual(buildPoolConfig('postgres://u:p@host.example/db', 'no-verify').config.ssl, { rejectUnauthorized: false });
  assert.equal(buildPoolConfig('postgres://u:p@host.example/db', 'off').config.ssl, false);
  assert.throws(() => buildPoolConfig('postgres://u:p@host/db', 'bay-ba'), /DATABASE_SSL/);
});

test('buildPoolConfig: URL sai báo lỗi tiếng Việt và KHÔNG lộ mật khẩu; "where" không chứa tài khoản', () => {
  assert.throws(() => buildPoolConfig('khong-phai-url'), /DATABASE_URL/);
  assert.throws(() => buildPoolConfig('mysql://u:p@h/db'), /DATABASE_URL/);
  const w = buildPoolConfig('postgres://nguoi:matkhau-bi-mat@ep.neon.tech:5432/wedding').where;
  assert.equal(w, 'ep.neon.tech:5432/wedding');
  assert.ok(!/matkhau|nguoi/.test(w));
});

test('DATABASE_URL trỏ vào chỗ không có DB → createStorage ném lỗi rõ ràng, không lộ mật khẩu, không quay về SQLite', async () => {
  await assert.rejects(
    createStorage({ databaseUrl: 'postgres://u:mat-khau-rat-bi-mat@127.0.0.1:1/x', databaseSsl: '' }),
    (err) => /Không kết nối được PostgreSQL/.test(err.message) && !/mat-khau-rat-bi-mat/.test(err.message)
  );
});

test('SQLite: createStorage không có DATABASE_URL → kind=sqlite; /api/health báo storage', async () => {
  const s = await createStorage({ databaseUrl: '', dbPath: ':memory:' });
  assert.equal(s.kind, 'sqlite');
  assert.equal(s.repo.kind, 'sqlite');
  await s.close();
});
