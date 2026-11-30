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
];

/** API quản trị cho cô dâu chú rể: danh sách RSVP (JSON/CSV) và thống kê. Cần ADMIN_KEY. */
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
