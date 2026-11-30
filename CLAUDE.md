# Thiệp cưới online — File ghi nhớ dự án

> Đọc file này trước khi làm tiếp để khỏi phải giải thích lại từ đầu.
> • Claude Code tự đọc `CLAUDE.md` khi mở thư mục này.
> • Với Claude app: kết nối thư mục `thiep-cuoi` rồi nói "đọc CLAUDE.md và làm tiếp".
> • Không cần deploy file này lên hosting.

**Cập nhật lần cuối:** 30/11/2026

---

## 0. Quy tắc ghi nhớ (bắt buộc)

- **Sau MỖI việc quan trọng** (thêm/sửa tính năng, đổi cấu trúc, đổi cách deploy, quyết định thiết kế, lỗi đã sửa, bài học) Claude phải cập nhật file này **trong cùng lượt làm việc**, không để lần sau: dòng ngày ở "Cập nhật lần cuối", mục 2 (trạng thái), mục 8 (bài học/lỗi) nếu có, và thêm 1 dòng vào mục 10 (nhật ký).
- Chỉ ghi điều thật đã làm/đã kiểm chứng; việc chưa xong hay chưa chạy thử trên máy người dùng thì ghi rõ là **chưa**.
- Mọi lệnh git đưa cho người dùng phải có comment `#` giải thích từng lệnh.
- **Tông màu luôn tươi tắn, hợp đám cưới** (yêu cầu của chủ dự án, từ góp ý của bạn thân 30/11/2026: "cưới mà để màu đen trắng nhìn ghê"): không dùng ảnh đen trắng làm ảnh bìa/màn mở thiệp, không phủ lớp đen dày lên ảnh, nền sáng, màu nhấn ấm (mặc định hiện tại: hồng đào `#B8485F` trên nền `#FFF9F6`). Khi làm thiệp mới hoặc chọn ảnh mẫu phải kiểm tra ảnh có màu và còn sáng sau khi phủ lớp gradient. Màu chữ trên nền/nút phải đạt tương phản ≥ 4.5:1 (đã tính cho bảng màu mặc định).
- Sửa đúng phần được yêu cầu, theo quy ước đã có; xung đột giữa 2 file/config thì hỏi file nào là nguồn đúng, không tự gộp.

---

## 1. Mục tiêu

Bộ template thiệp cưới online (mobile-first, thanh lịch, tối giản — tham khảo phong cách Cocohappii) để thay thông tin cho từng khách rồi deploy. Có 3 loại thiệp:

| Loại thiệp | `invitationType` | Tên lễ |
|---|---|---|
| Thiệp Nhà Trai | `groom` | Lễ Thành Hôn |
| Thiệp Nhà Gái | `bride` | Lễ Vu Quy |
| Thiệp chung hai họ | `both` | Lễ Thành Hôn & Lễ Vu Quy |

Dự án tách hai phần: **frontend** (giao diện, chạy được không cần server) và **backend** (Node.js + Express, lưu bằng PostgreSQL khi có `DATABASE_URL` hoặc SQLite khi chạy local; nhận RSVP và lời chúc).

## 2. Trạng thái hiện tại

