'use strict';
/** Xuất CSV mở được trực tiếp bằng Excel (có BOM UTF-8) và chặn "CSV injection" (ô bắt đầu bằng = + - @). */

function cell(value) {
  let s = value === null || value === undefined ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function toCsv(rows, columns) {
  const lines = [columns.map((c) => cell(c.header)).join(',')];
  rows.forEach((row) => lines.push(columns.map((c) => cell(c.value(row))).join(',')));
  return '﻿' + lines.join('\r\n') + '\r\n';
}

module.exports = { toCsv };
