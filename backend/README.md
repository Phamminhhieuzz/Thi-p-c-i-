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
│   ├── app.js               ← lắp ráp Express (dùng chung cho server và test), kèm link đẹp /nha-trai · /nha-gai · /ca-hai
│   ├── config.js            ← đọc biến môi trường
│   ├── storage.js           ← chọn kho dữ liệu: có DATABASE_URL → PostgreSQL, không → SQLite
│   ├── pgdb.js              ← kết nối PostgreSQL + migration (bảng schema_migrations)
│   ├── db.js                ← mở SQLite + migration (PRAGMA user_version)
│   ├── routes/              ← health · wishes · rsvps · gifts · admin (mỗi file 1 nhóm API)
│   ├── validators/          ← rsvp.js · gift.js: kiểm tra & làm sạch dữ liệu client gửi lên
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
| `GET /api/wishes?site=<khoá thiệp>` | frontend | Sổ lưu bút: `{wishes:[{name, side, message, createdAt}]}`, mới nhất trước, tối đa 200. **Chỉ trả lời chúc đã được duyệt** (xem mục "Duyệt lời chúc") |
| `POST /api/rsvps` | frontend | Lưu RSVP. Body JSON: `site, invitationType, couple, name, side, attending, guests, message`. Trả `201 {ok, id, createdAt}` |
| `GET /api/admin/rsvps?site=&format=csv` | chủ thiệp | Toàn bộ RSVP (JSON có thêm `approved`, hoặc CSV mở thẳng bằng Excel, cột cuối "Trạng thái lời chúc"). Cần `X-Admin-Key` |
| `POST /api/gifts` | frontend | Khách báo "đã chuyển khoản mừng cưới" (xem mục "Mừng cưới"). Body JSON: `site, couple, recipient ("groom"\|"bride"), name, amount (số nguyên đồng, tuỳ chọn), message (tuỳ chọn)`. Trả `201 {ok, id, createdAt}` |
| `PATCH /api/admin/rsvps/:id` | chủ thiệp | Duyệt hoặc ẩn lời chúc của 1 dòng. Body JSON `{"approved": true\|false}`. Trả `{ok, id, approved}`; `400` sai id/body, `404` không có dòng đó |
| `GET /api/admin/gifts?site=&format=csv` | chủ thiệp | Toàn bộ lượt mừng cưới khách đã báo (JSON `{total, gifts}` hoặc CSV mở bằng Excel). Cần `X-Admin-Key` |
| `PATCH /api/admin/gifts/:id` | chủ thiệp | Đánh dấu đã đối chiếu với sao kê. Body JSON `{"reconciled": true\|false}`. Trả `{ok, id, reconciled}`; `400` sai id/body, `404` không có dòng đó |
| `GET /api/admin/summary?site=` | chủ thiệp | Tổng số phản hồi / số người đi / số khách theo từng bên |
| `GET /admin/` | chủ thiệp | Trang quản trị (HTML tĩnh). Mở trang không cần khoá nhưng phải nhập `ADMIN_KEY` mới xem được dữ liệu (xem mục dưới) |

`site` là khoá nhận diện một thiệp, frontend tự tạo theo mẫu `both:ten-chu-re-ten-co-dau` (không dấu). Nhờ đó một backend phục vụ được nhiều thiệp cùng lúc.

Lỗi luôn trả JSON `{error, message}`: `400` sai dữ liệu (kèm `details` theo từng trường), `401` sai khoá quản trị, `413` body quá lớn, `429` gửi quá nhiều, `503` chưa bật API quản trị.

## Duyệt lời chúc

Lời chúc khách gửi kèm RSVP **không hiện ngay** trong Sổ lưu bút: nó nằm ở trạng thái *chờ duyệt* cho tới khi chủ thiệp bấm **Duyệt** ở `/admin`. Mục đích: trẻ con hoặc người nghịch ghi linh tinh không hiện công khai.

