# Backend thiệp cưới

Node.js ≥ 22.13 · Express 5 · lưu dữ liệu bằng **PostgreSQL** (khi có `DATABASE_URL`, dùng để deploy) hoặc **SQLite** có sẵn trong Node (`node:sqlite`, chạy local không cần cài gì). Nhận lời chúc của sổ lưu bút từ frontend, lưu nhạc nền do cô dâu chú rể tải lên ở trang `/admin`, đồng thời phục vụ luôn thư mục `../frontend` nên chạy một lệnh là có đủ cả trang lẫn API.

## Chạy

```bash
cd backend
npm install
npm start          # http://localhost:3000   (npm run dev: tự khởi động lại khi sửa code)
npm test           # test tự động (API + lưu trữ)
```

Cấu hình bằng biến môi trường: chép `.env.example` thành `.env` rồi sửa (mọi dòng đều tuỳ chọn).

## Cấu trúc

```
backend/
├── src/
│   ├── server.js            ← điểm vào: mở kho dữ liệu, listen, tắt êm khi Ctrl+C
│   ├── app.js               ← lắp ráp Express (dùng chung cho server và test), kèm link đẹp /nha-trai · /nha-gai và trang nhắc mở đúng link
│   ├── sharePreview.js      ← chèn thẻ xem trước link (og:…) vào index.html theo khối share của config
│   ├── siteConfig.js        ← đọc frontend/configs/<tên>.config.js trong hộp cát (dùng cho xem trước link, nhạc mặc định)
│   ├── musicStore.js        ← nhạc nền tải lên: giữ sẵn trong bộ nhớ, làm mới khi tải bài mới/xoá
│   ├── config.js            ← đọc biến môi trường
│   ├── storage.js           ← chọn kho dữ liệu: có DATABASE_URL → PostgreSQL, không → SQLite
│   ├── pgdb.js              ← kết nối PostgreSQL + migration (bảng schema_migrations)
│   ├── db.js                ← mở SQLite + migration (PRAGMA user_version)
│   ├── routes/              ← health · wishes · music (mỗi file 1 nhóm API)
│   ├── validators/          ← wish.js: kiểm tra lời chúc · music.js: nhận diện file nhạc theo nội dung
│   ├── repositories/        ← wish/musicRepository.js (SQLite) · pgWish/pgMusicRepository.js (PostgreSQL): toàn bộ câu lệnh SQL
│   └── middleware/          ← rateLimit · adminAuth (mật khẩu + chống dò) · errorHandler · securityHeaders
├── admin/                   ← trang /admin đổi nhạc nền (index.html · admin.css · admin.js, CSP chặt, không script nội tuyến)
├── test/                    ← api.test.js (API) · repository.test.js (SQLite luôn chạy; PostgreSQL chạy khi đặt TEST_DATABASE_URL)
├── data/                    ← file SQLite (wedding.db) sinh ra ở đây khi không dùng PostgreSQL, không đưa lên git
└── .env.example
```

## API

| Phương thức & đường dẫn | Ai gọi | Mô tả |
|---|---|---|
| `GET /api/health` | ai cũng được | Kiểm tra server sống |
| `GET /api/wishes?site=<khoá thiệp>` | frontend | Sổ lưu bút: `{wishes:[{name, message, createdAt}]}`, mới nhất trước, tối đa 200; bỏ các dòng `hidden` |
| `POST /api/wishes` | frontend | Khách gửi lời chúc. Body JSON: `site, name, message`. Trả `201 {ok, id, createdAt}`; lời chúc hiện ngay |
| `GET /api/music` | trang thiệp | Phát bài cô dâu chú rể đã tải lên (hỗ trợ `Range` — Safari/iPhone bắt buộc); `404` nếu đang dùng nhạc mặc định. Link có `?v=<phiên bản>` được cache lâu |
| `GET /api/admin/music` | trang /admin | **Cần mật khẩu.** `{custom, filename, size, mime, updatedAt, url, defaultSrc, maxBytes}` |
| `PUT /api/admin/music` | trang /admin | **Cần mật khẩu.** Body là nguyên file nhạc, header `X-File-Name` = tên file (`encodeURIComponent`). Chỉ nhận MP3 / M4A / AAC (xét nội dung file), tối đa `MUSIC_MAX_MB` (mặc định 15 MB) |
| `DELETE /api/admin/music` | trang /admin | **Cần mật khẩu.** Xoá bài đã tải, quay về nhạc mặc định trong `configs/*.config.js` |

