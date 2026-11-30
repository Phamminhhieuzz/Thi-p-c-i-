'use strict';
/** Bản SQLite của repository RSVP. Câu lệnh SQL chỉ nằm trong thư mục này; các hàm trả Promise để cùng giao diện với bản PostgreSQL (pgRsvpRepository.js). */

function createRsvpRepository(db) {
  const insert = db.prepare(
    `INSERT INTO rsvps (site, invitation_type, couple, name, side, attending, guests, message, created_at)
     VALUES (@site, @invitationType, @couple, @name, @side, @attending, @guests, @message, @createdAt)`
  );
  const selectWishes = db.prepare(
    `SELECT name, side, message, created_at AS createdAt
       FROM rsvps WHERE site = ? AND message <> ''
      ORDER BY created_at DESC, id DESC LIMIT ?`
  );
  const selectAll = db.prepare(
    `SELECT id, site, invitation_type AS invitationType, couple, name, side, attending, guests, message, created_at AS createdAt
       FROM rsvps WHERE (@site IS NULL OR site = @site)
      ORDER BY created_at DESC, id DESC`
  );
  const selectSummary = db.prepare(
    `SELECT site, side,
            COUNT(*)                                            AS responses,
            COALESCE(SUM(attending), 0)                         AS attendingResponses,
            COALESCE(SUM(CASE WHEN attending = 1 THEN guests ELSE 0 END), 0) AS guests
       FROM rsvps WHERE (@site IS NULL OR site = @site)
      GROUP BY site, side ORDER BY site, side`
  );

  return {
    kind: 'sqlite',
    /** Lưu 1 RSVP; giờ tạo do server quyết định (không tin giờ của client). */
    async create(rsvp) {
      const createdAt = new Date().toISOString();
      const info = insert.run({ ...rsvp, attending: rsvp.attending ? 1 : 0, createdAt });
      return { id: Number(info.lastInsertRowid), createdAt };
    },
    async listWishes(site, limit = 200) {
      return selectWishes.all(site, limit);
    },
    async listAll(site = null) {
      return selectAll.all({ site }).map((row) => ({ ...row, attending: row.attending === 1 }));
    },
    async summary(site = null) {
      return selectSummary.all({ site });
    },
  };
}

module.exports = { createRsvpRepository };
