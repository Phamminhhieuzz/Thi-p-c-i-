'use strict';
/**
 * Chọn nơi lưu dữ liệu:
 *   • có DATABASE_URL  → PostgreSQL (dùng khi deploy thật: dữ liệu không mất khi redeploy)
 *   • không có         → SQLite trong file (chạy local `npm start`, không cần cài gì)
 * Cố ý KHÔNG tự quay về SQLite khi Postgres lỗi: trên host không có ổ đĩa bền dữ liệu sẽ mất mà không ai hay.
 */
async function createStorage(config) {
  if (config.databaseUrl) {
    const { openPostgres } = require('./pgdb');
    const { createPgWishRepository } = require('./repositories/pgWishRepository');
    const { createPgMusicRepository } = require('./repositories/pgMusicRepository');
    const pg = await openPostgres(config);
    return { kind: 'postgres', where: pg.where, repo: createPgWishRepository(pg.pool), musicRepo: createPgMusicRepository(pg.pool), close: () => pg.close() };
  }
  const { openDatabase } = require('./db'); // chỉ nạp khi cần → chạy Postgres không in cảnh báo "SQLite is an experimental feature"
  const { createWishRepository } = require('./repositories/wishRepository');
  const { createMusicRepository } = require('./repositories/musicRepository');
  const db = openDatabase(config.dbPath);
  return { kind: 'sqlite', where: config.dbPath, repo: createWishRepository(db), musicRepo: createMusicRepository(db), close: async () => db.close() };
}

module.exports = { createStorage };
