'use strict';
/** Kiểm tra & làm sạch dữ liệu client gửi lên. Không tin bất cứ trường nào. */

const INVITATION_TYPES = ['groom', 'bride', 'both'];
const SITE_PATTERN = /^(groom|bride|both):[a-z0-9-]{1,90}$/; // khoá thiệp, vd "both:nguyen-minh-khoi-tran-ngoc-han"
const MAX = { name: 60, side: 30, couple: 120, message: 500, guests: 20 };

// Bỏ ký tự điều khiển (giữ xuống dòng) rồi cắt khoảng trắng đầu/cuối.
const stripControl = (s) => s.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();

function isValidSite(site) {
  return typeof site === 'string' && SITE_PATTERN.test(site);
}

function validateRsvp(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { errors: { body: 'Dữ liệu gửi lên phải là một đối tượng JSON.' } };
  }
  const errors = {};

  const text = (key, { required = false, max, singleLine = false, label }) => {
    const raw = body[key];
    if (raw === undefined || raw === null || raw === '') {
      if (required) errors[key] = `Thiếu ${label}.`;
      return '';
    }
    if (typeof raw !== 'string') { errors[key] = `${label} phải là chuỗi.`; return ''; }
    let s = stripControl(raw);
    if (singleLine) s = s.replace(/\s+/g, ' ');
    if (required && !s) { errors[key] = `Thiếu ${label}.`; return ''; }
    if (s.length > max) { errors[key] = `${label} tối đa ${max} ký tự.`; return ''; }
    return s;
  };

  const name = text('name', { required: true, max: MAX.name, singleLine: true, label: 'họ tên' });
  const side = text('side', { max: MAX.side, singleLine: true, label: 'bên (side)' });
  const couple = text('couple', { max: MAX.couple, singleLine: true, label: 'tên cặp đôi' });
  const message = text('message', { max: MAX.message, label: 'lời chúc' });

  if (!INVITATION_TYPES.includes(body.invitationType)) errors.invitationType = 'invitationType phải là "groom", "bride" hoặc "both".';
  if (!isValidSite(body.site)) errors.site = 'site không hợp lệ (dạng "both:ten-co-dau-ten-chu-re").';
  else if (INVITATION_TYPES.includes(body.invitationType) && !body.site.startsWith(body.invitationType + ':')) {
    errors.site = 'site không khớp invitationType.';
  }

  if (typeof body.attending !== 'boolean') errors.attending = 'attending phải là true hoặc false.';
  let guests = 0;
  if (body.attending === true) {
    guests = body.guests;
    if (!Number.isInteger(guests) || guests < 1 || guests > MAX.guests) errors.guests = `guests phải là số nguyên từ 1 đến ${MAX.guests}.`;
  }

  if (Object.keys(errors).length) return { errors };
  return {
    value: { site: body.site, invitationType: body.invitationType, couple, name, side, attending: body.attending, guests, message },
  };
}

module.exports = { validateRsvp, isValidSite, stripControl, INVITATION_TYPES };