`site` là khoá nhận diện một thiệp, frontend tự tạo theo mẫu `groom:ten-chu-re-ten-co-dau` hoặc `bride:…` (không dấu). Mỗi thiệp có sổ lưu bút riêng.

Lỗi luôn trả JSON `{error, message}`: `400` sai dữ liệu (kèm `details` theo từng trường), `401` sai mật khẩu quản trị, `404` API không có, `413` body quá lớn, `415` không phải file nhạc nhận được, `429` gửi quá nhiều / dò mật khẩu, `503` chưa đặt `ADMIN_KEY`.

**Đã bỏ từ 07/12/2026:** `POST /api/rsvps`, `POST /api/gifts` và trang quản trị cũ (danh sách khách, mừng cưới). Bảng `rsvps` và `gifts` cũ vẫn nằm trong CSDL với dữ liệu cũ, không còn code nào dùng. **Từ 08/12/2026** có lại `/admin` nhưng **chỉ để đổi nhạc nền**.

## Trang /admin — đổi nhạc nền (08/12/2026)

- Mở `https://<tên miền>/admin`, nhập mật khẩu = biến môi trường **`ADMIN_KEY`**. Trên Render, `render.yaml` khai `generateValue: true` nên Render tự tạo một chuỗi ngẫu nhiên khi deploy (không ghi vào repo); xem / sao chép / đổi ở Dashboard → Environment. Không có biến này thì trang báo đang tắt, thiệp vẫn chạy bình thường.
- Một bài **dùng chung cho cả 2 link** (chủ dự án chọn). Chọn file `.mp3` / `.m4a` trên điện thoại hoặc máy tính → nghe thử → **Lưu làm nhạc nền**; nút **Dùng lại nhạc mặc định** (bấm 2 lần để xác nhận) xoá bài đã tải.
- Bài lưu trong bảng `music` (migration v5, SQLite + PostgreSQL; cột `slot` — hiện chỉ dùng `'chung'`). Máy chủ giữ sẵn bài trong bộ nhớ; trang `/nha-trai`, `/nha-gai` được gắn `window.WEDDING_MUSIC_SRC = "<origin>/api/music?v=…"` và `frontend/js/features/music.js` ưu tiên link này hơn `music.src` trong config (đọc CSDL chậm quá 2,5 giây thì lần đó dùng nhạc mặc định).
- File được nhận diện theo nội dung (thẻ `ID3`/khung MP3, `ftyp` của M4A, ADTS của AAC), không tin đuôi file; `.wav`, `.ogg/.opus`, `.flac` bị từ chối kèm lý do. Tên file hiện trên trang được bỏ đường dẫn và ký tự điều khiển.
- Mật khẩu: so sánh an toàn thời gian (`timingSafeEqual`), gửi qua header `Authorization: Bearer …`, trang admin chỉ giữ trong `sessionStorage` của tab; mỗi IP tối đa 20 lần bị từ chối / 15 phút (lần đúng không tính) → `429`.
- Trang `/admin` có CSP chặt (chỉ script/style cùng máy chủ + phông Google, không nhúng iframe, `no-store`, `noindex`).

## Sổ lưu bút

- Bảng `wishes` (migration v4 cho cả SQLite và PostgreSQL): `id, site, name, message, hidden, created_at`; tên và lời chúc không được rỗng (CSDL cũng kiểm tra).
- Lời chúc mới **hiện ngay** (`hidden = false`). Khách không tự ẩn/hiện được: mọi trường khác ngoài `site, name, message` bị bỏ qua.
- Muốn gỡ một lời chúc: chạy `UPDATE wishes SET hidden = true WHERE id = <id>;` trong SQL Editor của Neon (dữ liệu không bị xoá; đặt lại `false` để hiện lại).

## Bảo mật đã có

