# Thiệp cưới online

Thiệp cưới mobile-first gồm 2 thiệp: Nhà Trai (vàng đồng) và Nhà Gái (màu son), nền sáng. Dự án có hai phần tách riêng:

```
thiep-cuoi/
├── frontend/   ← giao diện thiệp (HTML/CSS/JS thuần, không cần build); ảnh cưới trong frontend/images/
├── backend/    ← API sổ lưu bút (Node.js, Express, PostgreSQL hoặc SQLite)
├── CLAUDE.md   ← ghi nhớ dự án cho Claude
└── package.json (lệnh tắt ở thư mục gốc)
```

## Chạy nhanh

**Chỉ xem giao diện** (không cần cài gì): mở `frontend/index.html?t=nha-trai` (hoặc `?t=nha-gai`) bằng Chrome, hoặc dùng *Open with Live Server* trong VS Code. Lời chúc lúc này chỉ lưu trong trình duyệt của người gửi (chế độ demo).

**Chạy đủ cả backend** (cần Node.js ≥ 22.13):

```bash
npm run install:all        # lần đầu: cài thư viện cho backend
npm start                  # mở http://localhost:3000/nha-trai
```

Muốn lời chúc thật sự được lưu vào cơ sở dữ liệu khi chạy trên máy, mở `frontend/configs/nha-trai.config.js` (và `nha-gai.config.js`), đổi `apiEndpoint: ""` thành `apiEndpoint: "/api"`. Bản deploy trên Render tự đổi bước này khi build.

## 1 website, 2 link

| Gửi cho | Link |
| --- | --- |
| Khách Nhà Trai | `/nha-trai` |
| Khách Nhà Gái | `/nha-gai` |

Hai đường dẫn đẹp này do backend phục vụ (`npm start` hoặc bản deploy). Kiểu cũ `/?t=nha-trai`, `/?t=nha-gai` vẫn chạy và được chuyển về link đẹp. Địa chỉ gốc `/`, link thiệp chung cũ `/ca-hai` và mọi đường dẫn lạ hiện trang nhắc khách mở đúng link được gửi.

Mỗi link đọc file tương ứng trong `frontend/configs/` và có sổ lưu bút riêng. Lời chúc khách gửi hiện ngay, không cần duyệt.

**Đổi nhạc nền:** cô dâu chú rể mở `/admin`, nhập mật khẩu (biến `ADMIN_KEY` — Render tự tạo, xem ở Dashboard → Environment), chọn file `.mp3`/`.m4a` (tối đa 15 MB) rồi lưu — một bài dùng chung cho cả 2 link. Chi tiết: `backend/README.md`, mục "Trang /admin".

## Làm thiệp cho khách mới

1. Sửa 2 file trong `frontend/configs/`: tên, phụ huynh, ngày, địa điểm, màu (`theme`), ảnh, nhạc, số tài khoản.
2. Ảnh để trong `frontend/images/`, mỗi ảnh xuất nhiều cỡ (vd. 640, 1080, 1600 px) và khai báo trong `srcset` để màn hình nào cũng nét.
3. Mở xem trên trình duyệt; config sai thì trang hiện khung đỏ ghi rõ lỗi.

## Kiểm thử

```bash
npm test                   # test API + lưu trữ của backend (SQLite; PostgreSQL chạy khi đặt TEST_DATABASE_URL)
```
