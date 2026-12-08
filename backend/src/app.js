'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const express = require('express');
const cors = require('cors');
const apiRouter = require('./routes');
const { createWishRepository } = require('./repositories/wishRepository');
const { errorHandler, apiNotFound } = require('./middleware/errorHandler');
const { securityHeaders } = require('./middleware/securityHeaders');
const { renderIndex } = require('./sharePreview');

// Link đẹp: 2 tên này mở đúng trang thiệp. Phải trùng bảng FILES trong frontend/index.html và tên file frontend/configs/<tên>.config.js.
const PRETTY_LINKS = ['nha-trai', 'nha-gai'];
// Trang nhắc "mở đúng link được gửi": trả cho trang gốc, link thiệp chung cũ (/ca-hai) và mọi đường dẫn lạ.
const NOTICE_FILE = 'khong-tim-thay.html';

/**
 * Mã phiên bản gắn vào đường dẫn js/css trong trang thiệp (?v=…): mỗi lần deploy là đường dẫn mới, nên điện thoại đã
 * mở thiệp trước đó cũng phải tải code mới ngay (không dùng lại bản cũ trong bộ nhớ đệm).
 * Render cho sẵn RENDER_GIT_COMMIT; chạy trên máy thì lấy dấu vân tay nội dung các file js/css.
 */
function assetVersion(frontendDir) {
  const commit = String(process.env.RENDER_GIT_COMMIT || '').trim();
  if (/^[0-9a-f]{7,40}$/i.test(commit)) return commit.slice(0, 10);
  const hash = crypto.createHash('sha1');
  const walk = (dir) => {
    let entries = [];
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
    entries.sort((a, b) => a.name.localeCompare(b.name)).forEach((e) => {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else if (/\.(js|css)$/i.test(e.name)) hash.update(e.name).update(fs.readFileSync(full));
    });
  };
  walk(path.join(frontendDir, 'js'));
  walk(path.join(frontendDir, 'css'));
  return hash.digest('hex').slice(0, 10);
}
// "./js/…/x.js", "./css/x.css" trong src/href → thêm ?v=<phiên bản>
const withAssetVersion = (html, version) =>
  html.replace(/(\s(?:src|href)=")(\.\/(?:js|css)\/[^"?#]+\.(?:js|css))"/g, (m, attr, url) => attr + url + '?v=' + version + '"');

/**
 * Tạo ứng dụng Express (chưa listen) để dùng cho cả server thật lẫn test.
 *  - /api/*              : REST API (sổ lưu bút)
 *  - /nha-trai, /nha-gai : link đẹp, trả về index.html của thiệp
 *  - /, /ca-hai, link lạ : trang nhắc mở đúng link (404); "/?t=nha-trai" kiểu cũ chuyển 301 về link đẹp
 *  - còn lại             : phục vụ file tĩnh của thư mục frontend
 * Truyền `repo` (từ storage.js) hoặc `db` (SQLite, dùng cho test).
 */
function createApp({ db, repo: givenRepo, config }) {
  const app = express();
  const repo = givenRepo || createWishRepository(db); // test truyền db (SQLite); server thật truyền repo từ storage.js

  app.disable('x-powered-by');
  app.set('trust proxy', config.trustProxy);
  app.use(securityHeaders);

  if (config.corsOrigins.length) {
    app.use('/api', cors({
      origin: config.corsOrigins.includes('*') ? true : config.corsOrigins,
      methods: ['GET', 'POST'],
      allowedHeaders: ['Content-Type'],
      maxAge: 600,
    }));
  }
  // text/plain vẫn được đọc như JSON để tương thích client cũ (tránh CORS preflight)
  app.use('/api', express.json({ limit: '10kb', type: ['application/json', 'text/plain'] }));
  app.use('/api', apiRouter({ repo, config }), apiNotFound);

  if (fs.existsSync(config.frontendDir)) {
    const version = assetVersion(config.frontendDir);
    const sendNotice = (req, res, next) =>
      res.status(404).sendFile(NOTICE_FILE, { root: config.frontendDir, headers: { 'Cache-Control': 'no-cache' } }, (err) => { if (err) next(err); });

    // Trang gốc và /index.html: link kiểu cũ "?t=nha-trai" chuyển về link đẹp; còn lại nhắc mở đúng link (không còn thiệp chung).
    app.get(['/', '/index.html'], (req, res, next) => {
      const t = String(req.query.t || '').trim().toLowerCase();
      if (PRETTY_LINKS.includes(t)) return res.redirect(301, '/' + t);
      return sendNotice(req, res, next);
    });
    app.get('/ca-hai', sendNotice); // link thiệp chung đã bỏ (12/2026)

    // Ảnh/font cache 1 giờ (production); HTML, css, js và file config luôn phải kiểm tra lại (ETag, không đổi thì trả 304)
    // để bản sửa có hiệu lực ngay sau khi deploy — trước 08/12/2026 js/css cache 1 giờ nên máy đã mở thiệp vẫn chạy code cũ.
    const revalidate = (file) => {
      const rel = path.relative(config.frontendDir, file).split(path.sep);
      return rel[0] === 'configs' || ['.html', '.js', '.css'].includes(path.extname(file).toLowerCase());
    };
    app.use(express.static(config.frontendDir, {
      dotfiles: 'ignore',
      index: false,
      maxAge: config.env === 'production' ? '1h' : 0,
      setHeaders: (res, file) => { if (revalidate(file)) res.setHeader('Cache-Control', 'no-cache'); },
    }));

    // Link đẹp /nha-trai, /nha-gai trả về chính index.html (đã chèn thẻ xem trước link); trang tự đọc tên ở cuối đường dẫn để chọn thiệp (?t= cũ vẫn dùng được).
    // Viết hoa/thường khác hoặc có "/" ở cuối thì chuyển 301 về dạng chuẩn: ảnh/css/js trong trang dùng đường dẫn tương đối
    // (ở "/nha-trai/" chúng sẽ bị tìm sai thư mục), còn Express mặc định coi các dạng đó là cùng một đường dẫn.
    for (const name of PRETTY_LINKS) {
      const canonical = '/' + name;
      app.get(canonical, (req, res, next) => {
        if (req.path !== canonical) {
          const q = req.originalUrl.indexOf('?');
          return res.redirect(301, canonical + (q === -1 ? '' : req.originalUrl.slice(q)));
        }
        // Chèn thẻ xem trước link (og:…) lấy từ khối share của configs/<tên>.config.js — Zalo/Messenger không chạy JS nên phải có sẵn trong HTML.
        // Đồng thời gắn ?v=<phiên bản> vào mọi đường dẫn js/css để bản deploy mới có hiệu lực ngay trên máy đã mở thiệp.
        try {
          const html = withAssetVersion(renderIndex(config.frontendDir, name, req.protocol + '://' + req.get('host')), version);
          res.set('Cache-Control', 'no-cache').type('html');
          return res.send(html);
        } catch (err) { return next(err); }
      });
    }

    // Đường dẫn lạ (khách gõ sai, link cũ) → trang nhắc mở đúng link thay cho chữ "Cannot GET".
    app.use((req, res, next) => (req.method === 'GET' || req.method === 'HEAD' ? sendNotice(req, res, next) : next()));
  }

  app.use(errorHandler);
  return app;
}

module.exports = { createApp, PRETTY_LINKS };
