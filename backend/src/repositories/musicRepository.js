'use strict';
/** Bản SQLite của repository nhạc nền — cùng giao diện, cùng kết quả trả về như bản PostgreSQL (pgMusicRepository.js). */

function createMusicRepository(db) {
  const selectMeta = db.prepare('SELECT filename, mime, size, updated_at AS updatedAt FROM music WHERE slot = ?');
  const selectFile = db.prepare('SELECT filename, mime, size, data, updated_at AS updatedAt FROM music WHERE slot = ?');
  const upsert = db.prepare(
    `INSERT INTO music (slot, filename, mime, size, data, updated_at) VALUES (@slot, @filename, @mime, @size, @data, @updatedAt)
     ON CONFLICT (slot) DO UPDATE SET filename = excluded.filename, mime = excluded.mime, size = excluded.size,
       data = excluded.data, updated_at = excluded.updated_at`
  );
  const remove = db.prepare('DELETE FROM music WHERE slot = ?');

  return {
    /** Thông tin bài đang dùng ở ô `slot` (không kèm dữ liệu), hoặc null nếu chưa tải bài nào. */
    async getMeta(slot) {
      const row = selectMeta.get(slot);
      return row ? { ...row } : null; // node:sqlite trả object không prototype → đổi về object thường
    },
    /** Như getMeta nhưng kèm `data` (Buffer) để phát. */
    async getFile(slot) {
      const row = selectFile.get(slot);
      return row ? { ...row, data: Buffer.from(row.data) } : null;
    },
    /** Lưu (ghi đè) bài của ô `slot`; giờ cập nhật do server quyết định. Trả thông tin vừa lưu. */
    async put(slot, { filename, mime, data }) {
      const updatedAt = new Date().toISOString();
      upsert.run({ slot, filename, mime, size: data.length, data, updatedAt });
      return { filename, mime, size: data.length, updatedAt };
    },
    /** Xoá bài của ô `slot` (quay về nhạc mặc định). Trả true nếu có bài để xoá. */
    async remove(slot) {
      return remove.run(slot).changes > 0;
    },
  };
}

module.exports = { createMusicRepository };
