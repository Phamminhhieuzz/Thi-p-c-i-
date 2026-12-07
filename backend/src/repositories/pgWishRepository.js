'use strict';
/** Bản PostgreSQL của repository lời chúc — cùng giao diện, cùng kết quả trả về như bản SQLite (wishRepository.js). */

// Lỗi mất kết nối (Neon/Supabase cắt kết nối nhàn rỗi, restart…) → thử lại 1 lần với kết nối mới
const isConnectionError = (err) =>
  /^(08|57P0[123])/.test(String(err.code || '')) ||
  ['ECONNRESET', 'EPIPE', 'ETIMEDOUT', 'ECONNREFUSED'].includes(err.code) ||
  /Connection terminated|terminated unexpectedly|Client has encountered a connection error/i.test(err.message || '');

function createPgWishRepository(pool) {
  const query = async (text, values) => {
    try { return await pool.query(text, values); } catch (err) {
      if (!isConnectionError(err)) throw err;
      return pool.query(text, values);
    }
  };
  const iso = (d) => (d instanceof Date ? d.toISOString() : String(d));

  return {
    kind: 'postgres',
    /** Lưu 1 lời chúc; giờ tạo do server quyết định (không tin giờ của client). */
    async createWish(wish) {
      const createdAt = new Date().toISOString();
      const { rows } = await query(
        'INSERT INTO wishes (site, name, message, created_at) VALUES ($1, $2, $3, $4) RETURNING id',
        [wish.site, wish.name, wish.message, createdAt]
      );
      return { id: Number(rows[0].id), createdAt };
    },
    /** Sổ lưu bút công khai của 1 thiệp: lời chúc chưa bị ẩn, mới nhất trước. */
    async listWishes(site, limit = 200) {
      const { rows } = await query(
        `SELECT name, message, created_at AS "createdAt"
           FROM wishes WHERE site = $1 AND NOT hidden
          ORDER BY created_at DESC, id DESC LIMIT $2`,
        [site, limit]
      );
      return rows.map((r) => ({ ...r, createdAt: iso(r.createdAt) }));
    },
  };
}

module.exports = { createPgWishRepository, isConnectionError };
