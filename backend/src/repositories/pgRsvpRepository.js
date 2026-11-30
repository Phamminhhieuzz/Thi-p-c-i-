'use strict';
/** Bản PostgreSQL của repository RSVP — cùng giao diện, cùng kết quả trả về như bản SQLite (rsvpRepository.js). */

// Lỗi mất kết nối (Neon/Supabase cắt kết nối nhàn rỗi, restart…) → thử lại 1 lần với kết nối mới
const isConnectionError = (err) =>
  /^(08|57P0[123])/.test(String(err.code || '')) ||
  ['ECONNRESET', 'EPIPE', 'ETIMEDOUT', 'ECONNREFUSED'].includes(err.code) ||
  /Connection terminated|terminated unexpectedly|Client has encountered a connection error/i.test(err.message || '');

function createPgRsvpRepository(pool) {
  const query = async (text, values) => {
    try { return await pool.query(text, values); } catch (err) {
      if (!isConnectionError(err)) throw err;
      return pool.query(text, values);
    }
  };
  const iso = (d) => (d instanceof Date ? d.toISOString() : String(d));

  return {
    kind: 'postgres',
    /** Lưu 1 RSVP; giờ tạo do server quyết định (không tin giờ của client). */
    async create(rsvp) {
      const createdAt = new Date().toISOString();
      const { rows } = await query(
        `INSERT INTO rsvps (site, invitation_type, couple, name, side, attending, guests, message, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
        [rsvp.site, rsvp.invitationType, rsvp.couple, rsvp.name, rsvp.side, Boolean(rsvp.attending), rsvp.guests, rsvp.message, createdAt]
      );
      return { id: Number(rows[0].id), createdAt };
    },
    /** Sổ lưu bút công khai: chỉ lời chúc ĐÃ DUYỆT. */
    async listWishes(site, limit = 200) {
      const { rows } = await query(
        `SELECT name, side, message, created_at AS "createdAt"
           FROM rsvps WHERE site = $1 AND message <> '' AND approved
          ORDER BY created_at DESC, id DESC LIMIT $2`,
        [site, limit]
      );
      return rows.map((r) => ({ ...r, createdAt: iso(r.createdAt) }));
    },
    async listAll(site = null) {
      const { rows } = await query(
        `SELECT id, site, invitation_type AS "invitationType", couple, name, side, attending, guests, message, approved, created_at AS "createdAt"
           FROM rsvps WHERE ($1::text IS NULL OR site = $1)
          ORDER BY created_at DESC, id DESC`,
        [site]
      );
      return rows.map((r) => ({ ...r, id: Number(r.id), createdAt: iso(r.createdAt) }));
    },
    /** Duyệt (true) hoặc ẩn lại (false) lời chúc của 1 dòng. Trả true nếu có dòng đó, false nếu không. */
    async setApproved(id, approved) {
      const res = await query('UPDATE rsvps SET approved = $2 WHERE id = $1', [id, Boolean(approved)]);
      return res.rowCount > 0;
    },
    /** Lưu 1 lượt khách báo đã chuyển khoản mừng cưới (tự khai); giờ tạo do server quyết định. */
    async createGift(gift) {
      const createdAt = new Date().toISOString();
      const { rows } = await query(
        `INSERT INTO gifts (site, couple, recipient, name, amount, message, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
        [gift.site, gift.couple, gift.recipient, gift.name, gift.amount, gift.message, createdAt]
      );
      return { id: Number(rows[0].id), createdAt };
    },
    /** Toàn bộ lượt mừng cưới (chỉ cho admin), mới nhất trước. BIGINT về dạng chuỗi → đổi sang số (trần 10 tỷ nên an toàn). */
    async listGifts(site = null) {
      const { rows } = await query(
        `SELECT id, site, couple, recipient, name, amount, message, reconciled, created_at AS "createdAt"
           FROM gifts WHERE ($1::text IS NULL OR site = $1)
          ORDER BY created_at DESC, id DESC`,
        [site]
      );
      return rows.map((r) => ({ ...r, id: Number(r.id), amount: r.amount === null ? null : Number(r.amount), createdAt: iso(r.createdAt) }));
    },
    /** Đánh dấu đã đối chiếu (true) hoặc bỏ đánh dấu (false). Trả true nếu có dòng đó. */
    async setGiftReconciled(id, reconciled) {
      const res = await query('UPDATE gifts SET reconciled = $2 WHERE id = $1', [id, Boolean(reconciled)]);
      return res.rowCount > 0;
    },
    async summary(site = null) {
      const { rows } = await query(
        `SELECT site, side,
                COUNT(*)::int                                                         AS "responses",
                COUNT(*) FILTER (WHERE attending)::int                                AS "attendingResponses",
                COALESCE(SUM(CASE WHEN attending THEN guests ELSE 0 END), 0)::int     AS "guests"
           FROM rsvps WHERE ($1::text IS NULL OR site = $1)
          GROUP BY site, side ORDER BY site COLLATE "C", side COLLATE "C"`,
        [site]
      );
      return rows;
    },
  };
}

module.exports = { createPgRsvpRepository, isConnectionError };
