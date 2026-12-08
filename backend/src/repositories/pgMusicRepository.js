'use strict';
/** Bản PostgreSQL của repository nhạc nền — cùng giao diện, cùng kết quả trả về như bản SQLite (musicRepository.js). */
const { isConnectionError } = require('./pgWishRepository');

function createPgMusicRepository(pool) {
  const query = async (text, values) => {
    try { return await pool.query(text, values); } catch (err) {
      if (!isConnectionError(err)) throw err;
      return pool.query(text, values);
    }
  };
  const iso = (d) => (d instanceof Date ? d.toISOString() : String(d));

  return {
    /** Thông tin bài đang dùng ở ô `slot` (không kèm dữ liệu), hoặc null nếu chưa tải bài nào. */
    async getMeta(slot) {
      const { rows } = await query('SELECT filename, mime, size, updated_at AS "updatedAt" FROM music WHERE slot = $1', [slot]);
      return rows[0] ? { ...rows[0], updatedAt: iso(rows[0].updatedAt) } : null;
    },
    /** Như getMeta nhưng kèm `data` (Buffer) để phát. */
    async getFile(slot) {
      const { rows } = await query('SELECT filename, mime, size, data, updated_at AS "updatedAt" FROM music WHERE slot = $1', [slot]);
      return rows[0] ? { ...rows[0], updatedAt: iso(rows[0].updatedAt) } : null;
    },
    /** Lưu (ghi đè) bài của ô `slot`; giờ cập nhật do server quyết định. Trả thông tin vừa lưu. */
    async put(slot, { filename, mime, data }) {
      const updatedAt = new Date().toISOString();
      await query(
        `INSERT INTO music (slot, filename, mime, size, data, updated_at) VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (slot) DO UPDATE SET filename = EXCLUDED.filename, mime = EXCLUDED.mime, size = EXCLUDED.size,
           data = EXCLUDED.data, updated_at = EXCLUDED.updated_at`,
        [slot, filename, mime, data.length, data, updatedAt]
      );
      return { filename, mime, size: data.length, updatedAt };
    },
    /** Xoá bài của ô `slot` (quay về nhạc mặc định). Trả true nếu có bài để xoá. */
    async remove(slot) {
      const { rowCount } = await query('DELETE FROM music WHERE slot = $1', [slot]);
      return rowCount > 0;
    },
  };
}

module.exports = { createPgMusicRepository };
