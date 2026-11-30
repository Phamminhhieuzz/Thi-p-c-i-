'use strict';
const { Router } = require('express');
const { validateGift } = require('../validators/gift');
const { postLimiter } = require('../middleware/rateLimit');

/**
 * POST /api/gifts — khách báo "tôi đã chuyển khoản mừng cưới" (tên, số tiền tuỳ chọn, lời nhắn).
 * Đây là thông tin khách TỰ KHAI, chưa phải xác nhận của ngân hàng; không có API công khai nào đọc lại dữ liệu này.
 */
module.exports = function giftRoutes({ repo, config }) {
  const router = Router();
  router.post('/gifts', postLimiter(config.rateLimit), async (req, res) => {
    const { value, errors } = validateGift(req.body);
    if (errors) return res.status(400).json({ error: 'validation_error', message: 'Dữ liệu chưa hợp lệ.', details: errors });
    const saved = await repo.createGift(value);
    return res.status(201).json({ ok: true, id: saved.id, createdAt: saved.createdAt });
  });
  return router;
};
