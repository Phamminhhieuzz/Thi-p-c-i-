'use strict';
const fs = require('node:fs');
const config = require('./config');
const { openDatabase } = require('./db');
const { createApp } = require('./app');

const db = openDatabase(config.dbPath);
const app = createApp({ db, config });

const server = app.listen(config.port, config.host, () => {
  const shown = config.host === '0.0.0.0' ? 'localhost' : config.host;
  console.log(`Thiệp cưới đang chạy:  http://${shown}:${config.port}`);
  console.log(`  API:       http://${shown}:${config.port}/api/health`);
  console.log(`  Dữ liệu:   ${config.dbPath}`);
  console.log(`  Frontend:  ${config.frontendDir}${fs.existsSync(config.frontendDir) ? '' : '  (KHÔNG TÌM THẤY — kiểm tra FRONTEND_DIR)'}`);
  console.log(`  Quản trị:  ${config.adminKey ? 'bật (/api/admin, cần ADMIN_KEY)' : 'tắt (chưa đặt ADMIN_KEY)'}`);
});

server.on('error', (err) => {
  console.error(err.code === 'EADDRINUSE' ? `Cổng ${config.port} đang bị chiếm. Đổi PORT trong .env hoặc tắt chương trình đang dùng cổng này.` : err);
  process.exit(1);
});

function shutdown(signal) {
  console.log(`\n${signal}: đang tắt server…`);
  server.close(() => { db.close(); process.exit(0); });
  setTimeout(() => process.exit(1), 5000).unref();
}
['SIGINT', 'SIGTERM'].forEach((s) => process.on(s, () => shutdown(s)));
