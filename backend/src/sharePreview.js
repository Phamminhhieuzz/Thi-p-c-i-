'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Dấu mốc trong frontend/index.html: thẻ xem trước link được chèn ngay sau dòng này.
const MARKER_RE = /^[ \t]*<!-- XEM-TRUOC-LINK:[^\n]*-->[ \t]*\r?\n/m;
const TITLE_RE = /<title>[^<]*<\/title>/;

const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Đọc khối `share` trong frontend/configs/<link>.config.js (chạy file trong hộp cát, chỉ có `window`).
 * File hỏng/thiếu → null (trang vẫn mở bình thường, chỉ thiếu xem trước).
 */
function readShare(frontendDir, name) {
  try {
    const code = fs.readFileSync(path.join(frontendDir, 'configs', name + '.config.js'), 'utf8');
    const sandbox = { window: {} };
    vm.runInNewContext(code, sandbox, { timeout: 200, filename: name + '.config.js' });
    const share = sandbox.window.WEDDING_CONFIG && sandbox.window.WEDDING_CONFIG.share;
    if (!share || typeof share !== 'object') return null;
    const str = (v) => (typeof v === 'string' ? v.trim() : '');
    return { title: str(share.title), description: str(share.description), image: str(share.image) };
  } catch (err) {
    console.error('[xem-truoc-link] không đọc được khối share của ' + name + ':', err.message);
    return null;
  }
}

/** Trả index.html đã chèn thẻ og:/twitter: cho link `name`; `origin` dạng "https://ten-mien" để tạo đường dẫn tuyệt đối. */
function renderIndex(frontendDir, name, origin) {
  let html = fs.readFileSync(path.join(frontendDir, 'index.html'), 'utf8');
  const share = readShare(frontendDir, name);
  if (!share || !share.title) return html;

  const url = origin + '/' + name;
  // Ảnh: chỉ nhận đường dẫn tương đối trong thư mục frontend (vd "images/share-nha-trai.jpg") hoặc link https:// đầy đủ.
  let image = '';
  if (/^https:\/\//i.test(share.image)) image = share.image;
  else if (share.image && !/^[a-z][a-z0-9+.-]*:|^\/\/|\.\./i.test(share.image)) image = origin + '/' + share.image.replace(/^\.?\//, '');

  const tags = [
    ['property', 'og:type', 'website'],
    ['property', 'og:site_name', share.title],
    ['property', 'og:title', share.title],
    ['property', 'og:description', share.description],
    ['property', 'og:url', url],
    ['property', 'og:locale', 'vi_VN'],
    ['property', 'og:image', image],
    ['property', 'og:image:width', image ? '1200' : ''],
    ['property', 'og:image:height', image ? '630' : ''],
    ['property', 'og:image:alt', image ? share.title : ''],
    ['name', 'twitter:card', image ? 'summary_large_image' : 'summary'],
    ['name', 'twitter:title', share.title],
    ['name', 'twitter:description', share.description],
    ['name', 'twitter:image', image],
    ['name', 'description', share.description],
  ].filter(([, , v]) => v)
    .map(([attr, key, v]) => '  <meta ' + attr + '="' + key + '" content="' + escAttr(v) + '" />')
    .join('\n') + '\n  <link rel="canonical" href="' + escAttr(url) + '" />\n';

  html = html.replace(TITLE_RE, () => '<title>' + escAttr(share.title) + '</title>');
  if (MARKER_RE.test(html)) html = html.replace(MARKER_RE, (m) => m + tags);
  else html = html.replace('</head>', () => tags + '</head>');
  return html;
}

module.exports = { renderIndex, readShare };
