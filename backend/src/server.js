'use strict';
const fs = require('node:fs');
const config = require('./config');
const { createStorage } = require('./storage');
const { createApp } = require('./app');

async function main() {
  let storage;
  try {
    storage = await createStorage(config);
  } catch (err) {
    console.error(`\nKhông khởi động được kho dữ liệu:\n  ${String(err.message).replace(/\n/g, '\n  ')}\n`);
    process.exit(1);
  }
  const app = createApp({ repo: storage.repo, musicRepo: storage.musicRepo, config });

  const server = app.listen(config.port, config.host, () => {
    const shown = config.host === '0.0.0.0' ? 'localhost' : config.host;
    console.log(`Thiệp cưới đang chạy:  http://${shown}:${config.port}`);
    console.log(`  API:       http://${shown}:${config.port}/api/health`);
    console.log(`  Dữ liệu:   ${storage.kind === 'postgres' ? 'PostgreSQL → ' : 'SQLite → '}${storage.where}`);
    console.log(`  Frontend:  ${config.frontendDir}${fs.existsSync(config.frontendDir) ? '' : '  (KHÔNG TÌM THẤY — kiểm tra FRONTEND_DIR)'}`);
    console.log(`  Quản trị:  http://${shown}:${config.port}/admin/${config.adminKey ? '' : '  (ĐANG TẮT — đặt ADMIN_KEY để bật)'}`);
    if (storage.kind === 'sqlite' && (process.env.RENDER || config.env === 'production')) {
      console.warn('  ⚠ CẢNH BÁO: đang lưu bằng SQLite trên máy chủ — lời chúc sẽ MẤT khi deploy lại/khởi động lại. Đặt DATABASE_URL (PostgreSQL) để lưu bền.');
    }
  });

  server.on('error', (err) => {
    console.error(err.code === 'EADDRINUSE' ? `Cổng ${config.port} đang bị chiếm. Đổi PORT trong .env hoặc tắt chương trình đang dùng cổng này.` : err);
    process.exit(1);
  });

  function shutdown(signal) {
    console.log(`\n${signal}: đang tắt server…`);
    server.close(() => { Promise.resolve(storage.close()).catch(() => {}).finally(() => process.exit(0)); });
    setTimeout(() => process.exit(1), 5000).unref();
  }
  ['SIGINT', 'SIGTERM'].forEach((s) => process.on(s, () => shutdown(s)));
}

main();
