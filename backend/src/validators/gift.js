'use strict';
/** Kiểm tra & làm sạch thông tin khách báo "đã chuyển khoản mừng cưới". Không tin bất cứ trường nào. */
const { isValidSite, stripControl } = require('./rsvp');

const RECIPIENTS = ['groom', 'bride'];
const MAX = { name: 60, couple: 120, message: 300, amount: 10_000_000_000 }; // trần số tiền 10 tỷ đồng: chặn nhập nhầm, vẫn nằm trong số nguyên an toàn

function validateGift(body) {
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
  const couple = text('couple', { max: MAX.couple, singleLine: true, label: 'tên cặp đôi' });
  const message = text('message', { max: MAX.message, label: 'lời nhắn' });

  // Số tiền là tuỳ chọn: bỏ trống/null = khách không ghi. Có ghi thì phải là số nguyên dương (đồng).
  let amount = null;
  if (body.amount !== undefined && body.amount !== null) {
    if (!Number.isInteger(body.amount) || body.amount < 1 || body.amount > MAX.amount) {
      errors.amount = `amount phải là số nguyên đồng từ 1 đến ${MAX.amount}, hoặc bỏ trống.`;
    } else amount = body.amount;
  }

  if (!RECIPIENTS.includes(body.recipient)) errors.recipient = 'recipient phải là "groom" hoặc "bride".';
  if (!isValidSite(body.site)) errors.site = 'site không hợp lệ (dạng "both:ten-co-dau-ten-chu-re").';
  else if (RECIPIENTS.includes(body.recipient) && /^(groom|bride):/.test(body.site) && !body.site.startsWith(body.recipient + ':')) {
    errors.recipient = 'recipient không khớp site (thiệp một bên chỉ nhận mừng cho bên đó).';
  }

  if (Object.keys(errors).length) return { errors };
  return { value: { site: body.site, couple, recipient: body.recipient, name, amount, message } };
}

module.exports = { validateGift, RECIPIENTS, MAX_AMOUNT: MAX.amount };
