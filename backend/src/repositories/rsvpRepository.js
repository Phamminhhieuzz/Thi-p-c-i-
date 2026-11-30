'use strict';
/** Bản SQLite của repository RSVP. Câu lệnh SQL chỉ nằm trong thư mục này; các hàm trả Promise để cùng giao diện với bản PostgreSQL (pgRsvpRepository.js). */

function createRsvpRepository(db) {
  const insert = db.prepare(
    `INSERT INTO rsvps (site, invitation_type, couple, name, side, attending, guests, message, created_at)
     VALUES (@site, @invitationType, @couple, @name, @side, @attending, @guests, @message, @createdAt)`
  );
  const selectWishes = db.prepare(
    `SELECT name, side, message, created_at AS createdAt
       FROM rsvps WHERE site = ? AND message <> '' AND approved = 1
      ORDER BY created_at DESC, id DESC LIMIT ?`
  );
  const selectAll = db.prepare(
    `SELECT id, site, invitation_type AS invitationType, couple, name, side, attending, guests, message, approved, created_at AS createdAt
       FROM rsvps WHERE (@site IS NULL OR site = @site)
      ORDER BY created_at DESC, id DESC`
  );
  const updateApproved = db.prepare('UPDATE rsvps SET approved = ? WHERE id = ?');
  const insertGift = db.prepare(
    `INSERT INTO gifts (site, couple, recipient, name, amount, message, created_at)
     VALUES (@site, @couple, @recipient, @name, @amount, @message, @createdAt)`
  );
  const selectGifts = db.prepare(
    `SELECT id, site, couple, recipient, name, amount, message, reconciled, created_at AS createdAt
       FROM gifts WHERE (@site IS NULL OR site = @site)
      ORDER BY created_at DESC, id DESC`
  );
  const updateReconciled = db.prepare('UPDATE gifts SET reconciled = ? WHERE id = ?');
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
    /** Sổ lưu bút công khai: chỉ lời chúc ĐÃ DUYỆT. */
    async listWishes(site, limit = 200) {
      return selectWishes.all(site, limit);
    },
    /** Duyệt (true) hoặc ẩn lại (false) lời chúc của 1 dòng. Trả true nếu có dòng đó, false nếu không. */
    async setApproved(id, approved) {
      return updateApproved.run(approved ? 1 : 0, id).changes > 0;
    },
    async listAll(site = null) {
      return selectAll.all({ site }).map((row) => ({ ...row, attending: row.attending === 1, approved: row.approved === 1 }));
    },
    async summary(site = null) {
      return selectSummary.all({ site });
    },
    /** Lưu 1 lượt khách báo đã chuyển khoản mừng cưới (tự khai); giờ tạo do server quyết định. */
    async createGift(gift) {
      const createdAt = new Date().toISOString();
      const info = insertGift.run({ ...gift, createdAt });
      return { id: Number(info.lastInsertRowid), createdAt };
    },
    /** Toàn bộ lượt mừng cưới (chỉ cho admin), mới nhất trước. */
    async listGifts(site = null) {
      return selectGifts.all({ site }).map((row) => ({ ...row, reconciled: row.reconciled === 1 }));
    },
    /** Đánh dấu đã đối chiếu (true) hoặc bỏ đánh dấu (false). Trả true nếu có dòng đó. */
    async setGiftReconciled(id, reconciled) {
      return updateReconciled.run(reconciled ? 1 : 0, id).changes > 0;
    },
  };
}

module.exports = { createRsvpRepository };
