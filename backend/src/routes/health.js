'use strict';
const { Router } = require('express');

module.exports = function healthRoutes() {
  const router = Router();
  router.get('/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));
  return router;
};