- Dữ liệu được kiểm tra chặt (độ dài, kiểu, khoá `site` đúng mẫu); giờ gửi do server quyết định.
- Giới hạn 20 lần gửi lời chúc / IP / 15 phút (đổi mức trong `.env`); body tối đa 10 KB.
- Trang thiệp có `meta robots noindex` (link gửi riêng, không cho máy tìm kiếm lập chỉ mục).
- Chỉ nghe `127.0.0.1` theo mặc định; CORS tắt trừ khi liệt kê origin trong `CORS_ORIGINS`.
- Không đặt CSP vì thiệp dùng Tailwind Play CDN (cần script nội tuyến). Muốn CSP chặt thì build CSS tĩnh trước.

## Link đẹp

Backend trả trang thiệp ở 2 đường dẫn **`/nha-trai`**, **`/nha-gai`** (danh sách `PRETTY_LINKS` trong `src/app.js`). Trang tự đọc tên ở cuối đường dẫn để chọn file trong `frontend/configs/` (xem `frontend/index.html`).

- Viết hoa khác (`/NHA-GAI`) hoặc có `/` ở cuối (`/nha-trai/`) → `301` về dạng chuẩn (giữ nguyên `?query`), vì ảnh/css/js trong trang dùng đường dẫn tương đối.
- Kiểu cũ `/?t=nha-trai`, `/index.html?t=nha-gai` → `301` về link đẹp.
- **Xem trước link** (Zalo/Messenger/Facebook không chạy JS): trước khi trả `index.html`, `src/sharePreview.js` đọc khối `share` trong `frontend/configs/<tên>.config.js` và chèn `<title>`, `og:*`, `twitter:*` ngay sau dòng `<!-- XEM-TRUOC-LINK: … -->`. Link ảnh và URL là tuyệt đối theo tên miền khách đang mở (sau proxy cần `TRUST_PROXY` để ra `https`). Config hỏng hoặc thiếu `share` → trang vẫn mở bình thường, chỉ không có xem trước (lỗi in ra log).
- `/`, `/ca-hai` (thiệp chung đã bỏ) và mọi đường dẫn GET/HEAD lạ → `404` kèm trang `frontend/khong-tim-thay.html` (nhắc khách mở đúng link được gửi). API lạ vẫn `404` JSON.
- Trang thiệp gắn `?v=<phiên bản>` vào mọi đường dẫn `./js/…`, `./css/…` (Render: 10 ký tự đầu của `RENDER_GIT_COMMIT`; chạy trên máy: dấu vân tay nội dung js/css) → mỗi lần deploy, máy đã mở thiệp trước đó cũng tải code mới ngay.
- Cache giống mọi file `.html`: `Cache-Control: no-cache` kèm ETag. Từ 08/12/2026 css và js cũng `no-cache` (không đổi thì máy chủ trả 304, không tải lại) để bản sửa có hiệu lực ngay sau deploy; ảnh vẫn cache 1 giờ khi chạy production.
- Thêm tên mới = thêm vào `PRETTY_LINKS`, vào bảng `FILES` trong `index.html` và tạo `configs/<tên>.config.js`.

## Triển khai (gợi ý)

Chạy `npm start` sau nginx / Render / Railway, đặt `HOST=0.0.0.0`, `TRUST_PROXY=1`, và **`DATABASE_URL`** (PostgreSQL: Neon, Supabase…) để lời chúc không mất khi redeploy. Không có `DATABASE_URL` thì lưu bằng SQLite — chỉ bền khi có ổ đĩa bền cho thư mục `data/`; trên Render server in cảnh báo. `GET /api/health` trả `storage: "postgres"` hoặc `"sqlite"` để kiểm tra nhanh. Nếu frontend để ở host khác thì điền `CORS_ORIGINS` và đặt `apiEndpoint` thành link đầy đủ.

## Kiểm thử

```
npm test                                                       # SQLite (PostgreSQL bị bỏ qua)
TEST_DATABASE_URL=postgres://… npm test                        # thêm bộ kiểm tra PostgreSQL
```

`TEST_DATABASE_URL` phải trỏ vào một CSDL **dùng riêng để thử** — mỗi test xoá sạch bảng `wishes` và `music`. Không bao giờ dùng link của thiệp thật.
