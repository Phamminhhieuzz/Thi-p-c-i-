'use strict';
const { Router } = require('express');
const { validateWish, isValidSite } = require('../validators/wish');
const { postLimiter } = require('../middleware/rateLimit');

/**
 * Sổ lưu bút công khai của từng thiệp (Nhà Trai / Nhà Gái có sổ riêng):
 *   GET  /api/wishes?site=…  → lời chúc đang hiện, mới nhất trước (chỉ tên, lời chúc, giờ gửi)
 *   POST /api/wishes         → khách gửi lời chúc; hiện ngay, không cần duyệt
 * Muốn gỡ một lời chúc: đặt hidden = true cho dòng đó trong bảng wishes (xem CLAUDE.md).
 */
module.exports = function wishRoutes({ repo, config }) {
  const router = Router();
  router.get('/wishes', async (req, res) => {
    if (!isValidSite(req.query.site)) return res.status(400).json({ error: 'validation_error', message: 'Thiếu hoặc sai tham số site.' });
    res.set('Cache-Control', 'no-store');
    return res.json({ wishes: await repo.listWishes(req.query.site) });
  });
  router.post('/wishes', postLimiter(config.rateLimit), async (req, res) => {
    const { value, errors } = validateWish(req.body);
    if (errors) return res.status(400).json({ error: 'validation_error', message: 'Dữ liệu chưa hợp lệ.', details: errors });
    const saved = await repo.createWish(value);
    return res.status(201).json({ ok: true, id: saved.id, createdAt: saved.createdAt });
  });
  return router;
};
