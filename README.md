# Thiệp cưới online

Thiệp cưới mobile-first (Nhà Trai · Nhà Gái · Chung hai họ), gồm hai phần tách riêng:

```
thiep-cuoi/
├── frontend/   ← giao diện thiệp (HTML/CSS/JS thuần, không cần build)
├── backend/    ← API nhận RSVP + lời chúc (Node.js, Express, PostgreSQL hoặc SQLite)
├── CLAUDE.md   ← ghi nhớ dự án cho Claude
└── package.json (lệnh tắt ở thư mục gốc)
```

## Chạy nhanh

**Chỉ xem giao diện** (không cần cài gì): mở `frontend/index.html` bằng Chrome, hoặc chuột phải → *Open with Live Server* trong VS Code. RSVP và lời chúc lúc này chỉ lưu trong trình duyệt của người gửi (chế độ demo).

**Chạy đủ cả backend** (cần Node.js ≥ 22.13):

```bash
npm run install:all        # lần đầu: cài thư viện cho backend
npm start                  # mở http://localhost:3000
```

Muốn RSVP thật sự được lưu vào cơ sở dữ liệu, mở `frontend/config.js`, đổi `apiEndpoint: ""` thành `apiEndpoint: "/api"`.

Xem danh sách khách đã xác nhận: đặt `ADMIN_KEY` trong `backend/.env` (chép từ `backend/.env.example`), rồi mở `http://localhost:3000/api/admin/rsvps?format=csv` kèm header `X-Admin-Key`. Chi tiết ở `backend/README.md`.

## 1 website, 3 link

Cùng một website nhưng mỗi bên nhận một link riêng:

| Gửi cho | Link |
| --- | --- |
| Khách Nhà Trai | `/nha-trai` |
| Khách Nhà Gái | `/nha-gai` |
| Bạn bè, khách cả hai bên | `/` hoặc `/ca-hai` |

Ba đường dẫn đẹp này do backend phục vụ (`npm start` hoặc bản deploy). Mở thẳng `frontend/index.html` hoặc dùng server tĩnh (như Live Server) thì không có các đường dẫn này, hãy dùng kiểu cũ `/?t=nha-trai`, `/?t=nha-gai`, `/?t=ca-hai`. Kiểu cũ vẫn chạy ở mọi nơi nên link đã gửi không hỏng (nếu một link có cả hai thì `?t=` được ưu tiên).

Mỗi link đọc file tương ứng trong `frontend/configs/`; link gốc `/` đọc `frontend/config.js`. Dữ liệu RSVP và lời chúc của mỗi link được lưu tách nhau.

## Làm thiệp cho khách mới

1. Chép file mẫu trong `frontend/configs/` (`nha-trai`, `nha-gai`, `ca-hai`) đè lên `frontend/config.js`.
2. Sửa `frontend/config.js`: tên, phụ huynh, ngày, địa điểm, ảnh, nhạc, số tài khoản.
3. Mở xem trên trình duyệt; config sai thì trang hiện khung đỏ ghi rõ lỗi.

## Kiểm thử

```bash
npm test                   # 11 test API của backend
```
