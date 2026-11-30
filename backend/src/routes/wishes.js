'use strict';
const { Router } = require('express');
const { isValidSite } = require('../validators/rsvp');

/** GET /api/wishes?site=… — sổ lưu bút công khai (chỉ tên, bên, lời chúc, giờ gửi; không lộ số khách hay thông tin khác). */
module.exports = function wishRoutes({ repo }) {
  const router = Router();
  router.get('/wishes', async (req, res) => {
    if (!isValidSite(req.query.site)) return res.status(400).json({ error: 'validation_error', message: 'Thiếu hoặc sai tham số site.' });
    res.set('Cache-Control', 'no-store');
    return res.json({ wishes: await repo.listWishes(req.query.site) });
  });
  return router;
};
