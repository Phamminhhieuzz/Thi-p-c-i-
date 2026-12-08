'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

/**
 * Đọc window.WEDDING_CONFIG trong frontend/configs/<tên>.config.js (chạy file trong hộp cát chỉ có `window`, tối đa 200 ms).
 * Ném lỗi nếu file thiếu/hỏng — nơi gọi tự quyết định xử lý.
 */
function readSiteConfig(frontendDir, name) {
  const code = fs.readFileSync(path.join(frontendDir, 'configs', name + '.config.js'), 'utf8');
  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox, { timeout: 200, filename: name + '.config.js' });
  return sandbox.window.WEDDING_CONFIG || null;
}

module.exports = { readSiteConfig };
