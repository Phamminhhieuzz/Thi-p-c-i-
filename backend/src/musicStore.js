'use strict';
/**
 * Nhạc nền do cô dâu chú rể tải lên (trang /admin), dùng chung cho cả 2 link.
 * Giữ sẵn thông tin + dữ liệu bài trong bộ nhớ máy chủ để trang thiệp không phải hỏi CSDL mỗi lần mở, và để phát nhạc nhanh
 * (iPhone tải nhạc theo từng đoạn nhỏ — mỗi đoạn là một lần gọi). Tải bài mới / xoá bài thì làm mới bộ nhớ ngay.
 */
const SLOT = 'chung';

function createMusicStore(repo) {
  let meta;          // undefined = chưa đọc CSDL · null = chưa có bài tải lên · object = thông tin bài
  let file = null;   // { version, mime, size, data }
  const versionOf = (m) => Date.parse(m.updatedAt).toString(36) + m.size.toString(36); // đổi mỗi lần tải bài mới
  const withVersion = (m) => (m ? { ...m, version: versionOf(m) } : null);

  return {
    /** Thông tin bài đang dùng (kèm `version` để gắn vào link), hoặc null nếu đang dùng nhạc mặc định. */
    async meta() {
      if (meta === undefined) meta = await repo.getMeta(SLOT);
      return withVersion(meta);
    },
    /** Dữ liệu bài để phát, hoặc null. */
    async file() {
      const m = await this.meta();
      if (!m) return null;
      if (!file || file.version !== m.version) {
        const f = await repo.getFile(SLOT);
        if (!f) { meta = null; file = null; return null; }
        file = { version: versionOf(f), mime: f.mime, size: f.data.length, data: f.data };
      }
      return file;
    },
    async save({ filename, mime, data }) {
      meta = await repo.put(SLOT, { filename, mime, data });
      file = { version: versionOf(meta), mime, size: data.length, data };
      return withVersion(meta);
    },
    async remove() {
      const had = await repo.remove(SLOT);
      meta = null; file = null;
      return had;
    },
  };
}

module.exports = { createMusicStore, SLOT };
