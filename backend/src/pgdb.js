'use strict';
/**
 * Kết nối PostgreSQL (Neon, Supabase, Render Postgres…) qua biến DATABASE_URL và tự nâng cấp schema.
 * Thêm thay đổi schema = thêm 1 phần tử vào MIGRATIONS (bảng schema_migrations nhớ đã chạy tới bản nào).
 */
const { Pool } = require('pg');

const MIGRATIONS = [
  /* v1: bảng RSVP — cùng cấu trúc với bản SQLite. Lời chúc chính là các dòng RSVP có message khác rỗng. */
  `CREATE TABLE rsvps (
     id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
     site            TEXT        NOT NULL,
     invitation_type TEXT        NOT NULL CHECK (invitation_type IN ('groom', 'bride', 'both')),
     couple          TEXT        NOT NULL DEFAULT '',
     name            TEXT        NOT NULL,
     side            TEXT        NOT NULL DEFAULT '',
     attending       BOOLEAN     NOT NULL,
     guests          INTEGER     NOT NULL DEFAULT 0 CHECK (guests BETWEEN 0 AND 20),
     message         TEXT        NOT NULL DEFAULT '',
     created_at      TIMESTAMPTZ NOT NULL
   );
   CREATE INDEX idx_rsvps_site_created ON rsvps (site, created_at DESC);`,
  /* v2: duyệt lời chúc trước khi hiện công khai. FALSE = chờ duyệt (mặc định, cả các dòng đã có sẵn), TRUE = đã duyệt. */
  `ALTER TABLE rsvps ADD COLUMN approved BOOLEAN NOT NULL DEFAULT FALSE;`,
  /* v3: khách báo đã chuyển khoản mừng cưới (tự khai) — cùng cấu trúc với bản SQLite. amount = số tiền đồng, NULL nếu khách không ghi. */
  `CREATE TABLE gifts (
     id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
     site       TEXT        NOT NULL,
     couple     TEXT        NOT NULL DEFAULT '',
     recipient  TEXT        NOT NULL CHECK (recipient IN ('groom', 'bride')),
     name       TEXT        NOT NULL,
     amount     BIGINT      CHECK (amount IS NULL OR amount > 0),
     message    TEXT        NOT NULL DEFAULT '',
     reconciled BOOLEAN     NOT NULL DEFAULT FALSE,
     created_at TIMESTAMPTZ NOT NULL
   );
   CREATE INDEX idx_gifts_site_created ON gifts (site, created_at DESC);`,
  /* v4 (12/2026): thiệp chỉ còn sổ lưu bút — lời chúc lưu ở bảng riêng, hiện ngay không cần duyệt.
     Bảng rsvps và gifts (v1–v3) giữ nguyên dữ liệu cũ nhưng không còn được dùng. hidden = TRUE để gỡ một lời chúc. */
  `CREATE TABLE wishes (
     id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
     site       TEXT        NOT NULL,
     name       TEXT        NOT NULL CHECK (name <> ''),
     message    TEXT        NOT NULL CHECK (message <> ''),
     hidden     BOOLEAN     NOT NULL DEFAULT FALSE,
     created_at TIMESTAMPTZ NOT NULL
   );
   CREATE INDEX idx_wishes_site_created ON wishes (site, created_at DESC);`,
  /* v5 (08/12/2026): nhạc nền do cô dâu chú rể tải lên ở trang /admin — cùng cấu trúc với bản SQLite. Mỗi "ô" (slot) một bài;
     hiện chỉ dùng ô 'chung' cho cả 2 link. Không có dòng nào = dùng nhạc mặc định trong configs/*.config.js. */
  `CREATE TABLE music (
     slot       TEXT        PRIMARY KEY,
     filename   TEXT        NOT NULL DEFAULT '',
     mime       TEXT        NOT NULL,
     size       INTEGER     NOT NULL CHECK (size > 0),
     data       BYTEA       NOT NULL,
     updated_at TIMESTAMPTZ NOT NULL
   );`,
];
const MIGRATION_LOCK = 727301; // khoá tư vấn: 2 bản server khởi động cùng lúc không chạy migration chồng nhau

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

