/* =============================================================================
 *  CẤU HÌNH THIỆP CƯỚI ONLINE — THIỆP NHÀ TRAI (LỄ THÀNH HÔN)
 * -----------------------------------------------------------------------------
 *  • Làm thiệp cho khách mới: CHỈ sửa file này, không cần đụng vào index.html.
 *  • Giữ nguyên tên khoá (bên trái dấu hai chấm), chỉ thay giá trị (bên phải).
 *  • Chữ đặt trong dấu "…", nhớ giữ dấu phẩy ở cuối mỗi dòng.
 *  • Ngày viết dạng "YYYY-MM-DD" (năm-tháng-ngày) · Giờ viết dạng "HH:MM" (24 giờ).
 *  • Ảnh để trong thư mục frontend/images (ghi "images/ten-anh.jpg"); nhạc dùng link https:// công khai.
 *  • Sai cấu hình → trang hiện khung đỏ báo lỗi cụ thể (không âm thầm bỏ qua).
 * ========================================================================== */
window.WEDDING_CONFIG = {
  // Loại thiệp — quyết định thứ tự tên, vị trí phụ huynh, tiệc và mã QR hiển thị.
  // "groom" = Thiệp Nhà Trai (Lễ Thành Hôn) · "bride" = Thiệp Nhà Gái (Lễ Vu Quy).
  invitationType: "groom", // Thư mục này là thiệp Nhà Trai → giữ nguyên "groom"

  timezone: "+07:00", // Múi giờ nơi tổ chức (Việt Nam là "+07:00") — để đếm ngược đúng cho khách ở nước ngoài

  // ---------------------------------------------------------------------------
  // 1. MÀU SẮC GIAO DIỆN (mã HEX dạng #RRGGBB)
  // ---------------------------------------------------------------------------
  theme: {
    background: "#FBF6EF", // Nền giấy kem sáng
    surface: "#FFFFFF", // Nền ô nhập lời chúc
    text: "#3B2D24", // Chữ chính (nâu cà phê đậm)
    muted: "#73604F", // Chữ phụ, chú thích
    accent: "#8C5A2B", // Màu nhấn: tiêu đề, nút, số đếm ngược (vàng đồng — tông nâu be ấm)
    accentSoft: "#F3E5D3", // Nền sáng các dải: ngày vui, lịch trình, mừng cưới
    deep: "#5E3D22", // Màu đậm phụ (ít dùng)
    gold: "#B8925A", // Nhũ vàng: đường kẻ mảnh, viền con dấu
    seal: "#B32B24", // Son con dấu Song Hỷ
  },

  // ---------------------------------------------------------------------------
  // 2. NHẠC NỀN — tự phát khi khách bấm "Mở thiệp"
  // ---------------------------------------------------------------------------
  music: {
    // Link trực tiếp tới file .mp3. Để "" nếu không dùng nhạc (nút nhạc sẽ tự ẩn).
    // Từ 08/12/2026 cô dâu chú rể đổi nhạc ở trang /admin (dùng chung cho cả 2 link); bài tải lên ở đó được ưu tiên,
    // link dưới đây là nhạc mặc định khi chưa tải bài nào (hoặc khi bấm "Dùng lại nhạc mặc định").
    // Nhạc (chọn 08/12/2026): "Canon" – Pachelbel, dàn dây Strolling Strings của Ban nhạc Không quân Hoa Kỳ (2004), bản thu thật,
    // 3 phút 49 giây, mở đầu nhẹ. Thuộc phạm vi công cộng (public domain) → dùng tự do, không bắt buộc ghi nguồn.
    // Nguồn: https://commons.wikimedia.org/wiki/File:Canon_(2004)_-_Strolling_Strings_-_United_States_Air_Force_Band.mp3
    // Muốn đổi bài: dán link .mp3 khác vào đây (bài hát phổ biến thường có bản quyền — chỉ dùng file mình có quyền dùng).
    src: "https://upload.wikimedia.org/wikipedia/commons/1/12/Canon_%282004%29_-_Strolling_Strings_-_United_States_Air_Force_Band.mp3",
  },

  // ---------------------------------------------------------------------------
  // 3. BÌA NGOÀI — màn hình mở thiệp: khách chạm con dấu Song Hỷ để mở (ảnh do cô dâu chọn)
  // ---------------------------------------------------------------------------
  cover: {
    image: "images/3K5A9059-1080.jpg", // Ảnh bìa ngoài 3K5A9059
    srcset: "images/3K5A9059-720.jpg 720w, images/3K5A9059-1080.jpg 1080w, images/3K5A9059-1440.jpg 1440w, images/3K5A9059-1800.jpg 1800w", // Các cỡ ảnh để màn hình nào cũng nét (đừng xoá)
    width: 1080, height: 1619,
    greeting: "Trân trọng kính mời", // Dòng chữ nhỏ phía trên cùng
    buttonText: "Mở thiệp",          // Chữ dưới con dấu
  },

  // ---------------------------------------------------------------------------
  // 4. BÌA TRONG — ảnh tràn màn hình ngay sau khi mở thiệp, tên cặp đôi đặt trên nền tường trắng của ảnh (ảnh do cô dâu chọn)
  // ---------------------------------------------------------------------------
  hero: {
    image: "images/3K5A9251-1080.jpg", // Ảnh bìa trong 3K5A9251
    srcset: "images/3K5A9251-640.jpg 640w, images/3K5A9251-720.jpg 720w, images/3K5A9251-1080.jpg 1080w, images/3K5A9251-1440.jpg 1440w, images/3K5A9251-1600.jpg 1600w, images/3K5A9251-1800.jpg 1800w", // Các cỡ ảnh để màn hình nào cũng nét (đừng xoá)
    width: 1080, height: 1619,
  },
  ceremonyTitle: "Lễ Thành Hôn", // Tên buổi lễ hiển thị ở màn mở thiệp & hero

  // ---------------------------------------------------------------------------
  // 5. CÔ DÂU & CHÚ RỂ — thiệp Nhà Trai: tên Chú rể tự động đứng trước
  // ---------------------------------------------------------------------------
  groom: {
    fullName: "Đàm Đình Kết", // Họ tên đầy đủ của chú rể
    shortName: "Đình Kết",    // Tên gọi ngắn — hiển thị dạng chữ ký lớn
    role: "Út nam",           // Thứ bậc trong gia đình: Trưởng nam / Thứ nam / Út nam… (để "" nếu không ghi)
  },
  bride: {
    fullName: "Sái Minh Nguyệt", // Họ tên đầy đủ của cô dâu
    shortName: "Minh Nguyệt",    // Tên gọi ngắn — hiển thị dạng chữ ký lớn
    role: "",                    // Thứ bậc trong gia đình: Trưởng nữ / Thứ nữ / Út nữ… (đang để trống vì chưa có thông tin)
  },

  // ---------------------------------------------------------------------------
  // 5b. ẢNH RIÊNG CHÚ RỂ & CÔ DÂU — hiện cạnh tên trong phần Thư mời
  // ---------------------------------------------------------------------------
  portraits: {
    groom: { image: "images/3K5A8944-1080.jpg", srcset: "images/3K5A8944-640.jpg 640w, images/3K5A8944-1080.jpg 1080w", width: 1080, height: 1619 }, // Chú rể 3K5A8944
    bride: { image: "images/3K5A8690-1080.jpg", srcset: "images/3K5A8690-640.jpg 640w, images/3K5A8690-1080.jpg 1080w", width: 1080, height: 1619 }, // Cô dâu 3K5A8690
  },

  // ---------------------------------------------------------------------------
  // 6. PHỤ HUYNH HAI BÊN — thiệp Nhà Trai: Nhà Trai bên trái (màn hẹp: phía trên), Nhà Gái bên phải (phía dưới)
  // ---------------------------------------------------------------------------
  parents: {
    groom: {
      father: "Ông Đàm Đình Tuyến",                      // Bố chú rể (để "" nếu không ghi)
      mother: "Bà Nguyễn Thị Hồng",                      // Mẹ chú rể (để "" nếu không ghi)
      address: "Thuỷ Lợi 2 - Sơn Đông - Sóc Sơn - Hà Nội", // Địa chỉ Nhà Trai
    },
    bride: {
      father: "Ông Sái Văn Mạnh",     // Bố cô dâu (để "" nếu không ghi)
      mother: "Bà Nguyễn Thị Huyền",  // Mẹ cô dâu (để "" nếu không ghi)
      address: "Số nhà 14, Ngõ Đồi 2 - Xóm Phong Mỹ - Thôn Bình An - Xã Trung Giã - Hà Nội", // Địa chỉ Nhà Gái
    },
  },

  // ---------------------------------------------------------------------------
  // 7. LỜI MỜI TRÂN TRỌNG
  // ---------------------------------------------------------------------------
  invitation: {
    announcement: "Trân trọng báo tin Lễ Thành Hôn của con chúng tôi", // Câu báo hỷ (in hoa nhỏ phía trên tên cặp đôi)
    message: "Sự hiện diện của quý khách là niềm vinh hạnh cho gia đình chúng tôi. Rất mong được đón tiếp quý khách đến chung vui cùng hai con trong ngày trọng đại.", // Lời mời phía dưới tên
  },

  // ---------------------------------------------------------------------------
  // 8. TIỆC CƯỚI — thiệp Nhà Trai chỉ hiển thị 1 tiệc duy nhất: events.groom (không chia tab)
  //    Lịch tháng & đồng hồ đếm ngược tự tính theo "date" + "guestTime" bên dưới.
  // ---------------------------------------------------------------------------
  events: {
    groom: {
      title: "Tiệc cưới Nhà Trai",                    // Nhãn trên thẻ địa điểm
      ceremony: "Lễ Thành Hôn",                       // Dòng chữ ký dưới nhãn (để "" nếu không cần)
      date: "2026-12-27",                             // Ngày dương lịch (YYYY-MM-DD) — Chủ Nhật 27/12/2026
      lunarDate: "Tức ngày 19 tháng 11 năm Bính Ngọ", // Ngày âm lịch (khách cung cấp)
      guestTime: "15:00",                             // Giờ đón khách — đếm ngược tính tới giờ này (khách ghi "15:00 - 16:00")
      partyTime: "16:00",                             // Giờ khai tiệc
      venue: "Cổng chính Thuỷ Lợi 2",                 // Tên địa điểm
      hall: "",                                       // Sảnh / phòng tiệc (để "" nếu không có)
      address: "Vệ Sơn Đông, Sóc Sơn, TP. Hà Nội",    // Địa chỉ chi tiết (giữ nguyên theo khách ghi)
      // Link Google Maps: mở Google Maps → Chia sẻ → Sao chép đường liên kết (dạng https://maps.app.goo.gl/…)
      mapUrl: "https://maps.app.goo.gl/3XmGLo7TfE3dS6w69?g_st=ic",
    },
  },

  // ---------------------------------------------------------------------------
  // 9. LỊCH TRÌNH BUỔI LỄ — các mốc theo thứ tự thời gian
  // ---------------------------------------------------------------------------
  timeline: [
    { day: "27.12", time: "15:00", title: "Đón khách", description: "Đón tiếp quý khách tại Cổng chính Thuỷ Lợi 2" }, // Mốc 1
    { day: "27.12", time: "16:00", title: "Khai tiệc", description: "Nâng ly chúc mừng và dùng bữa" },                 // Mốc 2
    { day: "28.12", time: "11:30", title: "Lễ Thành Hôn", description: "Lễ chính thức · Tức ngày 20 tháng 11 năm Bính Ngọ" },       // Mốc 3
  ],

  // ---------------------------------------------------------------------------
  // 10. DRESSCODE — 3–4 chấm tròn màu gợi ý trang phục cho khách
  // ---------------------------------------------------------------------------
  dresscode: {
    note: "Rất vui nếu quý khách diện trang phục theo các tông màu nhẹ nhàng dưới đây", // Lời nhắn ngắn
    colors: [
      { name: "Kem", hex: "#F3EBDD" },        // Màu 1
      { name: "Be", hex: "#D8C3A5" },         // Màu 2
      { name: "Vàng đồng", hex: "#9E7B56" },  // Màu 3
      { name: "Xanh ô liu", hex: "#7D8461" }, // Màu 4
    ],
  },

  // ---------------------------------------------------------------------------
  // 11. ALBUM ẢNH CƯỚI — 10 ảnh theo đúng thứ tự cô dâu chọn; ảnh ngang tự thành 1 hàng ngang; chạm ảnh để xem lớn
  // ---------------------------------------------------------------------------
  gallery: [
    { src: "images/3K5A9104-1080.jpg", srcset: "images/3K5A9104-640.jpg 640w, images/3K5A9104-1080.jpg 1080w, images/3K5A9104-1600.jpg 1600w", width: 1080, height: 1619, alt: "Cô dâu chú rể bên bàn tiệc trong vườn" }, // Ảnh 1 — 3K5A9104
    { src: "images/3K5A9139-1080.jpg", srcset: "images/3K5A9139-640.jpg 640w, images/3K5A9139-1080.jpg 1080w, images/3K5A9139-1600.jpg 1600w", width: 1080, height: 720, alt: "Chú rể nắm tay cô dâu bên bàn tiệc ngoài trời" }, // Ảnh 2 — 3K5A9139
    { src: "images/3K5A9251-1080.jpg", srcset: "images/3K5A9251-640.jpg 640w, images/3K5A9251-720.jpg 720w, images/3K5A9251-1080.jpg 1080w, images/3K5A9251-1440.jpg 1440w, images/3K5A9251-1600.jpg 1600w, images/3K5A9251-1800.jpg 1800w", width: 1080, height: 1619, alt: "Cô dâu chú rể giữa hai bình hoa khô" }, // Ảnh 3 — 3K5A9251
    { src: "images/3K5A9264-1080.jpg", srcset: "images/3K5A9264-640.jpg 640w, images/3K5A9264-1080.jpg 1080w, images/3K5A9264-1600.jpg 1600w", width: 1080, height: 1619, alt: "Cô dâu chú rể cười tươi bên hoa khô" }, // Ảnh 4 — 3K5A9264
    { src: "images/3K5A9416-1080.jpg", srcset: "images/3K5A9416-640.jpg 640w, images/3K5A9416-1080.jpg 1080w, images/3K5A9416-1600.jpg 1600w", width: 1080, height: 1619, alt: "Cô dâu chú rể trong áo tấc truyền thống" }, // Ảnh 5 — 3K5A9416
    { src: "images/3K5A8773-1080.jpg", srcset: "images/3K5A8773-640.jpg 640w, images/3K5A8773-1080.jpg 1080w, images/3K5A8773-1600.jpg 1600w", width: 1080, height: 1619, alt: "Chú rể và cô dâu tựa vai nhau" }, // Ảnh 6 — 3K5A8773
    { src: "images/3K5A8963-1080.jpg", srcset: "images/3K5A8963-640.jpg 640w, images/3K5A8963-1080.jpg 1080w, images/3K5A8963-1600.jpg 1600w", width: 1080, height: 1619, alt: "Cô dâu chú rể khoác tay trên nền xám" }, // Ảnh 7 — 3K5A8963
    { src: "images/3K5A9045-1080.jpg", srcset: "images/3K5A9045-640.jpg 640w, images/3K5A9045-1080.jpg 1080w, images/3K5A9045-1600.jpg 1600w", width: 1080, height: 1619, alt: "Cô dâu chú rể vẫy tay chào" }, // Ảnh 8 — 3K5A9045
    { src: "images/3K5A9515-1080.jpg", srcset: "images/3K5A9515-640.jpg 640w, images/3K5A9515-1080.jpg 1080w, images/3K5A9515-1600.jpg 1600w", width: 1080, height: 1619, alt: "Cô dâu chú rể mặc áo tấc bên bàn trà" }, // Ảnh 9 — 3K5A9515
    { src: "images/3K5A9233-1080.jpg", srcset: "images/3K5A9233-640.jpg 640w, images/3K5A9233-1080.jpg 1080w, images/3K5A9233-1600.jpg 1600w", width: 1080, height: 1619, alt: "Cô dâu với tà voan dài trong vườn" }, // Ảnh 10 — 3K5A9233
  ],

  // ---------------------------------------------------------------------------
  // 12. SỔ LƯU BÚT — khách gửi lời chúc, hiện ngay (không cần duyệt). Mỗi thiệp có sổ riêng.
  //     Câu đối & câu chúc truyền thống bên dưới chỉ là hoạ tiết trang trí, không hiện như lời của khách.
  // ---------------------------------------------------------------------------
  guestbook: {
    couplet: ["Trăm năm tình viên mãn", "Bạc đầu nghĩa phu thê"], // Câu đối 2 vế (để [] nếu không dùng)
    blessings: ["Bách niên giai lão", "Sắt son trọn đời", "Thuận vợ thuận chồng, tát biển Đông cũng cạn"], // Câu chúc truyền thống
  },

  // Địa chỉ API của backend nhận lời chúc. Để "" = chế độ demo: chỉ lưu trong trình duyệt của khách.
  //  • Chạy qua backend (npm start → mở http://localhost:3000): điền "/api"
  //  • Backend ở máy chủ / tên miền khác: điền link đầy đủ, vd "https://api.ten-mien.com/api"
  //  • Gửi lời chúc: POST {apiEndpoint}/wishes (JSON) · Đọc lời chúc: GET {apiEndpoint}/wishes?site=…
  //  • Mở thiệp bằng double-click (file://) mà điền "/api" → tự quay về chế độ demo, không báo lỗi.
  apiEndpoint: "",

  // ---------------------------------------------------------------------------
  // 13. MỪNG CƯỚI (VietQR) — thiệp Nhà Trai chỉ hiển thị 1 thẻ QR của CHÚ RỂ
  //     Mã BIN phổ biến: Vietcombank 970436 · VietinBank 970415 · BIDV 970418 · Agribank 970405
  //     Techcombank 970407 · MB 970422 · ACB 970416 · VPBank 970432 · TPBank 970423
  //     Sacombank 970403 · VIB 970441 · HDBank 970437 · SHB 970443
  // ---------------------------------------------------------------------------
  gifts: {
    groom: {
      bankId: "970407",                  // Mã BIN ngân hàng (Techcombank)
      bankName: "Techcombank",           // Tên ngân hàng hiển thị cho khách
      accountNo: "83666666666686",       // Số tài khoản chú rể (đã đối chiếu với ảnh QR khách gửi)
      accountName: "DAM DINH KET",       // Tên chủ tài khoản (IN HOA, không dấu)
      addInfo: "",                       // Cố ý để trống (30/11/2026): mã QR có sẵn nội dung thì app Techcombank, Vietcombank khoá ô nội dung → khách không tự ghi tên/lời chúc được
    },
  },

  // ---------------------------------------------------------------------------
  // 14. LỜI CẢM ƠN — ảnh cuối thiệp (ảnh áo tấc vẫy tay) & lời cảm ơn
  // ---------------------------------------------------------------------------
  footer: {
    image: "images/3K5A9536-1080.jpg", // Ảnh cuối thiệp 3K5A9536
    srcset: "images/3K5A9536-720.jpg 720w, images/3K5A9536-1080.jpg 1080w, images/3K5A9536-1440.jpg 1440w", // Các cỡ ảnh để màn hình nào cũng nét (đừng xoá)
    width: 1080, height: 1619,
    title: "Trân trọng cảm ơn", // Tiêu đề lời cảm ơn
    message: "Cảm ơn quý khách đã dành thời gian xem thiệp. Sự hiện diện và lời chúc của quý khách là món quà ý nghĩa nhất đối với gia đình chúng tôi.", // Lời cảm ơn
  },

  // ---------------------------------------------------------------------------
  // 14b. XEM TRƯỚC LINK — khung ảnh + chữ hiện ra khi dán link vào Zalo / Messenger / Facebook
  //     Máy chủ tự đọc khối này và chèn vào trang; sửa xong, ứng dụng chat có thể vẫn giữ bản cũ một thời gian.
  // ---------------------------------------------------------------------------
  share: {
    title: "Đình Kết & Minh Nguyệt — Lễ Thành Hôn", // Dòng tiêu đề đậm
    description: "Trân trọng kính mời quý khách tới dự Tiệc cưới Nhà Trai lúc 15:00 Chủ Nhật 27/12/2026 tại Cổng chính Thuỷ Lợi 2.", // Dòng mô tả bên dưới
    image: "images/share-nha-trai.jpg", // Ảnh ngang 1200×630 (để "" nếu không dùng ảnh)
  },

  // ---------------------------------------------------------------------------
  // 15. TỰ TRÔI — sau khi mở thiệp, trang tự cuộn chậm xuống cho khách xem.
  //     Chạm giữ màn hình (hoặc bấm giữ chuột) / đang nhập form / mở popup → dừng; thả tay → chạy tiếp.
  //     Khách vẫn vuốt tay bình thường và có nút ⏸ ở góc phải để tắt/bật. Máy bật "giảm chuyển động" thì tự tắt.
  //     Từ 08/12/2026 trôi êm: tăng/giảm tốc từ từ, trôi liền như video trên cả iPhone và Android.
  // ---------------------------------------------------------------------------
  autoScroll: {
    enabled: true, // true = bật · false = tắt hẳn (không hiện cả nút ⏸)
    speed: 40,     // Tốc độ (điểm ảnh/giây, từ 5 đến 300): 25 rất chậm · 40 vừa · 70 nhanh
  },
};
