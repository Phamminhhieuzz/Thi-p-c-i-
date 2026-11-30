'use strict';
const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const cors = require('cors');
const apiRouter = require('./routes');
const { createRsvpRepository } = require('./repositories/rsvpRepository');
const { errorHandler, apiNotFound } = require('./middleware/errorHandler');
const { securityHeaders, adminPageHeaders } = require('./middleware/securityHeaders');

// Link đẹp: 3 tên này mở đúng trang thiệp. Phải trùng bảng FILES trong frontend/index.html và tên file frontend/configs/<tên>.config.js.
const PRETTY_LINKS = ['nha-trai', 'nha-gai', 'ca-hai'];

/**
 * Tạo ứng dụng Express (chưa listen) để dùng cho cả server thật lẫn test.
 *  - /api/*  : REST API
 *  - /admin  : trang quản trị tĩnh (thư mục backend/admin; cần nhập ADMIN_KEY để xem dữ liệu)
 *  - /nha-trai, /nha-gai, /ca-hai : link đẹp, trả về index.html của thiệp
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

    // Link đẹp /nha-trai, /nha-gai, /ca-hai trả về chính index.html; trang tự đọc tên ở cuối đường dẫn để chọn thiệp (?t= cũ vẫn dùng được).
    // Viết hoa/thường khác hoặc có "/" ở cuối thì chuyển 301 về dạng chuẩn: ảnh/css/js trong trang dùng đường dẫn tương đối
    // (ở "/nha-trai/" chúng sẽ bị tìm sai thư mục), còn Express mặc định coi các dạng đó là cùng một đường dẫn.
    for (const name of PRETTY_LINKS) {
      const canonical = '/' + name;
      app.get(canonical, (req, res, next) => {
        if (req.path !== canonical) {
          const q = req.originalUrl.indexOf('?');
          return res.redirect(301, canonical + (q === -1 ? '' : req.originalUrl.slice(q)));
        }
        return res.sendFile('index.html', { root: config.frontendDir, headers: { 'Cache-Control': 'no-cache' } }, (err) => { if (err) next(err); });
      });
    }
  }

  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
