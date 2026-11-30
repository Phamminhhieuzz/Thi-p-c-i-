'use strict';
const { Router } = require('express');

/** Gom toàn bộ route dưới tiền tố /api (gắn ở app.js). */
module.exports = function apiRouter(deps) {
  const router = Router();
  router.use(require('./health')(deps));
  router.use(require('./wishes')(deps));
  router.use(require('./rsvps')(deps));
  router.use(require('./gifts')(deps));
  router.use(require('./admin')(deps));
  return router;
};
