# Backend thiệp cưới

Node.js ≥ 22.13 · Express 5 · lưu dữ liệu bằng **PostgreSQL** (khi có `DATABASE_URL`, dùng để deploy) hoặc **SQLite** có sẵn trong Node (`node:sqlite`, chạy local không cần cài gì). Nhận RSVP và lời chúc từ frontend, đồng thời phục vụ luôn thư mục `../frontend` nên chạy một lệnh là có đủ cả trang lẫn API.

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
│   ├── server.js            ← điểm vào: mở kho dữ liệu, listen, tắt êm khi Ctrl+C
│   ├── app.js               ← lắp ráp Express (dùng chung cho server và test)
│   ├── config.js            ← đọc biến môi trường
│   ├── storage.js           ← chọn kho dữ liệu: có DATABASE_URL → PostgreSQL, không → SQLite
│   ├── pgdb.js              ← kết nối PostgreSQL + migration (bảng schema_migrations)
│   ├── db.js                ← mở SQLite + migration (PRAGMA user_version)
│   ├── routes/              ← health · wishes · rsvps · admin (mỗi file 1 nhóm API)
│   ├── validators/rsvp.js   ← kiểm tra & làm sạch dữ liệu client gửi lên
│   ├── repositories/        ← toàn bộ câu SQL (bản SQLite và bản PostgreSQL, cùng giao diện)
│   ├── middleware/          ← adminAuth · rateLimit · errorHandler · securityHeaders (kèm header riêng cho /admin)
│   └── utils/csv.js         ← xuất CSV cho Excel
├── admin/                   ← trang quản trị xem khách phản hồi (index.html · admin.js · admin.css), phục vụ ở /admin
├── test/                    ← api.test.js (API) · repository.test.js (SQLite luôn chạy; PostgreSQL chạy khi đặt TEST_DATABASE_URL)
├── data/                    ← file SQLite (wedding.db) sinh ra ở đây khi không dùng PostgreSQL, không đưa lên git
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
| `GET /admin/` | chủ thiệp | Trang quản trị (HTML tĩnh). Mở trang không cần khoá nhưng phải nhập `ADMIN_KEY` mới xem được dữ liệu (xem mục dưới) |

`site` là khoá nhận diện một thiệp, frontend tự tạo theo mẫu `both:ten-chu-re-ten-co-dau` (không dấu). Nhờ đó một backend phục vụ được nhiều thiệp cùng lúc.

Lỗi luôn trả JSON `{error, message}`: `400` sai dữ liệu (kèm `details` theo từng trường), `401` sai khoá quản trị, `413` body quá lớn, `429` gửi quá nhiều, `503` chưa bật API quản trị.

## Trang quản trị `/admin`

Mở `https://<tên-miền>/admin/`, nhập `ADMIN_KEY` (Render → Environment) để xem: tổng số lượt phản hồi, số người sẽ tham dự, tổng số khách, bảng theo bên, danh sách chi tiết có lọc theo thiệp / bên / tham dự và ô tìm theo tên hoặc lời chúc (không phân biệt dấu), nút **Tải CSV** (mở được bằng Excel) và **Làm mới**.

- Khoá chỉ gửi bằng header `X-Admin-Key`, không nằm trên địa chỉ trang; lưu trong `sessionStorage` của tab (đóng tab là mất), nút **Đăng xuất** xoá ngay. Không dùng cookie.
- Trang không tải gì từ bên ngoài, CSP chỉ cho script/CSS cùng máy chủ, không cho nhúng iframe, có `noindex`, không cache. Tên và lời chúc luôn được hiển thị như chữ thường (không chạy HTML).
- Chưa đặt `ADMIN_KEY` thì trang báo rõ và API trả 503.
- Bộ lọc, tìm kiếm và bảng chạy ngay trên trình duyệt từ một lần tải toàn bộ danh sách; hợp với vài trăm đến vài nghìn lượt phản hồi. Nút **Tải CSV** chỉ lọc theo thiệp đang chọn.

## Bảo mật đã có

- Dữ liệu được kiểm tra chặt (độ dài, kiểu, khoá `site` đúng mẫu); giờ gửi do server quyết định.
- Giới hạn 20 lần gửi / IP / 15 phút (đổi được trong `.env`); body tối đa 10 KB.
- API quản trị tắt cho đến khi đặt `ADMIN_KEY`; so khoá bằng `timingSafeEqual`.
- CSV chặn "CSV injection" (ô bắt đầu bằng `=`, `+`, `-`, `@`).
- Chỉ nghe `127.0.0.1` theo mặc định; CORS tắt trừ khi liệt kê origin trong `CORS_ORIGINS`.
- Không đặt CSP vì thiệp dùng Tailwind Play CDN (cần script nội tuyến). Muốn CSP chặt thì build CSS tĩnh trước.

## Triển khai (gợi ý)

Chạy `npm start` sau nginx / Render / Railway, đặt `HOST=0.0.0.0`, `ADMIN_KEY` dài ngẫu nhiên, `TRUST_PROXY=1`, và **`DATABASE_URL`** (PostgreSQL: Neon, Supabase…) để RSVP không mất khi redeploy. Không có `DATABASE_URL` thì lưu bằng SQLite — chỉ bền khi có ổ đĩa bền cho thư mục `data/`; trên Render server in cảnh báo. `GET /api/health` trả `storage: "postgres"` hoặc `"sqlite"` để kiểm tra nhanh. Nếu frontend để ở host khác thì điền `CORS_ORIGINS` và đặt `apiEndpoint` thành link đầy đủ.

## Kiểm thử

```
npm test                                                       # SQLite (PostgreSQL bị bỏ qua)
TEST_DATABASE_URL=postgres://… npm test                        # thêm bộ kiểm tra PostgreSQL
```

`TEST_DATABASE_URL` phải trỏ vào một CSDL **dùng riêng để thử** — mỗi test xoá sạch bảng `rsvps`. Không bao giờ dùng link của thiệp thật.
