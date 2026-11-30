'use strict';
const { Router } = require('express');
const { validateRsvp } = require('../validators/rsvp');
const { postLimiter } = require('../middleware/rateLimit');

/** POST /api/rsvps — khách gửi xác nhận tham dự (kèm lời chúc nếu có). */
module.exports = function rsvpRoutes({ repo, config }) {
  const router = Router();
  router.post('/rsvps', postLimiter(config.rateLimit), async (req, res) => {
    const { value, errors } = validateRsvp(req.body);
    if (errors) return res.status(400).json({ error: 'validation_error', message: 'Dữ liệu chưa hợp lệ.', details: errors });
    const saved = await repo.create(value);
    return res.status(201).json({ ok: true, id: saved.id, createdAt: saved.createdAt });
  });
  return router;
};
