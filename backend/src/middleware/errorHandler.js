'use strict';

/** Mọi lỗi trả về JSON thống nhất {error, message}; lỗi 5xx chỉ ghi log, không lộ chi tiết ra ngoài. */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'invalid_json', message: 'Body không phải JSON hợp lệ.' });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'payload_too_large', message: 'Dữ liệu gửi lên quá lớn.' });
  console.error('[Lỗi]', err);
  return res.status(500).json({ error: 'internal_error', message: 'Lỗi máy chủ, vui lòng thử lại sau.' });
}

function apiNotFound(req, res) {
  res.status(404).json({ error: 'not_found', message: `Không có API ${req.method} ${req.originalUrl.split('?')[0]}.` });
}

module.exports = { errorHandler, apiNotFound };
