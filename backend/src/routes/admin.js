'use strict';
const { Router } = require('express');
const { adminAuth } = require('../middleware/adminAuth');
const { isValidSite } = require('../validators/rsvp');
const { toCsv } = require('../utils/csv');

const CSV_COLUMNS = [
  { header: 'Thời gian (UTC)', value: (r) => r.createdAt },
  { header: 'Thiệp', value: (r) => r.site },
  { header: 'Họ tên', value: (r) => r.name },
  { header: 'Bên', value: (r) => r.side },
  { header: 'Tham dự', value: (r) => (r.attending ? 'Có' : 'Không') },
  { header: 'Số người', value: (r) => r.guests },
  { header: 'Lời chúc', value: (r) => r.message },
  { header: 'Trạng thái lời chúc', value: (r) => (!r.message ? '' : r.approved ? 'Đã duyệt' : 'Chờ duyệt') },
];

const GIFT_RECIPIENT = { groom: 'Chú rể', bride: 'Cô dâu' };
const GIFT_CSV_COLUMNS = [
  { header: 'Thời gian (UTC)', value: (r) => r.createdAt },
  { header: 'Thiệp', value: (r) => r.site },
  { header: 'Họ tên', value: (r) => r.name },
  { header: 'Người nhận', value: (r) => GIFT_RECIPIENT[r.recipient] || r.recipient },
  { header: 'Số tiền khách khai (VND)', value: (r) => (r.amount === null ? '' : r.amount) },
  { header: 'Lời nhắn', value: (r) => r.message },
  { header: 'Đối chiếu sao kê', value: (r) => (r.reconciled ? 'Đã khớp' : 'Chưa') },
];

/** API quản trị cho cô dâu chú rể: danh sách RSVP và mừng cưới (JSON/CSV), thống kê, duyệt/ẩn lời chúc, đánh dấu đã đối chiếu. Cần ADMIN_KEY. */
module.exports = function adminRoutes({ repo, config }) {
  const router = Router();
  router.use('/admin', adminAuth(config.adminKey));

  const siteFilter = (req, res) => {
    if (req.query.site === undefined) return { site: null };
    if (!isValidSite(req.query.site)) { res.status(400).json({ error: 'validation_error', message: 'Sai tham số site.' }); return null; }
    return { site: req.query.site };
  };

  router.get('/admin/rsvps', async (req, res) => {
    const filter = siteFilter(req, res); if (!filter) return undefined;
    const rows = await repo.listAll(filter.site);
    res.set('Cache-Control', 'no-store');
    if (req.query.format === 'csv') {
      res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="rsvps.csv"' });
      return res.send(toCsv(rows, CSV_COLUMNS));
    }
    return res.json({ total: rows.length, rsvps: rows });
  });

  /** PATCH /api/admin/rsvps/:id  {"approved": true|false} — duyệt (hiện trong sổ lưu bút) hoặc ẩn lại lời chúc của 1 dòng. */
  router.patch('/admin/rsvps/:id', async (req, res) => {
    if (!/^[1-9]\d{0,15}$/.test(req.params.id)) return res.status(400).json({ error: 'validation_error', message: 'id phải là số nguyên dương.' });
    const body = req.body;
    if (!body || typeof body !== 'object' || typeof body.approved !== 'boolean') {
      return res.status(400).json({ error: 'validation_error', message: 'Thiếu approved (true hoặc false).' });
    }
    const id = Number(req.params.id);
    if (!(await repo.setApproved(id, body.approved))) return res.status(404).json({ error: 'not_found', message: 'Không có dòng phản hồi này.' });
    res.set('Cache-Control', 'no-store');
    return res.json({ ok: true, id, approved: body.approved });
  });

  /** GET /api/admin/gifts[?site=…][&format=csv] — các lượt khách báo đã chuyển khoản mừng cưới (tự khai, chưa phải xác nhận của ngân hàng). */
  router.get('/admin/gifts', async (req, res) => {
    const filter = siteFilter(req, res); if (!filter) return undefined;
    const rows = await repo.listGifts(filter.site);
    res.set('Cache-Control', 'no-store');
    if (req.query.format === 'csv') {
      res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="mung-cuoi.csv"' });
      return res.send(toCsv(rows, GIFT_CSV_COLUMNS));
    }
    return res.json({ total: rows.length, gifts: rows });
  });

  /** PATCH /api/admin/gifts/:id  {"reconciled": true|false} — đánh dấu đã đối chiếu với sao kê ngân hàng (hoặc bỏ đánh dấu). */
  router.patch('/admin/gifts/:id', async (req, res) => {
    if (!/^[1-9]\d{0,15}$/.test(req.params.id)) return res.status(400).json({ error: 'validation_error', message: 'id phải là số nguyên dương.' });
    const body = req.body;
    if (!body || typeof body !== 'object' || typeof body.reconciled !== 'boolean') {
      return res.status(400).json({ error: 'validation_error', message: 'Thiếu reconciled (true hoặc false).' });
    }
    const id = Number(req.params.id);
    if (!(await repo.setGiftReconciled(id, body.reconciled))) return res.status(404).json({ error: 'not_found', message: 'Không có lượt mừng cưới này.' });
    res.set('Cache-Control', 'no-store');
    return res.json({ ok: true, id, reconciled: body.reconciled });
  });

  router.get('/admin/summary', async (req, res) => {
    const filter = siteFilter(req, res); if (!filter) return undefined;
    const groups = await repo.summary(filter.site);
    const totals = groups.reduce((t, g) => ({
      responses: t.responses + g.responses,
      attendingResponses: t.attendingResponses + g.attendingResponses,
      guests: t.guests + g.guests,
    }), { responses: 0, attendingResponses: 0, guests: 0 });
    res.set('Cache-Control', 'no-store');
    return res.json({ totals, groups });
  });

  return router;
};