- [x] Frontend: 9 khối nội dung, đủ tính năng; đã tách `index.html` + `css/` + `js/` theo từng khối (xem mục 5).
- [x] 3 file config mẫu trong `frontend/configs/`; `frontend/config.js` đang dùng = bản thiệp chung.
- [x] Backend: API `health`, `wishes`, `rsvps`, `admin/rsvps` (JSON/CSV), `admin/summary`; kiểm tra dữ liệu, giới hạn tốc độ, CORS tuỳ chọn.
- [x] Kiểm thử (30/11/2026): frontend 164/164 bước (Chrome headless, 3 loại thiệp), backend 11/11 test API, end-to-end trình duyệt ↔ backend 15/15. Chỉ chạy trong môi trường của Claude; **chưa** thử trên máy này.
- [x] Chuyển sang `D:\thiep-cuoi` với cấu trúc `backend/` + `frontend/`; đã xoá 3 thư mục cũ và bản gộp cũ.
- [ ] Chưa xác nhận `npm start` chạy được trên máy Windows (Node 24.19) sau khi đổi sang `node:sqlite`.
- [x] Lưu bằng PostgreSQL đã **bật trên Render** (30/11/2026, PR #5 đã merge): backend 30 test (21 chạy với SQLite + 9 chỉ PostgreSQL, bật bằng `TEST_DATABASE_URL`); CSDL là Neon gói free (project `thiep-cuoi`, vùng Singapore, link kết nối không pooler, biến `DATABASE_URL` đặt trong Render → Environment, **không** ghi trong repo). Kiểm tra live: `/api/health` trả `"storage":"postgres"`; gửi 1 RSVP thử vào thiệp thử `both:thu-nghiem` rồi deploy lại, dòng đó còn nguyên. Các dòng thử (id 1 ở thiệp thử và id 2 "ds" gửi nhầm vào thiệp thật) đã **xoá** khỏi Neon lúc 14:40 ngày 30/11/2026, bảng `rsvps` hiện trống. Trước khi gửi link cho khách luôn kiểm tra lại `/admin/` đã 0 lượt, vì RSVP thử trên thiệp thật sẽ cộng vào tổng số khách của cô dâu chú rể.
- [ ] `apiEndpoint` trong config mẫu vẫn để `""` (chế độ demo) — muốn lưu thật phải đổi thành `"/api"`.
- [x] Đã deploy demo lên Render (gói free): https://thiep-cuoi-demo.onrender.com — tự deploy lại mỗi lần push lên `main`.
- [x] (30/11/2026) **Giữ Render không ngủ — chủ dự án chốt Phương án A:** đặt cron-job.org gọi `GET https://thiep-cuoi-demo.onrender.com/api/health` mỗi 10 phút (làm trên dịch vụ ngoài, **không** sửa code backend). Chủ dự án tự thử: 200 OK, 232 ms, `cf-cache-status: DYNAMIC`. `/api/health` **không chạm Neon** (đã đọc `backend/src/routes/health.js`: chỉ trả `status`, `storage` từ `repo.kind`, `time`), nên ping chỉ giữ Render thức, **không** giữ Neon thức. Còn lại: (a) Render vẫn có thể tự khởi động lại bất cứ lúc nào (theo tài liệu Render) → lần mở sau đó vẫn có thể chậm ~1 phút; (b) Neon free vẫn tự ngủ khi không có truy vấn, RSVP đầu tiên sau lúc rảnh có thể chậm vài giây (timeout kết nối 15 giây); (c) ping liên tục dùng ~744/750 giờ free mỗi tháng của workspace → **đừng thêm service free thứ hai** trong cùng workspace; (d) Phương án B (Render Starter 7 USD/tháng, không ngủ) **không chọn**, để dành nếu cần chắc chắn hơn. Tài khoản cron-job.org do chủ dự án giữ, không ghi vào repo. Chưa theo dõi lịch sử ping sau vài ngày.
- [x] (30/11/2026) **Duyệt lời chúc trước khi hiện công khai** (chủ dự án chọn "cách 1" vì sợ trẻ con nghịch ghi linh tinh lên thiệp đám cưới): code + test xong ở nhánh làm việc, **chưa merge/deploy** tại thời điểm ghi dòng này. Thêm cột `approved` (migration v2 cho SQLite và PostgreSQL), `GET /api/wishes` chỉ trả lời đã duyệt, `PATCH /api/admin/rsvps/:id`, `/admin` có ô "Lời chúc chờ duyệt", bộ lọc "Lời chúc" và nút Duyệt/Ẩn từng dòng, CSV thêm cột trạng thái, form thiệp có dòng nhắc người gửi. Test (trong môi trường Claude): backend 38/38 với PostgreSQL (27 chạy + 11 chỉ PG; không có PG thì 27 chạy, 11 bỏ qua), e2e admin 48/48 (SQLite) và 49/49 (PostgreSQL), frontend 186/186, e2e backend 21/21, e2e links 36/36. **Chưa làm:** nút Xoá hẳn một dòng (hiện xoá bằng SQL Editor của Neon); duyệt hàng loạt; thử trên điện thoại thật. **Sau khi deploy:** vào `/admin/` — các lời chúc thử cũ (vd "Ok bro") sẽ nằm ở "chờ duyệt", không hiện trên thiệp.
- [x] (30/11/2026) **Mừng cưới: khách tự báo đã chuyển khoản, admin xem để ghi sổ** (chủ dự án hỏi vì mã QR không cho hệ thống biết ai đã chuyển; chọn "Phương án 2" = khách tự báo; ô số tiền để tuỳ chọn, không dùng mã tham chiếu): code + test xong ở nhánh làm việc, **chưa merge/deploy** tại thời điểm ghi dòng này. Bảng `gifts` (migration v3, SQLite + PostgreSQL), `POST /api/gifts`, `GET /api/admin/gifts` (JSON/CSV), `PATCH /api/admin/gifts/:id` `{reconciled}`; frontend: nút "Tôi đã chuyển khoản" + form (tên bắt buộc, số tiền và lời nhắn tuỳ chọn) trong khung QR, chỉ hiện khi có `apiEndpoint`; `/admin` có tab **Mừng cưới** (thống kê, lọc, Đánh dấu khớp, Tải CSV, In / Lưu PDF qua hộp thoại in của trình duyệt). **Dữ liệu do khách tự khai, chưa phải xác nhận của ngân hàng**; không lưu thông tin ngân hàng của khách. Test (môi trường Claude): backend 46/46 (33 SQLite + 13 PostgreSQL), frontend 189/189, e2e 21/21, e2e-links 47/47, e2e-admin 75/75 (SQLite) và 76/76 (PostgreSQL). Chi tiết: `backend\README.md`, mục "Mừng cưới". Còn lại: gộp trùng khi khách gửi 2 lần, nút xoá dòng, tự động khớp ngân hàng (SePay/Casso/payOS — chưa kiểm tra phí, ngân hàng hỗ trợ; chủ dự án chưa chọn).
- [x] 1 website, 3 link: `/?t=nha-trai`, `/?t=nha-gai`, `/?t=ca-hai`, link gốc `/` = thiệp chung (`config.js`). Đã test 35/35 (`e2e_links.py`, trong môi trường Claude), đã push (commit `736f5c0`) và deploy; đã mở thử 3 link trên Render bằng Chrome thật: đúng loại thiệp, đủ 9 khối, `apiEndpoint` = `/api`. **Chưa** gửi thử RSVP thật trên Render.
- [x] Đã deploy và kiểm tra trên Render (30/11/2026): tông màu hồng đào, ảnh mở thiệp màu, "Hộp mừng cưới" + dòng cảm ơn, cache `no-cache` cho html/config. Còn lại xem mục 9.
- [x] (30/11/2026) Đã điền thông tin THẬT của khách đầu tiên (chú rể Đàm Đình Kết, cô dâu Sái Minh Nguyệt) vào `config.js` + 3 file `configs/`: tên, phụ huynh, địa chỉ, 2 tiệc 27/12/2026, lễ chính 28/12 lúc 11:30, 2 tài khoản mừng cưới (mã BIN + số tài khoản đã đối chiếu bằng cách giải mã 2 ảnh QR khách gửi), hạn RSVP 20/12/2026, tông nâu be. Test chạy lại: frontend 164/164, backend 12/12, e2e 15/15, e2e-links 35/35 (trong môi trường Claude). Đã giao sang `D:`; **chưa** commit/push/deploy.
- [ ] Còn thiếu từ khách: ảnh (link Google Drive), file nhạc (bài "Lễ Đường" có bản quyền — đang để nhạc mẫu), thứ bậc cô dâu, giờ đón khách Nhà Gái, xác nhận chữ "Vệ Sơn Đông" trong địa chỉ tiệc Nhà Trai, tính năng gửi email danh sách khách (hệ thống chưa có). Chi tiết ở mục 9, việc 11.
- [x] (30/11/2026) Đã merge PR #3 (dữ liệu thật Kết & Nguyệt). Làm tiếp: (a) mũi tên ô chọn theo màu nhấn của theme — `theme.js` dựng biến `--select-arrow`, `styles.css` dùng `var(--select-arrow, …hồng dự phòng)`; (b) **hiệu ứng tự trôi** (`js/features/autoscroll.js` + nút ⏸/▶ trong cụm nút nổi + khối `autoScroll` ở mục 15 của config). Test: frontend 186/186 (thêm 22 bước tự trôi), backend 12/12, e2e 15/15, e2e-links 35/35 (môi trường Claude). Đã merge PR #4 (30/11/2026 12:05) và deploy; kiểm tra bản live bằng Chrome thật: nút ⏸ hiện sau khi mở thiệp, trang trôi 0 → 247 px trong ~7 giây (đúng 40 px/giây), mũi tên ô chọn màu nâu, `apiEndpoint` là `/api`. Chưa thử trên điện thoại thật.

## 3. Cấu trúc thư mục

```
D:\thiep-cuoi\
├── CLAUDE.md                        ← file ghi nhớ này
├── README.md                        ← hướng dẫn chạy nhanh
├── package.json                     ← lệnh tắt: npm start / dev / test / install:all
├── frontend\                        ← TOÀN BỘ giao diện (deploy thư mục này lên hosting tĩnh)
│   ├── index.html                   ← chỉ còn khung HTML + thẻ link/script
│   ├── config.js                    ← config ĐANG DÙNG (hiện = thiệp chung)
│   ├── configs\                     ← 3 config mẫu: nha-trai / nha-gai / ca-hai
│   ├── css\styles.css               ← CSS riêng (animation, modal, form…)
│   └── js\
│       ├── config\                  ← tailwind.config.js (màu/font) · theme.js (áp màu trước khi vẽ)
│       ├── core\                    ← utils · constants · validate · clipboard · storage · api
│       ├── sections\                ← mỗi khối 1 file: hero · invitation · calendar · venue · schedule · album · rsvp · gift · footer · cover · index (renderAll) · shared
│       ├── features\                ← hành vi: toast · music · cover · fit-text · reveal · countdown · tabs · lightbox · gift-modal · rsvp-form · autoscroll
│       └── main.js                  ← khởi chạy
└── backend\                         ← API + phục vụ luôn thư mục frontend
    ├── package.json · .env.example · README.md
    ├── src\ (server · app · config · db · routes\ · validators\ · repositories\ · middleware\ · utils\)
    ├── test\api.test.js
    └── data\                        ← file SQLite wedding.db sinh ra ở đây (không đưa lên git)
```

- `index.html` chọn file config theo `?t=` (whitelist: `nha-trai` · `nha-gai` · `ca-hai` → `configs/<tên>.config.js`); không có `?t=` hoặc giá trị lạ → `./config.js`. Vì vậy `config.js` là link gốc `/`, còn 3 file trong `configs/` là 3 link `?t=`; sửa `configs/` có tác dụng ngay với link `?t=` tương ứng, nhưng **không** đổi link gốc.
- Đường dẫn script trong `index.html` có thứ tự bắt buộc: `core` → `sections` → `features` → `main`.

## 4. Quy trình

### Chạy trên máy
- Chỉ xem giao diện: mở `frontend\index.html` bằng Chrome hoặc Live Server (RSVP lưu localStorage, chế độ demo).
- Có backend: `npm run install:all` (lần đầu) rồi `npm start` → http://localhost:3000. Đổi `apiEndpoint` thành `"/api"` trong `frontend\config.js` để RSVP vào SQLite.
- Xem khách đã xác nhận: đặt `ADMIN_KEY` trong `backend\.env`, gọi `/api/admin/rsvps?format=csv` với header `X-Admin-Key`.

### Làm thiệp cho khách mới
1. Copy cả thư mục dự án (hoặc chỉ `frontend\` nếu deploy tĩnh), đặt tên không dấu, không dấu cách (vd. `khoi-han-2026`).
2. Chép file mẫu trong `frontend\configs\` đè lên `frontend\config.js`.
3. Sửa `config.js`: tên, phụ huynh, `date` (YYYY-MM-DD) **và** `lunarDate` (tự ghi tay), giờ đón khách/khai tiệc, địa điểm, `mapUrl`, ảnh, nhạc, số tài khoản.
4. Mở xem. Config sai → trang hiện khung đỏ ghi rõ lỗi.

### Sửa code
- Frontend: không đưa thông tin khách vào `js/` hay `index.html`; mọi dữ liệu nằm ở `config.js`. Phải chạy được khi mở qua `file://` → không dùng `<script type="module">`, không `fetch` file local. Mỗi file JS là một IIFE gắn vào namespace `window.Wedding` (`W.xxx = xxx`); file dùng hàm của file khác thì khai báo ở dòng `var … = W.…` đầu file.
- Backend: SQL chỉ nằm trong `repositories/`; kiểm tra dữ liệu chỉ ở `validators/`; thêm bảng/cột = thêm một phần tử vào `MIGRATIONS` trong `db.js`.

## 5. Kiến trúc frontend

- **Stack:** Tailwind CSS Play CDN `3.4.17` (ghim) · Lucide `1.84.0` (unpkg, ghim) · Google Fonts: Playfair Display, Dancing Script (500–700), Be Vietnam Pro · Vanilla JS (ES2017, không dùng `?.` / `??`).
- **Màu theme:** `config.theme` → biến CSS `--c-bg`, `--c-surface`, `--c-text`, `--c-muted`, `--c-accent`, `--c-accent-soft` (dạng "R G B") → class Tailwind `cream`, `card`, `ink`, `muted`, `gold`, `soft` (dùng được `/opacity`). Bảng màu mặc định (30/11/2026, tươi tắn, đã tính tương phản): nền `#FFF9F6`, thẻ `#FFFFFF`, chữ `#3B2A30`, chữ phụ `#85696F`, nhấn `#B8485F`, nhấn nhạt `#FCE9ED`. **Khách đầu tiên (Kết & Nguyệt) dùng nâu be riêng trong config** (khách ghi "nâu be, hiện đại"): nền `#FBF6EF`, thẻ `#FFFFFF`, chữ `#3B2D24`, chữ phụ `#76604F`, nhấn `#85603F`, nhấn nhạt `#F3E8DB` (chữ trắng trên nút 5.61, nhấn trên nền 5.22); mặc định của template vẫn là hồng đào. Mũi tên ô chọn tự lấy màu nhấn của theme (đã sửa 30/11/2026).
- **Luồng chạy (`main.js`):** `validateConfig` → `renderAll` (9 khối dạng chuỗi HTML) → `lucide.createIcons` → `initFitText` → nhạc, cover, reveal, đếm ngược, tabs, lightbox, modal VietQR, RSVP.
- **Thứ tự 9 khối (id):** `hero` → `invitation` → `calendar` → `venue` → `schedule` → `album` → `rsvp` → `gift` → `thanks` (footer).
- **Luật theo loại thiệp:** hằng `TYPES` trong `core/constants.js` (nameOrder, parentOrder, events, gifts, side).
- **Debug:** `window.__WEDDING__` trong DevTools.

### Luật riêng từng loại (đã kiểm thử)

| | `groom` | `bride` | `both` |
|---|---|---|---|
| Thứ tự tên | Chú rể trước | Cô dâu trước | 2 cột cân bằng, tự co chữ (`data-fit`) |
| Phụ huynh trái/trên | Nhà Trai | Nhà Gái | Nhà Trai trái · Nhà Gái phải |
| Tiệc | 1 (`events.groom`) | 1 (`events.bride`) | 2 tab "Tiệc Nhà Trai" / "Tiệc Nhà Gái" |
| Lịch tháng | 1 trái tim | 1 trái tim | 2 trái tim + chú thích |
| Đếm ngược | tới giờ đón khách | tới giờ đón khách | tới tiệc gần nhất sắp diễn ra |
| Mừng cưới | 1 QR chú rể | 1 QR cô dâu | 2 tab "Mừng Chú Rể" / "Mừng Cô Dâu" |
| RSVP `side` | tự gắn "Nhà Trai" | tự gắn "Nhà Gái" | bắt buộc chọn "Khách Nhà Trai" / "Khách Nhà Gái" / "Bạn chung" |

### RSVP, sổ lưu bút và `apiEndpoint`
- **Khoá thiệp `site`** = `<type>:<tên-chú-rể>-<tên-cô-dâu>` không dấu (vd. `both:minh-khoi-ngoc-han`), tạo bởi `api.siteKey`; dùng cho localStorage (`wedding-card:<site>:wishes|rsvps`) và cột `site` ở backend → một backend phục vụ nhiều thiệp.
- `apiEndpoint` trống → chế độ demo: chỉ lưu localStorage, mỗi khách chỉ thấy lời chúc của mình.
- `apiEndpoint` = `"/api"` (cùng origin với backend) hoặc link đầy đủ `https://…/api`:
  - `POST {apiEndpoint}/rsvps` — JSON `{site, invitationType, couple, name, side, attending, guests, message}` → `201 {ok, id, createdAt}`.
  - `GET {apiEndpoint}/wishes?site=…` → `{wishes:[{name, side, message, createdAt}]}` — **chỉ lời chúc đã được duyệt** (xem "Duyệt lời chúc" ở mục 6). Form có dòng nhắc `[data-wish-note]` "Lời chúc sẽ hiện … sau khi cô dâu chú rể duyệt", chỉ khi `apiEndpoint` dùng được (chế độ demo không có).
  - `POST {apiEndpoint}/gifts` — JSON `{site, couple, recipient:"groom"|"bride", name, amount?, message?}` → `201 {ok, id, createdAt}`: khách báo đã chuyển khoản (xem mục 6). Form nằm trong từng thẻ QR của modal (`giftConfirm` ở `sections/gift.js`, xử lý ở `features/gift-modal.js`), chỉ có khi `apiEndpoint` dùng được.
  - Sổ lưu bút trên trình duyệt = lời từ server **gộp** với bản lưu localStorage của chính người gửi → người gửi luôn thấy lời của mình ngay cả khi chưa duyệt hoặc đã bị ẩn; người khác thì không.
  - Frontend lưu localStorage bằng `createdAt` của **server** để tải lại không bị trùng lời chúc.
- Mở bằng `file://` mà `apiEndpoint` là đường dẫn tương đối (`"/api"`) → tự về chế độ demo, chỉ ghi `console.info`.
- **Thay đổi so với bản cũ:** trước đây contract là `POST apiEndpoint` + `GET ?action=wishes` kiểu Google Apps Script (`Content-Type: text/plain`). Nay đổi sang REST `/rsvps` + `/wishes`; backend vẫn đọc được body `text/plain`. Muốn dùng lại Google Apps Script phải viết script theo contract mới.

### VietQR
`https://img.vietqr.io/image/{bankId}-{accountNo}-compact2.png?accountName=…&addInfo=…` — `bankId` dùng mã BIN.

## 6. Kiến trúc backend

- **Stack:** Node ≥ 22.13 · Express 5 · PostgreSQL qua gói `pg` (khi có `DATABASE_URL`) hoặc SQLite có sẵn `node:sqlite` (khi không có; không dùng gói native — `better-sqlite3` đã bị bỏ vì lỗi biên dịch trên Windows/Node 24) · cors · express-rate-limit · dotenv. Test bằng `node --test`.
- **Bảng `rsvps`:** `id, site, invitation_type, couple, name, side, attending, guests, message, approved, created_at`. Lời chúc = các dòng có `message` khác rỗng (không có bảng riêng). `approved` (migration v2) mặc định `false` = chờ duyệt.
- **Duyệt lời chúc (30/11/2026):** lời mới gửi KHÔNG hiện ở `GET /api/wishes` cho tới khi chủ thiệp bấm **Duyệt** ở `/admin` (gọi `PATCH /api/admin/rsvps/:id` `{approved:true|false}`). **Ẩn** chỉ đặt `approved=false`, không xoá. `POST /api/rsvps` bỏ qua mọi trường `approved` do khách gửi. Thống kê, danh sách admin và CSV (thêm cột cuối "Trạng thái lời chúc") vẫn tính cả lời chưa duyệt. **Migration v2 đặt `approved=false` cho cả các dòng đã có** → sau khi deploy, mọi lời chúc cũ biến mất khỏi thiệp cho tới khi duyệt lại (hiện chỉ là dữ liệu thử).
- **Bảng `gifts` (30/11/2026, migration v3):** `id, site, couple, recipient (groom|bride), name, amount (đồng, NULL nếu không ghi, ≤ 10 tỷ), message (≤ 300), reconciled, created_at`. Khách tự báo qua `POST /api/gifts`; admin đọc ở `GET /api/admin/gifts` (JSON/CSV) và đánh dấu đã đối chiếu bằng `PATCH /api/admin/gifts/:id` `{reconciled}`. **Riêng tư:** không có API công khai đọc lại, không lẫn vào sổ lưu bút/RSVP. Số tiền do khách tự khai nên admin chỉ ghi nhận, không coi là đã nhận tiền thật cho tới khi đối chiếu sao kê.
- **Kiểm tra dữ liệu:** tên 1–60 ký tự, lời chúc ≤ 500, `guests` 1–20 khi đi (tự về 0 khi không đi), `site` đúng mẫu và khớp `invitationType`; bỏ ký tự điều khiển; giờ gửi do server quyết định.
- **Bảo mật:** giới hạn 20 lần gửi / IP / 15 phút cho mỗi API gửi dữ liệu (`/api/rsvps` và `/api/gifts` đếm riêng — đã kiểm chứng bằng chạy thật); body ≤ 10 KB; `/api/admin/*` tắt cho tới khi đặt `ADMIN_KEY`; CSV chặn CSV-injection; chỉ nghe `127.0.0.1` mặc định; không đặt CSP vì Tailwind Play CDN cần script nội tuyến.
- Chi tiết API xem `backend\README.md`.

## 7. Dữ liệu mẫu đã xác minh

- **Ngày (khách đầu tiên):** cả hai tiệc cùng Chủ Nhật 27/12/2026 (19/11 năm Bính Ngọ), lễ chính Thứ Hai 28/12/2026 (20/11). Ngày âm do khách cung cấp, khớp thuật toán âm lịch Hồ Ngọc Đức (múi giờ +7) đã dùng cho bản mẫu cũ (26/12 = 18/11, 27/12 = 19/11).
- **Mã BIN** (danh sách NHNN đến 31/12/2023): Vietcombank 970436 · VietinBank 970415 · BIDV 970418 · Agribank 970405 · Techcombank 970407 · MB 970422 · ACB 970416 · VPBank 970432 · TPBank 970423 · Sacombank 970403 · VIB 970441 · HDBank 970437 · SHB 970443.
- **Ảnh:** Unsplash (giấy phép Unsplash), đã kiểm tra tải được.
- **Nhạc:** "Canon in D Major" – Kevin MacLeod (incompetech.com), CC BY 3.0, lưu trên Wikimedia Commons → giữ lại thì phải ghi nguồn.
- **Số tài khoản:** config hiện chứa số THẬT của khách đầu tiên (cố ý không chép vào file này). Khi làm thiệp cho khách khác phải thay hết; số giả cũ dùng để thử là 10 chữ số kiểu 0123456789.

## 8. Bài học / lỗi đã gặp

- Thuộc tính `hidden` bị class hiển thị của Tailwind (`grid`, `flex`…) ghi đè → đã thêm `[hidden] { display: none !important; }`.
- Phần tử có transform tuỳ biến (`.reveal`, `.hero-item`, `.sheet`, `.toast`, `.door`) không được gắn thêm class `translate-*` / `scale-*` của Tailwind (xung đột transform).
- Extension Claude in Chrome và trình duyệt tích hợp của Claude không mở được `file://` → kiểm thử bằng Chrome headless trong môi trường của Claude (CDN thay bằng bản local cùng phiên bản, font thật từ @fontsource). Bộ test trình duyệt không nằm trong dự án; muốn chạy lại thì nhờ Claude dựng lại. Test backend (`npm test`) thì có sẵn.
- Test Node: `fetch().text()` tự bỏ BOM nên muốn kiểm tra BOM của CSV phải đọc `arrayBuffer`; server test phải đóng hết kết nối (`closeAllConnections`) kể cả khi test lỗi, nếu không `node --test` treo.
- Tên thư mục có dấu / dấu cách sẽ thành `thi%E1%BB%87p%20…` trong URL khi deploy → luôn đặt tên không dấu.
- `render.yaml`: trong YAML, chuỗi thường chứa `: ` (như `apiEndpoint: ""`) làm hỏng cú pháp → Render báo "A Blueprint file was found, but there was an issue". Lệnh dài phải đặt trong khối `|-`, và phải kiểm bằng `yaml.safe_load` chứ không chỉ thử riêng lệnh `sed`.
- Trang quản trị `/admin` (30/11/2026, nhánh `feature/admin`): xem README của backend, mục "Trang quản trị". Tổng kết kiểm thử: backend 31 test, trình duyệt 34/34 (SQLite) và 35/35 (PostgreSQL), 4 bộ cũ vẫn đạt. Đã merge (PR #7) và đã kiểm tra live: `/admin/` hiện đúng, đăng nhập bằng `ADMIN_KEY`, đọc được dữ liệu từ Neon.
- Ảnh chụp thiệp có lời chúc "ds", "dsd" dù Neon đã trống (30/11/2026): do sổ lưu bút gộp lời từ server với bản localStorage của **chính trình duyệt đó** (xem mục 5), không phải dữ liệu trên server. Khi thử trên máy mình phải xoá localStorage (hoặc dùng cửa sổ ẩn danh) mới thấy đúng cái khách thấy.
- Render gói free: không có ổ đĩa bền (SQLite mất khi redeploy/khởi động lại — vì vậy phải dùng PostgreSQL ngoài qua `DATABASE_URL`), ngủ sau ~15 phút không truy cập (lần mở đầu chờ lâu), tự deploy mỗi lần push lên `main`. Repo GitHub hiện để **Public** → với khách thật nên chuyển Private; dữ liệu mẫu có số tài khoản **giả** (0123456789 Vietcombank, 9876543210 Techcombank) và nhạc CC BY 3.0 cần ghi nguồn.
- Thiệp mẫu từng bị chê "nhìn ghê" vì **ảnh màn mở thiệp là ảnh đen trắng thật** (Unsplash `photo-1759271493839-…`) cộng lớp phủ đen 55→80% ở `index.html` và 40→80% ở `hero.js` (CSS không hề có `grayscale`). Đã đổi sang ảnh màu `photo-1710587385535-…`, giảm lớp phủ còn 25→55% (màn mở thiệp) và 25→60% (hero), và đổi bảng màu (xem mục 5). Ảnh đen trắng không thể "tô màu" bằng CSS → phải thay ảnh.
- Backend phục vụ file tĩnh với `Cache-Control` 1 giờ khi chạy production (`app.js`, `maxAge: '1h'`): sau khi deploy, khách (hoặc trình duyệt của mình) đã mở thiệp trước đó có thể còn thấy `config.js`/`index.html` cũ tới 1 giờ. Khi kiểm tra bản mới trên Render phải ép tải lại (`fetch(url, {cache: 'reload'})` hoặc Ctrl+F5). **Đã sửa (30/11/2026):** `app.js` đặt `Cache-Control: no-cache` (kiểm tra lại bằng ETag) cho mọi `.html`, `config.js` và `configs/*`; ảnh/css/js vẫn 1 giờ, nên sau deploy `index.html` mới có thể ghép với JS cũ trong cache tối đa 1 giờ (khi sửa JS cân nhắc thêm `?v=` vào thẻ script hoặc cho `js/`, `css/` cùng `no-cache`). Có 1 test trong `backend/test/api.test.js`.
- Chrome có "Auto Dark Mode" (`prefers-color-scheme: dark` = true) tự làm tối trang dù thiệp không có giao diện tối, nên ảnh chụp từ trình duyệt đó có nền tối. Thiệp thật vẫn sáng (biến `--c-bg` đúng). Muốn khoá giao diện sáng cho mọi máy: đã thêm `<meta name="color-scheme" content="light">` vào `index.html` (30/11/2026).
- Nạp config theo `?t=` bằng `document.write` thẻ `<script>` (đồng bộ, đúng thứ tự, chạy được cả `file://`) và chỉ lấy đường dẫn từ bảng whitelist, không ghép trực tiếp từ URL.
- Thiệp chung: tên chú rể/cô dâu nằm 2 cột `items-center`; khi một bên có thứ bậc ("Út nam") mà bên kia để trống thì tên bị lệch hàng ~10px (test "tên cân bằng 2 cột" bắt được). Đã sửa ở `js/sections/invitation.js`: chừa 1 dòng trống cho cột thiếu thứ bậc, chỉ khi bên kia có.
- Bộ test frontend gắn cứng dữ liệu mẫu (tên, thứ trong tuần, số mốc timeline, số tài khoản) → đổi dữ liệu khách thì phải sửa `run_tests_v2.py` theo; khi sửa phải khớp dữ liệu thật, không nới lỏng kiểm tra. Link Google Maps rút gọn `maps.app.goo.gl` là hợp lệ.
- Sau mỗi lần deploy, trình duyệt đã mở thiệp trong vòng 1 giờ trước đó có thể ghép `index.html` mới (luôn kiểm tra lại) với JS/CSS cũ (cache 1 giờ) → tính năng mới không hiện cho tới khi tải lại cứng (Ctrl+F5). Khách mở lần đầu không bị. Gặp lúc kiểm tra live 30/11/2026 (tự trôi tưởng không chạy, thật ra là `main.js`/`cover.js` cũ trong cache). Nếu muốn tránh hẳn: thêm `?v=` vào đường dẫn script hoặc đặt `no-cache` cho JS/CSS.
- Trên máy Windows của chủ dự án `git status` hay báo nhiều file `M` dù nội dung không đổi: do ký tự xuống dòng CRLF/LF (kiểm tra bằng `git diff --stat --ignore-space-at-eol`, rỗng là không có thay đổi thật). Có thể thêm `.gitattributes` để thống nhất — chưa làm.

- Test fetch phía Node: `response.text()` **tự bỏ BOM UTF-8**, nên muốn kiểm tra CSV có BOM phải đọc `arrayBuffer()` (3 byte đầu `EF BB BF`). Lỗi nằm ở test, không phải ở CSV. (30/11/2026)
- Trang admin gọi 2 API song song khi đăng nhập (`/rsvps` và `/gifts`), nên mỗi lần nhập sai khoá cho **2** dòng 401 trong console (trước đây 1); test e2e-admin đã chỉnh số mong đợi. (30/11/2026)

## 9. Việc tiếp theo (gợi ý)

1. Trên máy: `npm run install:all`, `npm start`, thử gửi RSVP thật; nếu lỗi thì kiểm tra `node -v` (cần ≥ 22.13). Node in cảnh báo "SQLite is an experimental feature" khi chạy — bình thường.
2. Đặt `apiEndpoint: "/api"` cho thiệp thật, đặt `ADMIN_KEY`, thay số tài khoản thật và nhạc của khách.
3. Deploy: `render.yaml` ở thư mục gốc dùng cho Render (1 web service, `buildCommand` tự đổi `apiEndpoint` thành `"/api"` trong `config.js` và cả 3 file `configs/*.config.js`, thiếu file nào là build FAIL; `ADMIN_KEY` tự sinh). Gói free **không có ổ đĩa bền** → SQLite mất khi redeploy/khởi động lại, nên bản deploy phải đặt `DATABASE_URL` (PostgreSQL ngoài, xem việc 6); máy vẫn ngủ sau ~15 phút không có truy cập. Phương án khác: VPS hoặc Render gói trả phí + Disk gắn vào `backend/data`. Các nơi khác (Railway…) và đặt `HOST=0.0.0.0`, `TRUST_PROXY=1`, ổ đĩa bền cho `backend\data`.
4. **Tên miền riêng (đã chốt hướng, chưa làm):** mua domain không dấu, ngắn, tên chú rể đứng trước (ví dụ với cặp Kết & Nguyệt: `ketnguyet.com`, `ketvanguyet.com`, `ket-nguyet.com`, `ketnguyet.vn`; chỉ là ví dụ, chưa phải khách thật). Gắn vào đúng service Render: Settings → Custom Domains → tạo bản ghi DNS Render đưa → Render tự cấp HTTPS; link `onrender.com` cũ vẫn dùng được và `?t=` không cần sửa. Cả 3 link vẫn là **một** website, chỉ khác đuôi; đuôi không ẩn được vì server dựa vào nó để biết khách nào xem thiệp nào.
5. **Link đẹp (đã chốt hướng, chưa làm):** sau khi có domain thêm route để `/nha-trai` và `/nha-gai` mở đúng thiệp (`/` hoặc `/ca-hai` = thiệp chung), **vẫn giữ `?t=`** để link đã gửi không hỏng. Phương án khác: tên miền con (`trai.…`), phức tạp hơn nên chưa chọn.
6. **Lưu dữ liệu bền — ĐÃ LÀM và bật trên Render (30/11/2026):** Render free xoá SQLite mỗi lần redeploy/khởi động lại → backend giờ chọn kho dữ liệu ở `src/storage.js`: có `DATABASE_URL` → PostgreSQL (`pgdb.js`, `repositories/pgRsvpRepository.js`, migration tự chạy, bảng `schema_migrations`, khoá tư vấn chống 2 bản server chạy chồng); không có → SQLite như cũ. Repository và route đều `async`. **Cố ý không tự quay về SQLite khi Postgres lỗi** (server in lỗi rõ ràng, không lộ mật khẩu, rồi thoát mã 1). Chạy trên Render mà thiếu `DATABASE_URL` thì in cảnh báo; `GET /api/health` có trường `storage` (`postgres`/`sqlite`) để kiểm tra bản live. SSL tự nhận (bật cho máy chủ ngoài, tắt cho localhost); `DATABASE_SSL=no-verify` khi lỗi chứng chỉ, `off` để tắt. **Supabase:** dùng link *Session pooler* (link trực tiếp chỉ có IPv6, Render không dùng được); **Neon:** link thường là được (nên chọn region gần Việt Nam, vd Singapore).
   Đã có `DATABASE_URL` trên Render nên không cần làm lại. Neon gói free tự ngủ khi không có truy cập, lần gọi đầu có thể chậm vài giây (timeout kết nối đặt 15 giây). Nếu đổi mật khẩu/rotate link Neon thì cập nhật lại biến trên Render và deploy lại. Không chuyển dữ liệu cũ (chỉ là dữ liệu thử). `render.yaml` khai `DATABASE_URL` với `sync: false` (không ghi mật khẩu vào repo) — vẫn nên kiểm tra biến này ở Dashboard → Environment. Test PostgreSQL: `TEST_DATABASE_URL=… npm test` (CSDL riêng để thử, mỗi test xoá sạch bảng `rsvps`). Còn thiếu: đổi schema sau này = thêm 1 phần tử vào `MIGRATIONS` trong `pgdb.js`; chưa có cách tự sao lưu — Neon/Supabase free có sao lưu giới hạn, cần xuất CSV (`/api/admin/rsvps?format=csv`) trước ngày cưới.
7. **Quy trình nhánh Git (đã thống nhất, áp dụng từ lần sau):** `main` = bản đang chạy thật và tự deploy lên Render; mỗi việc làm trên nhánh riêng `feature/ten-viec` (hoặc `fix/…`), push nhánh rồi gộp vào `main` bằng Pull Request; chỉ thêm nhánh `staging` khi có từ 2 khách trở lên hoặc có người khác cùng sửa code. Tạo nhánh **trước** khi commit (lần `?t=` đã commit thẳng vào `main`, nên nhánh `feature/link-theo-ben` thừa và đã xoá).
8. **Chi tiết "Hộp mừng cưới" (đã làm 30/11/2026, theo ảnh cocohappii chủ dự án khoanh):** `gift.js` có hàm `giftHead()` riêng: tiêu đề chữ viết tay lớn "Hộp mừng cưới" + dòng cảm ơn mặc định "Cảm ơn tình cảm của mọi người đã dành cho chúng mình!"; đổi câu bằng config tuỳ chọn `gifts.thanks` (chuỗi, nằm cạnh `groom`/`bride`, đã `esc()`); config mẫu không có khoá này nên dùng câu mặc định. `shared.js` và các khối khác không đổi. **Chưa làm:** hình hộp quà trong khung (hiện vẫn là biểu tượng quà); nếu làm phải dùng hình tự vẽ, không chép hình của cocohappii; cần hỏi lại chủ dự án có muốn thêm khung viền quanh biểu tượng không.
9. **Tự trôi (đã làm 30/11/2026, chủ dự án chốt):** `js/features/autoscroll.js`. Mở thiệp → chờ ~2,6 giây → trang tự cuộn xuống (mặc định 40 px/giây, chỉnh ở `autoScroll.speed`, 5–300; sai thì cảnh báo console và dùng 40). **Dừng** khi: chạm giữ màn hình / bấm giữ chuột (thả tay ~0,9 giây thì chạy tiếp), khách tự vuốt / lăn chuột / bấm phím cuộn (chạy tiếp sau ~2,5 giây kể từ lúc ngừng cuộn), đang nhập ô form, mở popup mừng cưới hoặc xem ảnh (trang đang `is-locked`), bấm nút ⏸ (nút trên cùng của cụm nút nổi, bấm lại để bật). Tới cuối trang thì đứng yên. Máy bật "giảm chuyển động" hoặc `autoScroll.enabled: false` → tắt hẳn và ẩn nút. Cài đặt kỹ thuật: `requestAnimationFrame` + vị trí số lẻ tự cộng dồn, `scrollTo({behavior:'instant'})` để bỏ qua `scroll-behavior: smooth` của trang; mỗi khung hình so vị trí thật với vị trí mình vừa đặt, lệch > 1,5 px nghĩa là có người khác cuộn → nhường. `cover.js` nhận thêm tham số `onOpen` để khởi động. Bộ test frontend mặc định **tắt** tự trôi (`prep(..., autoscroll=False)`), chỉ `run_autoscroll` mới bật.
   Nhà Trai và Nhà Gái là 2 thiệp riêng, mỗi bên 1 mã QR; thiệp chung có 2 mã QR.
10. Tuỳ chọn: tự tính `lunarDate` từ `date`; thẻ OG tĩnh để hiện ảnh/tiêu đề khi share qua Zalo/Facebook; trang quản trị nhỏ xem RSVP; build CSS tĩnh thay Tailwind Play CDN (bỏ cảnh báo "should not be used in production" và cho phép đặt CSP).
11. **Việc chờ khách / chủ dự án (sau khi điền dữ liệu thật 30/11/2026):** (a) **Đổi repo GitHub sang Private trước khi push** (Settings → Danger Zone → Change visibility) vì config chứa địa chỉ nhà và số tài khoản thật; (b) ảnh bìa dọc, ảnh ngang chia sẻ Zalo, 8–10 ảnh album (link Drive chưa gửi — đang dùng ảnh Unsplash mẫu); (c) nhạc "Lễ Đường" (Kai Đinh) là bài có bản quyền, cần file mp3 mà chủ dự án có quyền dùng — đang để nhạc mẫu CC BY; (d) thứ bậc cô dâu đang để trống; (e) tiệc Nhà Gái khách chỉ ghi "16:00" nên đã đặt cả giờ đón khách và khai tiệc = 16:00, tiệc Nhà Trai "15:00 - 16:00" hiểu là đón 15:00, khai tiệc 16:00 — cần khách xác nhận; (f) địa điểm Nhà Gái đặt tên "Tư gia Nhà Gái" vì khách chỉ ghi địa chỉ; (g) địa chỉ tiệc Nhà Trai giữ nguyên chữ "Vệ Sơn Đông" như khách ghi, nghi là "Xã Sơn Đông" cần hỏi lại; (h) lễ chính 11:30 ngày 28/12 chưa rõ địa điểm nên chỉ ghi giờ và ngày âm; (i) hạn RSVP đặt 20/12/2026 (khách chỉ ghi hạn hoàn thiện link là 14/12/2026); (j) email nhận danh sách khách: chưa có tính năng gửi mail, hiện xem qua CSV bằng `ADMIN_KEY`; (k) tên chữ ký lớn đặt "Đình Kết" và "Minh Nguyệt" — đổi `shortName` sau khi đã có khách gửi RSVP sẽ làm mồ côi dữ liệu cũ (khoá `site`).

## 10. Nhật ký

- **29/11/2026:** Tạo engine + 3 config mẫu, kiểm thử 164/164 bước; sửa 3 lỗi giao diện và căn lại tên phụ huynh; gộp về một thư mục mẫu; tạo file ghi nhớ này.
- **30/11/2026:** Chuyển sang ổ D, tách `backend/` + `frontend/`. Frontend: tách `index.html` 1 file thành `css/` + `js/` (cắt nguyên mã gốc theo từng khối, không viết lại), đổi `mau-config` → `configs`, thêm `core/api.js`; vẫn 164/164. Backend mới Express + SQLite (11 test). End-to-end 15/15. Đổi contract `apiEndpoint` sang REST (xem mục 5). Xoá 3 thư mục cũ và bản gộp cũ theo yêu cầu.
- **30/11/2026 (sau đó):** `npm install` trên Windows + Node 24.19 lỗi vì `better-sqlite3` 13 không có bản dựng sẵn và đòi Visual Studio → đổi sang `node:sqlite` (chỉ sửa `db.js`; repository và test không đổi), bỏ gói khỏi `package.json`, lock file tạo lại.
- **30/11/2026 (deploy):** Đưa code lên GitHub (`Phamminhhieuzz/Thi-p-c-i-`, Public), tạo Render từ `render.yaml` (Blueprint), service `thiep-cuoi-demo` chạy ở https://thiep-cuoi-demo.onrender.com, `/api/health` OK. Lỗi YAML của `render.yaml` đã sửa (xem mục 8). Chưa kiểm tra giao diện trên trình duyệt thật và chưa thử gửi RSVP thật trên Render.
- **30/11/2026 (sau đó nữa):** Chốt "1 website, 3 link": `index.html` chọn config theo `?t=` (whitelist, nạp bằng `document.write` để vẫn chạy khi mở `file://`); `render.yaml` sed cả 3 config. Thêm `e2e_links.py` (35/35); bộ cũ vẫn 164/164, 11/11, 15/15. Khoá `site` tách sẵn theo `invitationType` nên RSVP và lời chúc của 3 link không lẫn nhau. Link Nhà Trai/Nhà Gái không hỏi bên (tự gán), link chung hỏi bên.
- **30/11/2026 (kiểm tra live + quyết định):** Mở thử 3 link trên Render bằng Chrome thật, đều đúng. Chốt hướng tên miền riêng, link đẹp `/nha-trai` `/nha-gai`, Postgres thay SQLite và quy trình nhánh Git (xem mục 9, các việc 4–7); tất cả **chưa làm**, chỉ ghi quyết định.
- **30/11/2026 (đổi tông màu):** Sửa theo góp ý của bạn thân: thay ảnh màn mở thiệp đen trắng bằng ảnh màu, giảm lớp phủ đen, đổi bảng màu sang hồng đào/nền sáng trong `config.js` và cả 3 file `configs/`, đổi màu mũi tên ô chọn trong `styles.css`. Test: frontend 164/164, `e2e_links` 35/35, e2e 15/15. Đã gộp Pull Request #1 vào `main` và Render đã deploy; mở thử 3 link trên Render bằng Chrome thật (30/11/2026): ảnh mở thiệp là ảnh màu, nút và tiêu đề màu hồng đào. Đã ghi quy tắc "tông màu tươi tắn" ở mục 0 và chi tiết "Hộp mừng cưới" ở mục 9.
- **30/11/2026 (hai việc nhỏ, làm bằng 2 sub-agent song song):** (A) cache `no-cache` cho html/config + meta `color-scheme` sáng, thêm 1 test backend; (B) khối quà có tiêu đề "Hộp mừng cưới" + dòng cảm ơn. Người điều phối chạy lại toàn bộ test sau khi cả hai xong: backend 12/12, frontend 164/164, e2e 15/15, e2e_links 35/35; đã chụp khối quà ở 3 loại thiệp và thử `gifts.thanks` tuỳ chỉnh. Đã gộp Pull Request #2 vào `main` và Render đã deploy; kiểm tra bản thật (30/11/2026): header đúng (`index.html`, `config.js`, `configs/*` là `no-cache`; css/js `max-age=3600`), có meta `color-scheme`, tiêu đề "Hộp mừng cưới" + dòng cảm ơn đúng ở cả 3 link, nền hiển thị sáng kể cả trên Chrome bật chế độ tối. Chủ dự án chọn giữ bảng màu hồng đào.
- **30/11/2026 (điền dữ liệu thật):** Điền thông tin Kết & Nguyệt vào 4 file config (script có kiểm tra mỗi khối khớp đúng 1 lần), tông nâu be, `config.js` vẫn giống hệt `ca-hai.config.js`. Giải mã 2 ảnh QR khách gửi để đối chiếu BIN + số tài khoản. Sửa `invitation.js` (tên 2 cột lệch hàng khi cô dâu để trống thứ bậc) và cập nhật `run_tests_v2.py` theo dữ liệu thật. Kết quả: 164/164, 12/12, 15/15, 35/35. Chưa push.
- **30/11/2026 (tự trôi + mũi tên ô chọn):** Chủ dự án đã merge PR #3, yêu cầu sửa mục 6 và thêm tự trôi. Làm xong cả hai (xem mục 2 và mục 9 việc 9), thêm 22 bước test, bộ test dùng Tailwind quét mã thật thay vì file build cũ. Hoãn: đổi repo sang Private (việc 11a), ảnh chờ khách. Chưa push.
- **30/11/2026 (deploy tự trôi):** Chủ dự án merge PR #4 lúc 12:05; kiểm tra live trên Render: `autoscroll.js` 200, 3 config có `autoScroll`, thiệp chung trôi đúng tốc độ, nút ⏸ hiện, mũi tên ô chọn nâu. Lần đầu tưởng lỗi nhưng do cache JS 1 giờ của trình duyệt (xem mục 8). Còn chờ: ảnh khách, đổi repo Private, quyết định tính năng email.
- **30/11/2026 (Postgres):** Thêm lưu bằng PostgreSQL song song với SQLite (xem mục 9 việc 6). Backend 12 → 30 test; thử thật với Postgres cục bộ (lưu → tắt → bật lại còn dữ liệu; sai link → báo lỗi + thoát, không lộ mật khẩu; Render thiếu `DATABASE_URL` → cảnh báo). Chưa bật trên Render.
- **30/11/2026 (Postgres live):** PR #5 merge lúc 13:54; tạo Neon (Singapore), đặt `DATABASE_URL` trên Render (bỏ `channel_binding=require` khỏi link, tắt pooling); `/api/health` báo `storage: postgres`; RSVP thử còn sau lần deploy lại. Mật khẩu Neon từng lộ trong ảnh chụp màn hình gửi trong chat → đã yêu cầu Reset password trước khi dùng.
- **30/11/2026 (trang admin):** Thêm `backend/admin/` (HTML + JS + CSS thuần, không CDN) phục vụ ở `/admin/` với CSP chặt, `noindex`, `no-store`. Đăng nhập bằng `ADMIN_KEY` (header, không để trên URL; `sessionStorage`). Gặp 2 lỗi khi làm: (1) ô lọc Bên dùng chuỗi rỗng vừa là "Tất cả" vừa là "không ghi bên" nên mở trang lên đã lọc sai → tách giá trị riêng; (2) đăng xuất mới ẩn chứ chưa xoá dữ liệu khách khỏi trang → xoá hẳn. Bài học test: tiến trình server của lần chạy lỗi vẫn giữ cổng và trả dữ liệu cũ → script test phải tự tắt server khi lỗi (`atexit`); CSP chặn `wait_for_function` của Playwright (chạy chuỗi JS) nên đợi bằng bộ chọn.
- **30/11/2026 (admin live):** PR #7 merge, `/admin/` chạy trên Render, đã đăng nhập thử và đọc được RSVP từ Neon. Lưu ý khi dùng: Cốc Cốc tự dịch trang làm chữ sai ("Khoái trị") → tắt dịch cho trang này; ô khoá có thể bị trình duyệt tự điền mật khẩu cũ. Dọn dữ liệu thử bằng `DELETE FROM rsvps WHERE id IN (1, 2)` trong SQL Editor của Neon (chủ dự án tự chạy).
- **30/11/2026 (giữ Render thức):** Chủ dự án hỏi `/admin` có chạy 24/7 chưa → trả lời: chưa, vì Render free ngủ sau 15 phút không có truy cập (thiệp và `/admin` dùng chung 1 service). Đưa 2 phương án (A: ping miễn phí, B: Starter 7 USD/tháng); chủ dự án chốt A và tự đặt cron-job.org ping `/api/health` mỗi 10 phút. Đã xác nhận bằng cách đọc code rằng `/api/health` không truy vấn Neon. Không đổi code, chỉ ghi tài liệu (mục 2).
- **30/11/2026 (duyệt lời chúc):** Chủ dự án lo trẻ con ghi linh tinh vào Sổ lưu bút; đưa 4 phương án, chủ dự án chọn "duyệt trước khi hiện". Làm: migration v2 `approved` (SQLite + PostgreSQL, mặc định `false`, kể cả dòng cũ), `setApproved` ở 2 repository, `PATCH /api/admin/rsvps/:id` (id số nguyên dương ≤ 16 chữ số, body `{approved:boolean}` chặt, 404 khi không có dòng), `listWishes` lọc đã duyệt, CSV thêm cột trạng thái ở cuối (cột cũ giữ vị trí), `/admin` thêm ô đếm, bộ lọc, nút Duyệt/Ẩn (không dùng script/style nội tuyến, vẫn đúng CSP), form thiệp thêm dòng nhắc. Sửa các test cũ cho đúng hành vi mới (lời chúc phải được duyệt mới hiện) và thêm test: vòng đời duyệt/ẩn qua HTTP, PATCH sai khoá/id/body, khách không tự duyệt được bằng `approved:true`, nâng cấp schema v1→v2 giữ dữ liệu (cả SQLite và PostgreSQL), e2e trình duyệt cho nút Duyệt/Ẩn. Không đổi gì khác: CORS vẫn chỉ GET/POST (admin cùng origin nên không cần PATCH), rate limit giữ nguyên.
- **30/11/2026 (mừng cưới):** Chủ dự án hỏi: khi khách chuyển khoản lì xì thì admin cần biết ai chuyển và nội dung họ gửi để ghi sổ. Trả lời: web không thấy được giao dịch ngân hàng (mã QR chỉ là ảnh tĩnh); đưa 3 hướng (tự đối chiếu sao kê; khách tự báo; tự động qua dịch vụ báo biến động số dư), chủ dự án chọn hướng 2 và hỏi thêm tại sao không xuất PDF thay CSV. Làm: bảng `gifts` + migration v3, `POST /api/gifts`, `GET`/`PATCH /api/admin/gifts`, form "Tôi đã chuyển khoản" trong modal QR, tab **Mừng cưới** ở `/admin` với **In / Lưu PDF** (dùng hộp thoại in của trình duyệt, không thêm thư viện; CSV vẫn giữ để mở bằng Excel và làm bản sao lưu). Giả định đã nêu cho chủ dự án: số tiền tuỳ chọn (chủ dự án chưa trả lời ô này), không dùng mã tham chiếu (chủ dự án chọn "Không"). Trong lúc làm sửa 1 lỗi giao diện: cột "Đối chiếu" bị cắt nút ở màn hình rộng → cho nút xuống dưới nhãn. Chưa merge/deploy; xem mục 2 và `backend\README.md`.