- Mọi dòng mới có `approved = false`. Chỉ `GET /api/wishes` lọc theo `approved`; thống kê, danh sách admin và CSV vẫn tính cả lời chưa duyệt (RSVP vẫn là RSVP).
- **Ẩn** chỉ đổi `approved` về `false`, không xoá dữ liệu. Người gửi vẫn thấy lời của mình trên máy họ (bản lưu trong trình duyệt) nên không biết bị ẩn.
- Khách không tự duyệt được: `POST /api/rsvps` bỏ qua mọi trường `approved`; chỉ API admin (cần `ADMIN_KEY`) đổi được.
- **Nâng cấp từ bản cũ:** migration thêm cột `approved` (mặc định `false`) nên **mọi lời chúc đã có trước đó sẽ chuyển sang "chờ duyệt" và biến mất khỏi thiệp** cho tới khi bạn duyệt lại. Chỉ ảnh hưởng nếu đã có dữ liệu thật trước khi nâng cấp.
- Form trên thiệp có dòng nhắc "Lời chúc sẽ hiện … sau khi cô dâu chú rể duyệt" khi thiệp chạy cùng backend (`apiEndpoint` có giá trị); chế độ demo không có dòng này vì không có ai duyệt.

## Mừng cưới (khách tự báo đã chuyển khoản)

Mã VietQR chỉ là ảnh để mở app ngân hàng; tiền đi qua hệ thống ngân hàng nên web **không tự biết** ai đã chuyển. Vì vậy trong khung "Hộp mừng cưới" có nút **Tôi đã chuyển khoản**: khách điền tên (bắt buộc), số tiền và lời nhắn (tuỳ chọn) rồi gửi; thông tin hiện ngay ở mục **Mừng cưới** của `/admin` để cô dâu chú rể ghi sổ.

- **Do khách tự khai, chưa phải xác nhận của ngân hàng.** Mỗi dòng có nút **Đánh dấu khớp** (`reconciled`) để cô dâu chú rể tick sau khi so với sao kê. Khách không tự đánh dấu được: `POST /api/gifts` bỏ qua mọi trường `reconciled`, `id`, `createdAt` gửi lên.
- Bảng `gifts` (migration v3 cho cả SQLite và PostgreSQL): `id, site, couple, recipient, name, amount, message, reconciled, created_at`. `amount` là số nguyên đồng, `NULL` nếu khách không ghi; trần 10 tỷ; CSDL cũng có `CHECK` (số tiền > 0, người nhận groom/bride). **Không lưu số tài khoản hay bất kỳ thông tin ngân hàng nào của khách.**
- `recipient` = thẻ QR khách đang xem (Chú rể / Cô dâu). Thiệp một bên (`groom:` / `bride:`) chỉ nhận đúng người nhận của bên đó.
- Dữ liệu này **riêng tư**: không có API công khai nào đọc lại, không lẫn vào sổ lưu bút hay danh sách RSVP; chỉ admin (cần `ADMIN_KEY`) đọc được. Có giới hạn tốc độ cùng mức với RSVP (mặc định 20 lần / IP / 15 phút) nhưng **mỗi API đếm riêng**: gửi RSVP không làm hết lượt báo mừng cưới và ngược lại.
- Frontend chỉ hiện nút khi thiệp chạy cùng backend (`apiEndpoint` có giá trị); chế độ demo không có nơi nhận nên ẩn. Số tiền gõ như `1.500.000` được chấp nhận; `500k` bị từ chối kèm hướng dẫn (tránh hiểu nhầm thành 500 đồng).
- **Giới hạn đã biết:** khách bấm gửi 2 lần (ví dụ tải lại trang) sẽ thành 2 dòng, chưa có tự gộp trùng; chưa có nút xoá dòng trong `/admin` (xoá bằng SQL nếu cần). Muốn tự động khớp với ngân hàng thì cần dịch vụ thông báo biến động số dư (SePay, Casso/payOS…) — chưa làm, chưa kiểm tra phí/ngân hàng hỗ trợ.

## Trang quản trị `/admin`

Mở `https://<tên-miền>/admin/`, nhập `ADMIN_KEY` (Render → Environment) để xem: tổng số lượt phản hồi, số người sẽ tham dự, tổng số khách, số **lời chúc chờ duyệt**, bảng theo bên, danh sách chi tiết có lọc theo thiệp / bên / tham dự / trạng thái lời chúc và ô tìm theo tên hoặc lời chúc (không phân biệt dấu), nút **Duyệt / Ẩn** ở từng dòng, nút **Tải CSV** (mở được bằng Excel) và **Làm mới**. Có 2 mục chuyển bằng tab: **Khách phản hồi** và **Mừng cưới** (huy hiệu trên tab = số lượt chưa đối chiếu). Mục Mừng cưới có thống kê (số lượt, tổng tiền khách khai, đã/chưa đối chiếu), bộ lọc theo thiệp / người nhận / đối chiếu / tìm tên hoặc lời nhắn, nút **Đánh dấu khớp**, **Tải CSV** và **In / Lưu PDF** (dùng hộp thoại in của trình duyệt, chọn "Lưu dưới dạng PDF"; chỉ in các dòng đang hiển thị).

