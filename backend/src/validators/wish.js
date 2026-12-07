'use strict';
/** Kiểm tra & làm sạch lời chúc khách gửi lên. Không tin bất cứ trường nào. */

const SITE_PATTERN = /^(groom|bride):[a-z0-9-]{1,90}$/; // khoá thiệp, vd "groom:dinh-ket-minh-nguyet" (chỉ còn thiệp Nhà Trai / Nhà Gái)
const MAX = { name: 60, message: 500 };

// Bỏ ký tự điều khiển (giữ xuống dòng) rồi cắt khoảng trắng đầu/cuối.
const stripControl = (s) => s.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();

function isValidSite(site) {
  return typeof site === 'string' && SITE_PATTERN.test(site);
}

function validateWish(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { errors: { body: 'Dữ liệu gửi lên phải là một đối tượng JSON.' } };
  }
  const errors = {};

  const text = (key, { max, singleLine = false, label }) => {
    const raw = body[key];
    if (raw === undefined || raw === null || raw === '') { errors[key] = `Thiếu ${label}.`; return ''; }
    if (typeof raw !== 'string') { errors[key] = `${label} phải là chuỗi.`; return ''; }
    let s = stripControl(raw);
    if (singleLine) s = s.replace(/\s+/g, ' ');
    if (!s) { errors[key] = `Thiếu ${label}.`; return ''; }
    if (s.length > max) { errors[key] = `${label} tối đa ${max} ký tự.`; return ''; }
    return s;
  };

  const name = text('name', { max: MAX.name, singleLine: true, label: 'họ tên' });
  const message = text('message', { max: MAX.message, label: 'lời chúc' });
  if (!isValidSite(body.site)) errors.site = 'site không hợp lệ (dạng "groom:ten-chu-re-ten-co-dau" hoặc "bride:…").';

  if (Object.keys(errors).length) return { errors };
  return { value: { site: body.site, name, message } };
}

module.exports = { validateWish, isValidSite, stripControl, MAX };
