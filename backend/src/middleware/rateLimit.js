'use strict';
const rateLimit = require('express-rate-limit');

/** Giới hạn số lần gửi RSVP / lời chúc từ một IP để chống spam. */
function postLimiter({ windowMs, postsPerWindow }) {
  return rateLimit({
    windowMs,
    limit: postsPerWindow,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (req, res) => res.status(429).json({ error: 'rate_limited', message: 'Bạn gửi quá nhiều lần, vui lòng thử lại sau ít phút.' }),
  });
}

module.exports = { postLimiter };