/** Tách DATABASE_URL thành cấu hình Pool. Tự quyết SSL (Neon/Supabase bắt buộc SSL); DATABASE_SSL=off | no-verify để ghi đè. */
function buildPoolConfig(databaseUrl, sslMode = '') {
  let url;
  try { url = new URL(databaseUrl); } catch (e) { url = null; }
  if (!url || !/^postgres(ql)?:$/.test(url.protocol) || !url.hostname) {
    throw new Error('DATABASE_URL không đúng định dạng — cần dạng postgresql://tai-khoan:mat-khau@may-chu/ten-csdl');
  }
  if (!['', 'off', 'no-verify'].includes(sslMode)) throw new Error(`DATABASE_SSL chỉ nhận "off" hoặc "no-verify" (đang là: "${sslMode}"). Để trống = tự nhận.`);
  const urlSslMode = url.searchParams.get('sslmode');
  ['sslmode', 'sslrootcert', 'sslcert', 'sslkey', 'ssl', 'uselibpqcompat'].forEach((k) => url.searchParams.delete(k)); // pg cho tham số trong URL đè cấu hình riêng → bỏ để mình điều khiển SSL
  const local = LOCAL_HOSTS.has(url.hostname);
  let ssl;
  if (sslMode === 'off' || (sslMode === '' && (local || urlSslMode === 'disable'))) ssl = false;
  else if (sslMode === 'no-verify') ssl = { rejectUnauthorized: false };
  else ssl = { rejectUnauthorized: true };
  return {
    config: {
      connectionString: url.toString(),
      ssl,
      max: 5,
      idleTimeoutMillis: 10000,      // bỏ kết nối nhàn rỗi sớm, trước khi nhà cung cấp (Neon…) tự cắt
      connectionTimeoutMillis: 15000, // Neon free có thể ngủ → lần kết nối đầu mất vài giây
      keepAlive: true,
    },
    where: `${url.hostname}${url.port ? ':' + url.port : ''}${url.pathname}`, // để in log, KHÔNG chứa tài khoản/mật khẩu
  };
}

async function migrate(pool) {
  const client = await pool.connect();
  try {
    await client.query('SELECT pg_advisory_lock($1)', [MIGRATION_LOCK]);
    await client.query('CREATE TABLE IF NOT EXISTS schema_migrations (version INTEGER PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())');
    const { rows } = await client.query('SELECT COALESCE(MAX(version), 0)::int AS v FROM schema_migrations');
    for (let i = rows[0].v; i < MIGRATIONS.length; i += 1) {
      await client.query('BEGIN');
      try {
        await client.query(MIGRATIONS[i]);
        await client.query('INSERT INTO schema_migrations (version) VALUES ($1)', [i + 1]);
        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      }
    }
  } finally {
    try { await client.query('SELECT pg_advisory_unlock($1)', [MIGRATION_LOCK]); } catch (e) { /* kết nối đã hỏng thì khoá tự nhả */ }
    client.release();
  }
}

/** Mở kết nối, kiểm tra và nâng cấp schema. Lỗi → ném Error có gợi ý cách sửa (không in mật khẩu). */
async function openPostgres({ databaseUrl, databaseSsl }) {
  const { config, where } = buildPoolConfig(databaseUrl, databaseSsl);
  const pool = new Pool(config);
  // Kết nối nhàn rỗi bị nhà cung cấp cắt sẽ phát 'error' — không bắt thì cả server sập
  pool.on('error', (err) => console.error('[Postgres] kết nối nhàn rỗi bị ngắt (sẽ tự mở lại khi cần):', err.message));
  try {
    await pool.query('SELECT 1');
    await migrate(pool);
  } catch (err) {
    await pool.end().catch(() => {});
    const hints = [];
    if (/self[- ]signed|unable to verify|certificate/i.test(err.message)) hints.push('Lỗi chứng chỉ SSL: thử đặt DATABASE_SSL=no-verify (vẫn mã hoá đường truyền, chỉ bỏ bước xác minh chứng chỉ).');
    if (/ENOTFOUND|EAI_AGAIN|ENETUNREACH|EHOSTUNREACH/.test(`${err.code} ${err.message}`)) hints.push('Không tìm thấy máy chủ: kiểm tra lại link; với Supabase hãy dùng link "Session pooler" (link kết nối trực tiếp chỉ có IPv6, Render gói free không dùng được).');
    if (/password authentication failed|28P01/.test(`${err.code} ${err.message}`)) hints.push('Sai tài khoản hoặc mật khẩu trong DATABASE_URL.');
    const e = new Error(`Không kết nối được PostgreSQL (${where}): ${err.message}${hints.length ? '\n  → ' + hints.join('\n  → ') : ''}`);
    e.cause = err;
    throw e;
  }
  return { pool, where, close: () => pool.end() };
}

module.exports = { openPostgres, buildPoolConfig, MIGRATIONS };
