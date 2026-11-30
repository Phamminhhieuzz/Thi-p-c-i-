# Backend thiệp cưới

Node.js ≥ 22.13 · Express 5 · SQLite có sẵn trong Node (`node:sqlite`, không cần cài hay biên dịch gì thêm). Nhận RSVP và lời chúc từ frontend, đồng thời phục vụ luôn thư mục `../frontend` nên chạy một lệnh là có đủ cả trang lẫn API.

## Chạy

```bash
cd backend
npm install
npm start          # http://localhost:3000   (npm run dev: tự khởi động lại khi sửa code)
npm test           # 11 test tự động
```

Cấu hình bằng biến môi trường: chép `.env.example` thành `.env` rồi sửa (mọi dòng đều tuỳ chọn).

## Cấu trúc

```
backend/
├── src/
│   ├── server.js            ← điểm vào: mở DB, listen, tắt êm khi Ctrl+C
│   ├── app.js               ← lắp ráp Express (dùng chung cho server và test)
│   ├── config.js            ← đọc biến môi trường
│   ├── db.js                ← mở SQLite + migration (PRAGMA user_version)
│   ├── routes/              ← health · wishes · rsvps · admin (mỗi file 1 nhóm API)
│   ├── validators/rsvp.js   ← kiểm tra & làm sạch dữ liệu client gửi lên
│   ├── repositories/        ← toàn bộ câu SQL
│   ├── middleware/          ← adminAuth · rateLimit · errorHandler · securityHeaders
│   └── utils/csv.js         ← xuất CSV cho Excel
├── test/api.test.js         ← test API bằng node:test
├── data/                    ← file SQLite (wedding.db) sinh ra ở đây, không đưa lên git
└── .env.example
```

## API

| Phương thức & đường dẫn | Ai gọi | Mô tả |
|---|---|---|
| `GET /api/health` | ai cũng được | Kiểm tra server sống |
| `GET /api/wishes?site=<khoá thiệp>` | frontend | Sổ lưu bút: `{wishes:[{name, side, message, createdAt}]}`, mới nhất trước, tối đa 200 |
| `POST /api/rsvps` | frontend | Lưu RSVP. Body JSON: `site, invitationType, couple, name, side, attending, guests, message`. Trả `201 {ok, id, createdAt}` |
| `GET /api/admin/rsvps?site=&format=csv` | chủ thiệp | Toàn bộ RSVP (JSON, hoặc CSV mở thẳng bằng Excel). Cần `X-Admin-Key` |
| `GET /api/admin/summary?site=` | chủ thiệp | Tổng số phản hồi / số người đi / số khách theo từng bên |

`site` là khoá nhận diện một thiệp, frontend tự tạo theo mẫu `both:ten-chu-re-ten-co-dau` (không dấu). Nhờ đó một backend phục vụ được nhiều thiệp cùng lúc.

Lỗi luôn trả JSON `{error, message}`: `400` sai dữ liệu (kèm `details` theo từng trường), `401` sai khoá quản trị, `413` body quá lớn, `429` gửi quá nhiều, `503` chưa bật API quản trị.

## Bảo mật đã có

- Dữ liệu được kiểm tra chặt (độ dài, kiểu, khoá `site` đúng mẫu); giờ gửi do server quyết định.
- Giới hạn 20 lần gửi / IP / 15 phút (đổi được trong `.env`); body tối đa 10 KB.
- API quản trị tắt cho đến khi đặt `ADMIN_KEY`; so khoá bằng `timingSafeEqual`.
- CSV chặn "CSV injection" (ô bắt đầu bằng `=`, `+`, `-`, `@`).
- Chỉ nghe `127.0.0.1` theo mặc định; CORS tắt trừ khi liệt kê origin trong `CORS_ORIGINS`.
- Không đặt CSP vì thiệp dùng Tailwind Play CDN (cần script nội tuyến). Muốn CSP chặt thì build CSS tĩnh trước.

## Triển khai (gợi ý)

Chạy `npm start` sau nginx / Render / Railway, đặt `HOST=0.0.0.0`, `ADMIN_KEY` dài ngẫu nhiên, `TRUST_PROXY=1`. Cần ổ đĩa bền cho thư mục `data/` (file SQLite). Nếu frontend để ở host khác thì điền `CORS_ORIGINS` và đặt `apiEndpoint` thành link đầy đủ.
