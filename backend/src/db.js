'use strict';
/** Mở SQLite và tự nâng cấp schema (PRAGMA user_version). Thêm thay đổi schema = thêm 1 phần tử vào MIGRATIONS (không sửa/xoá bản cũ). */
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite'); // SQLite có sẵn trong Node ≥ 22.13 — không cần cài/biên dịch thêm gì

const MIGRATIONS = [
  /* v1: bảng RSVP. Lời chúc chính là các dòng RSVP có message khác rỗng. */
  `CREATE TABLE rsvps (
     id              INTEGER PRIMARY KEY AUTOINCREMENT,
     site            TEXT    NOT NULL,
     invitation_type TEXT    NOT NULL CHECK (invitation_type IN ('groom', 'bride', 'both')),
     couple          TEXT    NOT NULL DEFAULT '',
     name            TEXT    NOT NULL,
     side            TEXT    NOT NULL DEFAULT '',
     attending       INTEGER NOT NULL CHECK (attending IN (0, 1)),
     guests          INTEGER NOT NULL DEFAULT 0 CHECK (guests BETWEEN 0 AND 20),
     message         TEXT    NOT NULL DEFAULT '',
     created_at      TEXT    NOT NULL
   );
   CREATE INDEX idx_rsvps_site_created ON rsvps (site, created_at DESC);`,
  /* v2: duyệt lời chúc trước khi hiện công khai. 0 = chờ duyệt (mặc định, cả các dòng đã có sẵn), 1 = đã duyệt. */
  `ALTER TABLE rsvps ADD COLUMN approved INTEGER NOT NULL DEFAULT 0 CHECK (approved IN (0, 1));`,
  /* v3: khách báo đã chuyển khoản mừng cưới (tự khai). amount = số tiền đồng, NULL nếu khách không ghi; reconciled = cô dâu chú rể đã đối chiếu với sao kê. */
  `CREATE TABLE gifts (
     id         INTEGER PRIMARY KEY AUTOINCREMENT,
     site       TEXT    NOT NULL,
     couple     TEXT    NOT NULL DEFAULT '',
     recipient  TEXT    NOT NULL CHECK (recipient IN ('groom', 'bride')),
     name       TEXT    NOT NULL,
     amount     INTEGER CHECK (amount IS NULL OR amount > 0),
     message    TEXT    NOT NULL DEFAULT '',
     reconciled INTEGER NOT NULL DEFAULT 0 CHECK (reconciled IN (0, 1)),
     created_at TEXT    NOT NULL
   );
   CREATE INDEX idx_gifts_site_created ON gifts (site, created_at DESC);`,
  /* v4 (12/2026): thiệp chỉ còn sổ lưu bút — lời chúc lưu ở bảng riêng, hiện ngay không cần duyệt.
     Bảng rsvps và gifts (v1–v3) giữ nguyên dữ liệu cũ nhưng không còn được dùng. hidden = 1 để gỡ một lời chúc. */
  `CREATE TABLE wishes (
     id         INTEGER PRIMARY KEY AUTOINCREMENT,
     site       TEXT    NOT NULL,
     name       TEXT    NOT NULL CHECK (name <> ''),
     message    TEXT    NOT NULL CHECK (message <> ''),
     hidden     INTEGER NOT NULL DEFAULT 0 CHECK (hidden IN (0, 1)),
     created_at TEXT    NOT NULL
   );
   CREATE INDEX idx_wishes_site_created ON wishes (site, created_at DESC);`,
  /* v5 (08/12/2026): nhạc nền do cô dâu chú rể tải lên ở trang /admin. Mỗi "ô" (slot) một bài; hiện chỉ dùng ô 'chung'
     cho cả 2 link. Không có dòng nào = dùng nhạc mặc định trong configs/*.config.js. */
  `CREATE TABLE music (
     slot       TEXT    PRIMARY KEY,
     filename   TEXT    NOT NULL DEFAULT '',
     mime       TEXT    NOT NULL,
     size       INTEGER NOT NULL CHECK (size > 0),
     data       BLOB    NOT NULL,
     updated_at TEXT    NOT NULL
   );`,
];

function migrate(db) {
  const current = db.prepare('PRAGMA user_version').get().user_version;
  MIGRATIONS.slice(current).forEach((sql, i) => {
    db.exec('BEGIN');
    try {
      db.exec(sql);
      db.exec(`PRAGMA user_version = ${current + i + 1}`);
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  });
}

function openDatabase(file) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;');
  migrate(db);
  return db;
}

module.exports = { openDatabase, MIGRATIONS };
