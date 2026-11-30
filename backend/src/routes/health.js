'use strict';
const { Router } = require('express');

module.exports = function healthRoutes({ repo }) {
  const router = Router();
  // storage = 'postgres' | 'sqlite' → kiểm tra nhanh bản deploy có đang dùng đúng kho dữ liệu bền hay không (không hỏi DB, không lộ thông tin nhạy cảm)
  router.get('/health', (req, res) => res.json({ status: 'ok', storage: repo && repo.kind, time: new Date().toISOString() }));
  return router;
};
