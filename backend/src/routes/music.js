'use strict';
const express = require('express');
const { adminAuth, adminLimiter } = require('../middleware/adminAuth');
const { detectAudio, unsupportedReason, cleanFilename } = require('../validators/music');
const { readSiteConfig } = require('../siteConfig');

/**
 * Nhạc nền dùng chung cho cả 2 link thiệp:
 *   GET    /api/music          → phát bài cô dâu chú rể đã tải lên (hỗ trợ tải từng đoạn — iPhone bắt buộc); 404 nếu đang dùng nhạc mặc định
 *   GET    /api/admin/music    → (cần mật khẩu) bài đang dùng + nhạc mặc định + dung lượng tối đa
 *   PUT    /api/admin/music    → (cần mật khẩu) tải bài mới: body là nguyên file, header X-File-Name = tên file (encodeURIComponent)
 *   DELETE /api/admin/music    → (cần mật khẩu) xoá bài đã tải, quay về nhạc mặc định trong configs/*.config.js
 */
module.exports = function musicRoutes({ music, config }) {
  const router = express.Router();
  const guard = [adminLimiter(config.adminRateLimit), adminAuth(config.adminKey)];
  const maxBytes = config.musicMaxBytes || 15 * 1024 * 1024;

  const defaultSrc = () => {
    try { const c = readSiteConfig(config.frontendDir, 'nha-trai'); return String((c && c.music && c.music.src) || ''); } catch (e) { return ''; }
  };
  const view = (meta) => ({
    custom: !!meta,
    filename: meta ? meta.filename : '',
    size: meta ? meta.size : 0,
    mime: meta ? meta.mime : '',
    updatedAt: meta ? meta.updatedAt : '',
    url: meta ? '/api/music?v=' + meta.version : '',
    defaultSrc: defaultSrc(),
    maxBytes,
  });

  router.get('/music', async (req, res) => {
    const f = await music.file();
    if (!f) return res.status(404).json({ error: 'not_found', message: 'Chưa có nhạc tải lên — thiệp đang dùng nhạc mặc định.' });
    const etag = '"music-' + f.version + '"';
    res.set({
      'Content-Type': f.mime,
      'Accept-Ranges': 'bytes',
      ETag: etag,
      // Link có ?v= đúng bản hiện tại thì cho lưu lâu (tải bài mới = link mới); không có thì luôn hỏi lại
      'Cache-Control': req.query.v === f.version ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
    if (req.get('if-none-match') === etag) return res.status(304).end();
    const range = req.range(f.size);
    if (range === -1) { res.set('Content-Range', 'bytes */' + f.size); return res.status(416).end(); }
    if (Array.isArray(range) && range.type === 'bytes' && range.length) {
      const { start, end } = range[0];
      res.status(206).set({ 'Content-Range': 'bytes ' + start + '-' + end + '/' + f.size, 'Content-Length': String(end - start + 1) });
      return req.method === 'HEAD' ? res.end() : res.end(f.data.subarray(start, end + 1));
    }
    res.set('Content-Length', String(f.size));
    return req.method === 'HEAD' ? res.end() : res.end(f.data);
  });

  router.get('/admin/music', guard, async (req, res) => res.json(view(await music.meta())));

  router.put('/admin/music', guard, express.raw({ type: () => true, limit: maxBytes }), async (req, res) => {
    const data = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    const kind = detectAudio(data);
    if (!kind) return res.status(415).json({ error: 'unsupported_media', message: unsupportedReason(data) });
    const meta = await music.save({ filename: cleanFilename(req.get('x-file-name'), kind.ext), mime: kind.mime, data });
    return res.json(view(meta));
  });

  router.delete('/admin/music', guard, async (req, res) => {
    await music.remove();
    return res.json(view(null));
  });

  return router;
};