- Khoá chỉ gửi bằng header `X-Admin-Key`, không nằm trên địa chỉ trang; lưu trong `sessionStorage` của tab (đóng tab là mất), nút **Đăng xuất** xoá ngay. Không dùng cookie.
- Trang không tải gì từ bên ngoài, CSP chỉ cho script/CSS cùng máy chủ, không cho nhúng iframe, có `noindex`, không cache. Tên và lời chúc luôn được hiển thị như chữ thường (không chạy HTML).
- Chưa đặt `ADMIN_KEY` thì trang báo rõ và API trả 503.
- Bộ lọc, tìm kiếm và bảng chạy ngay trên trình duyệt từ một lần tải toàn bộ danh sách; hợp với vài trăm đến vài nghìn lượt phản hồi. Nút **Tải CSV** chỉ lọc theo thiệp đang chọn.

## Bảo mật đã có

- Dữ liệu được kiểm tra chặt (độ dài, kiểu, khoá `site` đúng mẫu); giờ gửi do server quyết định.
- Giới hạn 20 lần gửi / IP / 15 phút cho **mỗi** API gửi dữ liệu (`/api/rsvps` và `/api/gifts` đếm riêng; đổi mức trong `.env`); body tối đa 10 KB.
- API quản trị tắt cho đến khi đặt `ADMIN_KEY`; so khoá bằng `timingSafeEqual`.
- CSV chặn "CSV injection" (ô bắt đầu bằng `=`, `+`, `-`, `@`).
- Chỉ nghe `127.0.0.1` theo mặc định; CORS tắt trừ khi liệt kê origin trong `CORS_ORIGINS`.
- Không đặt CSP vì thiệp dùng Tailwind Play CDN (cần script nội tuyến). Muốn CSP chặt thì build CSS tĩnh trước.

## Link đẹp

Ngoài kiểu cũ `/?t=nha-trai`, `/?t=nha-gai`, `/?t=ca-hai`, backend trả trang thiệp ở 3 đường dẫn **`/nha-trai`**, **`/nha-gai`**, **`/ca-hai`** (danh sách `PRETTY_LINKS` trong `src/app.js`). Trang tự đọc tên ở cuối đường dẫn để chọn file trong `frontend/configs/` (xem `frontend/index.html`); `?t=` hợp lệ vẫn được ưu tiên nên link đã gửi không đổi nghĩa.

- Viết hoa khác (`/NHA-GAI`) hoặc có `/` ở cuối (`/nha-trai/`) → server trả `301` về dạng chuẩn (giữ nguyên `?query`), vì ảnh/css/js trong trang dùng đường dẫn tương đối và sẽ hỏng nếu trang nằm ở `/nha-trai/`.
- Tên khác (`/khong-co`), đường dẫn con (`/nha-trai/config.js`) và phương thức khác GET/HEAD vẫn `404`.
- Cache giống mọi file `.html`: `Cache-Control: no-cache` kèm ETag.
- Thêm tên mới = thêm vào `PRETTY_LINKS`, vào bảng `FILES` trong `index.html` và tạo `configs/<tên>.config.js`. Các đường dẫn này chạy trên mọi tên miền nên gắn domain riêng không phải sửa code.

## Triển khai (gợi ý)

Chạy `npm start` sau nginx / Render / Railway, đặt `HOST=0.0.0.0`, `ADMIN_KEY` dài ngẫu nhiên, `TRUST_PROXY=1`, và **`DATABASE_URL`** (PostgreSQL: Neon, Supabase…) để RSVP không mất khi redeploy. Không có `DATABASE_URL` thì lưu bằng SQLite — chỉ bền khi có ổ đĩa bền cho thư mục `data/`; trên Render server in cảnh báo. `GET /api/health` trả `storage: "postgres"` hoặc `"sqlite"` để kiểm tra nhanh. Nếu frontend để ở host khác thì điền `CORS_ORIGINS` và đặt `apiEndpoint` thành link đầy đủ.

## Kiểm thử

```
npm test                                                       # SQLite (PostgreSQL bị bỏ qua)
TEST_DATABASE_URL=postgres://… npm test                        # thêm bộ kiểm tra PostgreSQL
```

`TEST_DATABASE_URL` phải trỏ vào một CSDL **dùng riêng để thử** — mỗi test xoá sạch các bảng `rsvps` và `gifts`. Không bao giờ dùng link của thiệp thật.
