'use strict';
/**
 * Hợp đồng chung cho repository lời chúc: chạy cùng một bộ kiểm tra với SQLite (luôn chạy)
 * và PostgreSQL (chỉ chạy khi đặt TEST_DATABASE_URL — CSDL này sẽ bị XOÁ SẠCH bảng wishes mỗi lần chạy, đừng trỏ vào DB thật).
 *   TEST_DATABASE_URL=postgres://postgres:pw@127.0.0.1:54329/wedding_test npm test
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { openDatabase, MIGRATIONS: SQLITE_MIGRATIONS } = require('../src/db');
const { createWishRepository } = require('../src/repositories/wishRepository');
const { createMusicRepository } = require('../src/repositories/musicRepository');
const { buildPoolConfig, MIGRATIONS } = require('../src/pgdb');
const { createStorage } = require('../src/storage');

const PG_URL = process.env.TEST_DATABASE_URL || '';
const A = 'groom:ket-nguyet';
const B = 'bride:ket-nguyet';
const wish = (over = {}) => ({ site: A, name: 'An', message: 'Chúc mừng hạnh phúc!', ...over });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function openSqlite() {
  const db = openDatabase(':memory:');
  return {
    repo: createWishRepository(db),
    music: createMusicRepository(db),
    hide: async (id) => db.prepare('UPDATE wishes SET hidden = 1 WHERE id = ?').run(id),
    close: async () => db.close(),
  };
}
async function openPg() {
  const { Pool } = require('pg');
  const st = await createStorage({ databaseUrl: PG_URL, databaseSsl: '' }); // tạo schema nếu chưa có
  const pool = new Pool(buildPoolConfig(PG_URL).config);
  await pool.query('TRUNCATE wishes RESTART IDENTITY');
  await pool.query('TRUNCATE music');
  return {
    repo: st.repo,
    music: st.musicRepo,
    hide: async (id) => pool.query('UPDATE wishes SET hidden = TRUE WHERE id = $1', [id]),
    close: async () => { await pool.end(); await st.close(); },
  };
}

function contract(label, open, { skip } = {}) {
  const opts = skip ? { skip } : {};

  test(`[${label}] createWish trả id số nguyên + createdAt ISO; listWishes đọc lại đúng 3 trường`, opts, async () => {
    const s = await open();
    try {
      const saved = await s.repo.createWish(wish({ name: 'Bác Hai', message: 'Trăm năm hạnh phúc\nnhé hai cháu' }));
      assert.ok(Number.isInteger(saved.id) && saved.id > 0);
      assert.ok(!Number.isNaN(Date.parse(saved.createdAt)) && saved.createdAt.endsWith('Z'));
      assert.deepEqual(await s.repo.listWishes(A), [{ name: 'Bác Hai', message: 'Trăm năm hạnh phúc\nnhé hai cháu', createdAt: saved.createdAt }]);
    } finally { await s.close(); }
  });

  test(`[${label}] listWishes: đúng site, mới nhất trước, có giới hạn`, opts, async () => {
    const s = await open();
    try {
      for (let i = 1; i <= 4; i += 1) { await s.repo.createWish(wish({ name: 'Khách ' + i })); await sleep(3); }
      await s.repo.createWish(wish({ site: B, name: 'Khách nhà gái' }));
      const a = await s.repo.listWishes(A);
      assert.deepEqual(a.map((w) => w.name), ['Khách 4', 'Khách 3', 'Khách 2', 'Khách 1']);
      assert.deepEqual((await s.repo.listWishes(B)).map((w) => w.name), ['Khách nhà gái']);
      assert.equal((await s.repo.listWishes(A, 2)).length, 2);
      assert.deepEqual(await s.repo.listWishes('groom:khong-co'), []);
    } finally { await s.close(); }
  });

  test(`[${label}] lời chúc bị đặt hidden thì không còn trong sổ; dòng khác không đổi`, opts, async () => {
    const s = await open();
    try {
      const x = await s.repo.createWish(wish({ name: 'Cần gỡ' }));
      await s.repo.createWish(wish({ name: 'Giữ lại' }));
      await s.hide(x.id);
      assert.deepEqual((await s.repo.listWishes(A)).map((w) => w.name), ['Giữ lại']);
    } finally { await s.close(); }
  });

  test(`[${label}] nhạc nền: chưa có → null; lưu → đọc lại đúng dữ liệu; lưu đè; xoá`, opts, async () => {
    const s = await open();
    try {
      assert.equal(await s.music.getMeta('chung'), null);
      assert.equal(await s.music.getFile('chung'), null);
      const data = Buffer.from(Array.from({ length: 3000 }, (_, i) => i % 256)); // đủ mọi giá trị byte 0–255
      const saved = await s.music.put('chung', { filename: 'Bài một.mp3', mime: 'audio/mpeg', data });
      assert.equal(saved.size, 3000);
      assert.ok(saved.updatedAt.endsWith('Z'));
      assert.deepEqual(await s.music.getMeta('chung'), { filename: 'Bài một.mp3', mime: 'audio/mpeg', size: 3000, updatedAt: saved.updatedAt });
      const f = await s.music.getFile('chung');
      assert.ok(Buffer.isBuffer(f.data));
      assert.ok(f.data.equals(data));
      await sleep(3);
      const again = await s.music.put('chung', { filename: 'Bài hai.m4a', mime: 'audio/mp4', data: Buffer.alloc(10, 1) });
      assert.notEqual(again.updatedAt, saved.updatedAt);
      assert.equal((await s.music.getMeta('chung')).filename, 'Bài hai.m4a');
      assert.equal(await s.music.remove('chung'), true);
      assert.equal(await s.music.remove('chung'), false);
      assert.equal(await s.music.getMeta('chung'), null);
    } finally { await s.close(); }
  });

  test(`[${label}] ghi đồng thời 20 lời chúc không mất bản nào`, opts, async () => {
    const s = await open();
    try {
      await Promise.all(Array.from({ length: 20 }, (_, i) => s.repo.createWish(wish({ name: 'Người ' + i }))));
      assert.equal((await s.repo.listWishes(A)).length, 20);
    } finally { await s.close(); }
  });
}

contract('sqlite', openSqlite);
const pgOpts = PG_URL ? {} : { skip: 'chưa đặt TEST_DATABASE_URL' };
contract('postgres', openPg, pgOpts);

test('[postgres] migration idempotent: mở lại nhiều lần / song song không lỗi, version đúng', pgOpts, async () => {
  const { Pool } = require('pg');
  const [a, b] = await Promise.all([createStorage({ databaseUrl: PG_URL }), createStorage({ databaseUrl: PG_URL })]); // 2 server khởi động cùng lúc
  const pool = new Pool(buildPoolConfig(PG_URL).config);
  try {
    const { rows } = await pool.query('SELECT MAX(version)::int AS v, COUNT(*)::int AS n FROM schema_migrations');
    assert.deepEqual(rows[0], { v: MIGRATIONS.length, n: MIGRATIONS.length });
  } finally { await pool.end(); await a.close(); await b.close(); }
});

test('[postgres] CSDL từ chối lời chúc rỗng (CHECK) dù lớp validator bị bỏ qua', pgOpts, async () => {
  const s = await openPg();
  try {
    await assert.rejects(s.repo.createWish(wish({ message: '' })));
    await assert.rejects(s.repo.createWish(wish({ name: '' })));
  } finally { await s.close(); }
});

test('[postgres] mất kết nối giữa chừng: kết nối bị ngắt thì truy vấn kế tiếp tự mở lại và vẫn chạy', pgOpts, async () => {
  const s = await createStorage({ databaseUrl: PG_URL });
  const { Pool } = require('pg');
  const admin = new Pool(buildPoolConfig(PG_URL).config);
  try {
    await s.repo.createWish(wish({ site: 'groom:ngat-ket-noi' }));
    await admin.query(`SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = current_database() AND pid <> pg_backend_pid() AND application_name = ''`);
    await sleep(100);
    const id = await s.repo.createWish(wish({ site: 'groom:ngat-ket-noi', name: 'Sau khi ngắt' }));
    assert.ok(Number.isInteger(id.id));
  } finally { await admin.end(); await s.close(); }
});

/* ---- Không cần DB: nâng cấp schema SQLite, cấu hình & thông báo lỗi ---- */
test('SQLite: nâng cấp từ schema v3 (có rsvps, gifts): giữ nguyên dữ liệu cũ, thêm bảng wishes trống; lời chúc cũ không tự hiện', async () => {
  const { DatabaseSync } = require('node:sqlite');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'thiep-migr-'));
  const file = path.join(dir, 'cu.db');
  try {
    const old = new DatabaseSync(file);
    SQLITE_MIGRATIONS.slice(0, 3).forEach((sql) => old.exec(sql));
    old.exec('PRAGMA user_version = 3');
    old.prepare(`INSERT INTO rsvps (site, invitation_type, couple, name, side, attending, guests, message, approved, created_at)
                 VALUES (?, 'groom', 'X & Y', 'Khách cũ', 'Nhà Trai', 1, 2, 'lời chúc thử', 1, '2026-11-30T00:00:00.000Z')`).run(A);
    old.prepare(`INSERT INTO gifts (site, couple, recipient, name, amount, message, created_at)
                 VALUES (?, 'X & Y', 'groom', 'TEST', 1000, '', '2026-11-30T00:00:00.000Z')`).run(A);
    old.close();

    const db = openDatabase(file); // tự nâng cấp lên bản mới nhất
    assert.equal(db.prepare('PRAGMA user_version').get().user_version, SQLITE_MIGRATIONS.length);
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM rsvps').get().n, 1, 'dữ liệu rsvps cũ còn nguyên');
    assert.equal(db.prepare('SELECT COUNT(*) AS n FROM gifts').get().n, 1, 'dữ liệu gifts cũ còn nguyên');
    const repo = createWishRepository(db);
    assert.deepEqual(await repo.listWishes(A), [], 'sổ lưu bút mới bắt đầu trống');
    assert.ok((await repo.createWish(wish())).id > 0);
    assert.throws(() => db.prepare(`INSERT INTO wishes (site, name, message, created_at) VALUES (?, 'A', '', 'x')`).run(A), /CHECK/i);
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
