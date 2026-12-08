'use strict';
/**
 * Nhận diện file nhạc theo nội dung (không tin đuôi file hay Content-Type trình duyệt gửi).
 * Chỉ nhận định dạng phát được trên cả iPhone lẫn Android: MP3, M4A/MP4 (AAC), AAC.
 */
function detectAudio(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return null;
  if (buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) return { mime: 'audio/mpeg', ext: 'mp3' }; // "ID3" — MP3 có thẻ tên bài
  if (buf.toString('latin1', 4, 8) === 'ftyp') return { mime: 'audio/mp4', ext: 'm4a' };            // M4A / MP4
  if (buf[0] === 0xff && (buf[1] & 0xf6) === 0xf0) return { mime: 'audio/aac', ext: 'aac' };          // AAC (ADTS)
  if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0 && (buf[1] & 0x06) !== 0) return { mime: 'audio/mpeg', ext: 'mp3' }; // MP3 không thẻ
  return null;
}

/** Lý do cụ thể cho vài định dạng hay gặp nhưng không nhận. */
function unsupportedReason(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return 'File rỗng hoặc quá nhỏ.';
  const head = buf.toString('latin1', 0, 4);
  if (head === 'RIFF' && buf.toString('latin1', 8, 12) === 'WAVE') return 'File .wav quá nặng cho điện thoại — hãy đổi sang .mp3 rồi tải lại.';
  if (head === 'OggS') return 'File .ogg/.opus không phát được trên iPhone — hãy dùng .mp3 hoặc .m4a.';
  if (head === 'fLaC') return 'File .flac không phát được trên một số điện thoại — hãy dùng .mp3 hoặc .m4a.';
  return 'File này không phải nhạc .mp3 hoặc .m4a.';
}

/** Tên file để hiện trên trang quản trị: bỏ đường dẫn, ký tự điều khiển, tối đa 120 ký tự. */
function cleanFilename(raw, ext) {
  let name = '';
  try { name = decodeURIComponent(String(raw || '')); } catch (e) { name = String(raw || ''); }
  name = name.split(/[\\/]/).pop().replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 120);
  return name || 'nhac-nen.' + ext;
}

module.exports = { detectAudio, unsupportedReason, cleanFilename };
