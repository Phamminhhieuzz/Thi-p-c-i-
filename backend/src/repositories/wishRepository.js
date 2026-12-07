'use strict';
/** Bản SQLite của repository lời chúc. Câu lệnh SQL chỉ nằm trong thư mục này; các hàm trả Promise để cùng giao diện với bản PostgreSQL (pgWishRepository.js). */

function createWishRepository(db) {
  const insert = db.prepare(
    `INSERT INTO wishes (site, name, message, created_at) VALUES (@site, @name, @message, @createdAt)`
  );
  const selectWishes = db.prepare(
    `SELECT name, message, created_at AS createdAt
       FROM wishes WHERE site = ? AND hidden = 0
      ORDER BY created_at DESC, id DESC LIMIT ?`
  );

  return {
    kind: 'sqlite',
    /** Lưu 1 lời chúc; giờ tạo do server quyết định (không tin giờ của client). */
    async createWish(wish) {
      const createdAt = new Date().toISOString();
      const info = insert.run({ site: wish.site, name: wish.name, message: wish.message, createdAt });
      return { id: Number(info.lastInsertRowid), createdAt };
    },
    /** Sổ lưu bút công khai của 1 thiệp: lời chúc chưa bị ẩn, mới nhất trước. */
    async listWishes(site, limit = 200) {
      return selectWishes.all(site, limit).map((row) => ({ ...row })); // node:sqlite trả object không prototype → đổi về object thường
    },
  };
}

module.exports = { createWishRepository };
