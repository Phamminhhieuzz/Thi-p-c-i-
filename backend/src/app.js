'use strict';
const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const cors = require('cors');
const apiRouter = require('./routes');
const { createRsvpRepository } = require('./repositories/rsvpRepository');
const { errorHandler, apiNotFound } = require('./middleware/errorHandler');
const { securityHeaders, adminPageHeaders } = require('./middleware/securityHeaders');

/**
 * Tạo ứng dụng Express (chưa listen) để dùng cho cả server thật lẫn test.
 *  - /api/*  : REST API
 *  - /admin  : trang quản trị tĩnh (thư mục backend/admin; cần nhập ADMIN_KEY để xem dữ liệu)
 *  - còn lại : phục vụ file tĩnh của thư mục frontend
 * Truyền `repo` (từ storage.js) hoặc `db` (SQLite, dùng cho test).
 */
function createApp({ db, repo: givenRepo, config }) {
  const app = express();
  const repo = givenRepo || createRsvpRepository(db); // test cũ truyền db (SQLite); server thật truyền repo từ storage.js

  app.disable('x-powered-by');
  app.set('trust proxy', config.trustProxy);
  app.use(securityHeaders);

  if (config.corsOrigins.length) {
    app.use('/api', cors({
      origin: config.corsOrigins.includes('*') ? true : config.corsOrigins,
      methods: ['GET', 'POST'],
      allowedHeaders: ['Content-Type', 'X-Admin-Key', 'Authorization'],
      maxAge: 600,
    }));
  }
  // text/plain vẫn được đọc như JSON để tương thích client cũ (tránh CORS preflight)
  app.use('/api', express.json({ limit: '10kb', type: ['application/json', 'text/plain'] }));
  app.use('/api', apiRouter({ repo, config }), apiNotFound);

  app.use('/admin', adminPageHeaders, express.static(path.resolve(__dirname, '..', 'admin'), { dotfiles: 'ignore', index: 'index.html' }));

  if (fs.existsSync(config.frontendDir)) {
    // Ảnh/css/js/font cache 1 giờ (production); HTML và file config luôn phải kiểm tra lại (ETag) để sửa thông tin thiệp có hiệu lực ngay.
    const revalidate = (file) => {
      const rel = path.relative(config.frontendDir, file).split(path.sep);
      return rel[0] === 'configs' || rel.join('/') === 'config.js' || path.extname(file).toLowerCase() === '.html';
    };
    app.use(express.static(config.frontendDir, {
      dotfiles: 'ignore',
      maxAge: config.env === 'production' ? '1h' : 0,
      setHeaders: (res, file) => { if (revalidate(file)) res.setHeader('Cache-Control', 'no-cache'); },
    }));
  }

  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
