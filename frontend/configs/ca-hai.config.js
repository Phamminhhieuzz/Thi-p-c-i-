/* =============================================================================
 *  CẤU HÌNH THIỆP CƯỚI ONLINE — THIỆP CHUNG NHÀ TRAI & NHÀ GÁI (LỄ THÀNH HÔN & LỄ VU QUY)
 * -----------------------------------------------------------------------------
 *  • Làm thiệp cho khách mới: CHỈ sửa file này, không cần đụng vào index.html.
 *  • Giữ nguyên tên khoá (bên trái dấu hai chấm), chỉ thay giá trị (bên phải).
 *  • Chữ đặt trong dấu "…", nhớ giữ dấu phẩy ở cuối mỗi dòng.
 *  • Ngày viết dạng "YYYY-MM-DD" (năm-tháng-ngày) · Giờ viết dạng "HH:MM" (24 giờ).
 *  • Ảnh/nhạc dùng link https:// công khai (Unsplash, Cloudinary, hosting riêng…).
 *  • Sai cấu hình → trang hiện khung đỏ báo lỗi cụ thể (không âm thầm bỏ qua).
 * ========================================================================== */
window.WEDDING_CONFIG = {
  // Loại thiệp — quyết định thứ tự tên, vị trí phụ huynh, số tiệc, số mã QR, cách gắn nhóm khách RSVP.
  // "groom" = Thiệp Nhà Trai (Lễ Thành Hôn) · "bride" = Thiệp Nhà Gái (Lễ Vu Quy) · "both" = Thiệp chung hai họ.
  invitationType: "both", // Thư mục này là thiệp chung → giữ nguyên "both"

  timezone: "+07:00", // Múi giờ nơi tổ chức (Việt Nam là "+07:00") — để đếm ngược đúng cho khách ở nước ngoài

  // ---------------------------------------------------------------------------
  // 1. MÀU SẮC GIAO DIỆN (mã HEX dạng #RRGGBB)
  // ---------------------------------------------------------------------------
  theme: {
    background: "#FBF6EF", // Nền chính của thiệp (kem sáng)
    surface: "#FFFFFF",    // Nền các thẻ nội dung (lịch, địa điểm, form…)
    text: "#3B2D24",       // Màu chữ chính (nâu cà phê đậm)
    muted: "#76604F",      // Màu chữ phụ, chú thích (nâu be đậm)
    accent: "#85603F",     // Màu nhấn: nút, icon, tiêu đề chữ ký (nâu caramel)
    accentSoft: "#F3E8DB", // Màu nhấn nhạt: nền tab, nền ngoài khung thiệp trên máy tính (be nhạt)
  },

  // ---------------------------------------------------------------------------
  // 2. NHẠC NỀN — tự phát khi khách bấm "Mở thiệp"
  // ---------------------------------------------------------------------------
  music: {
    // Link trực tiếp tới file .mp3. Để "" nếu không dùng nhạc (nút nhạc sẽ tự ẩn).
    // Nhạc mẫu: "Canon in D Major" – Kevin MacLeod (incompetech.com), giấy phép CC BY 3.0 → nên thay bằng nhạc của khách.
    src: "https://upload.wikimedia.org/wikipedia/commons/c/c6/Canon_in_D_Major_%28ISRC_USUAN1100301%29.mp3",
  },

  // ---------------------------------------------------------------------------
  // 3. MÀN HÌNH MỞ THIỆP (lớp phủ đầu tiên, có nút "Mở thiệp")
  // ---------------------------------------------------------------------------
  cover: {
    image: "https://images.unsplash.com/photo-1710587385535-c406510a1c22?auto=format&fit=crop&w=1080&q=80", // Ảnh nền màn hình mở thiệp (nên dùng ảnh dọc)
    greeting: "Trân trọng kính mời", // Dòng chữ nhỏ phía trên cùng
    buttonText: "Mở thiệp",          // Chữ trên nút mở thiệp
  },

  // ---------------------------------------------------------------------------
  // 4. HERO — ảnh bìa đầu trang
  // ---------------------------------------------------------------------------
  hero: {
    image: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=1080&q=80", // Ảnh dọc full màn hình (tỉ lệ 2:3 hoặc 9:16 đẹp nhất)
    subtitle: "Save the date", // Dòng chữ nhỏ ở mép trên ảnh
  },
  ceremonyTitle: "Lễ Thành Hôn & Lễ Vu Quy", // Tên buổi lễ hiển thị ở màn mở thiệp & hero

  // ---------------------------------------------------------------------------
  // 5. CÔ DÂU & CHÚ RỂ — thiệp chung: tên hai bạn hiển thị cân bằng (Chú rể trái · Cô dâu phải)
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
  // 6. PHỤ HUYNH HAI BÊN — thiệp chung: 2 cột đối xứng, Nhà Trai (trái) · Nhà Gái (phải)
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
    announcement: "Trân trọng báo tin Lễ Thành Hôn & Lễ Vu Quy của con chúng tôi", // Câu báo hỷ (in hoa nhỏ phía trên tên cặp đôi)
    message: "Sự hiện diện của quý khách là niềm vinh hạnh cho hai gia đình chúng tôi. Rất mong được đón tiếp quý khách đến chung vui cùng hai con trong ngày trọng đại.", // Lời mời phía dưới tên
  },

  // ---------------------------------------------------------------------------
  // 8. TIỆC CƯỚI — thiệp chung có 2 tab "Tiệc Nhà Trai" | "Tiệc Nhà Gái"
  //    Lịch tháng đánh dấu cả 2 ngày; đếm ngược tự chọn tiệc gần nhất sắp diễn ra.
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
    bride: {
      title: "Tiệc cưới Nhà Gái",                     // Nhãn trên thẻ địa điểm
      ceremony: "Lễ Vu Quy",                          // Dòng chữ ký dưới nhãn (để "" nếu không cần)
      date: "2026-12-27",                             // Ngày dương lịch (YYYY-MM-DD) — Chủ Nhật 27/12/2026
      lunarDate: "Tức ngày 19 tháng 11 năm Bính Ngọ", // Ngày âm lịch (khách cung cấp)
      guestTime: "16:00",                             // Giờ đón khách (khách chỉ ghi 1 mốc "16:00" cho tiệc Nhà Gái)
      partyTime: "16:00",                             // Giờ khai tiệc
      venue: "Tư gia Nhà Gái",                        // Tên địa điểm (khách chỉ ghi địa chỉ nhà)
      hall: "",                                       // Sảnh / phòng tiệc (để "" nếu không có)
      address: "Số nhà 14, Ngõ Đồi 2 - Xóm Phong Mỹ - Thôn Bình An - Xã Trung Giã - TP. Hà Nội", // Địa chỉ chi tiết
      mapUrl: "https://maps.app.goo.gl/sYxyQRHE26FCpS1c8?g_st=ic", // Link Google Maps
    },
  },

  // ---------------------------------------------------------------------------
  // 9. LỊCH TRÌNH BUỔI LỄ — icon là tên icon Lucide (tra tại https://lucide.dev/icons)
  //    "day" (tuỳ chọn) hiện nhãn ngày nhỏ dưới giờ — hữu ích khi 2 họ tổ chức khác ngày.
  //    Gợi ý icon: house, users, wine, utensils, camera, heart, heart-handshake, gem, music, party-popper, cake
  // ---------------------------------------------------------------------------
  timeline: [
    { day: "27.12", time: "15:00", title: "Tiệc Nhà Trai", description: "Đón khách 15:00, khai tiệc 16:00 tại Cổng chính Thuỷ Lợi 2", icon: "users" }, // Mốc 1
    { day: "27.12", time: "16:00", title: "Tiệc Nhà Gái", description: "Đón khách và khai tiệc tại tư gia Nhà Gái", icon: "wine" },                    // Mốc 2
    { day: "28.12", time: "11:30", title: "Lễ Vu Quy & Lễ Thành Hôn", description: "Lễ chính thức · Tức ngày 20 tháng 11 năm Bính Ngọ", icon: "heart-handshake" },        // Mốc 3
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
  // 11. ALBUM ẢNH CƯỚI — nên 8–10 ảnh; lưới 2 cột so le, bấm ảnh để phóng to
  //     (ảnh mẫu từ Unsplash — thay bằng ảnh của khách)
  // ---------------------------------------------------------------------------
  gallery: [
    { src: "https://images.unsplash.com/photo-1646325311277-0c35409fdd57?auto=format&fit=crop&w=900&q=80", alt: "Nụ hôn bên hồ" },            // Ảnh 1
    { src: "https://images.unsplash.com/photo-1710587385535-c406510a1c22?auto=format&fit=crop&w=900&q=80", alt: "Khoảnh khắc bên cầu thang hoa" }, // Ảnh 2
    { src: "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=900&q=80", alt: "Nhẫn cưới và hoa cầm tay" }, // Ảnh 3
    { src: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=900&q=80", alt: "Cô dâu chú rể bên bờ biển" }, // Ảnh 4
    { src: "https://images.unsplash.com/photo-1525258946800-98cfd641d0de?auto=format&fit=crop&w=900&q=80", alt: "Bó hoa cưới" },             // Ảnh 5
    { src: "https://images.unsplash.com/photo-1604017011826-d3b4c23f8914?auto=format&fit=crop&w=900&q=80", alt: "Hoàng hôn trên đồi" },     // Ảnh 6
    { src: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=900&q=80", alt: "Niềm vui ngày cưới" },     // Ảnh 7
    { src: "https://images.unsplash.com/photo-1622277430358-f4d134452e2e?auto=format&fit=crop&w=900&q=80", alt: "Cô dâu bên khung cửa" },   // Ảnh 8
    { src: "https://images.unsplash.com/photo-1606216794074-735e91aa2c92?auto=format&fit=crop&w=900&q=80", alt: "Dạo bước dưới tán cọ" },   // Ảnh 9
    { src: "https://images.unsplash.com/photo-1519741196428-6a2175fa2557?auto=format&fit=crop&w=900&q=80", alt: "Sau tấm voan cưới" },      // Ảnh 10
  ],

  // ---------------------------------------------------------------------------
  // 12. XÁC NHẬN THAM DỰ (RSVP) & SỔ LƯU BÚT
  //     Thiệp chung: khách BẮT BUỘC chọn nhóm "Khách Nhà Trai" / "Khách Nhà Gái" / "Bạn chung" → gửi vào trường side.
  // ---------------------------------------------------------------------------
  rsvp: {
    deadline: "Vui lòng phản hồi trước ngày 20/12/2026", // Dòng nhắc hạn phản hồi (để "" nếu không cần)
    maxGuests: 5,                                        // Số người tối đa khách được chọn đi cùng (1–20)
  },

  // Địa chỉ API của backend nhận RSVP + lời chúc. Để "" = chế độ demo: chỉ lưu trong trình duyệt của khách.
  //  • Chạy qua backend (npm start → mở http://localhost:3000): điền "/api"
  //  • Backend ở máy chủ / tên miền khác: điền link đầy đủ, vd "https://api.ten-mien.com/api"
  //  • Gửi RSVP: POST {apiEndpoint}/rsvps (JSON) · Đọc lời chúc: GET {apiEndpoint}/wishes?site=…
  //  • Mở thiệp bằng double-click (file://) mà điền "/api" → tự quay về chế độ demo, không báo lỗi.
  apiEndpoint: "",

  // ---------------------------------------------------------------------------
  // 13. MỪNG CƯỚI (VietQR) — thiệp chung có 2 tab "Mừng Chú Rể" | "Mừng Cô Dâu", mỗi tab 1 QR + nút sao chép STK riêng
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
    bride: {
      bankId: "970432",                  // Mã BIN ngân hàng (VPBank)
      bankName: "VPBank",                // Tên ngân hàng hiển thị cho khách
      accountNo: "6367892005",           // Số tài khoản cô dâu (đã đối chiếu với ảnh QR khách gửi)
      accountName: "SAI MINH NGUYET",    // Tên chủ tài khoản (IN HOA, không dấu)
      addInfo: "",                       // Cố ý để trống (30/11/2026): mã QR có sẵn nội dung thì app Techcombank, Vietcombank khoá ô nội dung → khách không tự ghi tên/lời chúc được
    },
  },

  // ---------------------------------------------------------------------------
  // 14. FOOTER — ảnh kết thúc & lời cảm ơn
  // ---------------------------------------------------------------------------
  footer: {
    image: "https://images.unsplash.com/photo-1532712938310-34cb3982ef74?auto=format&fit=crop&w=1080&q=80", // Ảnh nền cuối trang
    title: "Thank you", // Tiêu đề chữ ký
    message: "Cảm ơn quý khách đã dành thời gian xem thiệp. Sự hiện diện và lời chúc của quý khách là món quà ý nghĩa nhất đối với hai gia đình chúng tôi.", // Lời cảm ơn
  },

  // ---------------------------------------------------------------------------
  // 15. TỰ TRÔI — sau khi mở thiệp, trang tự cuộn chậm xuống cho khách xem.
  //     Chạm giữ màn hình (hoặc bấm giữ chuột) / đang nhập form / mở popup → dừng; thả tay → chạy tiếp.
  //     Khách vẫn vuốt tay bình thường và có nút ⏸ ở góc phải để tắt/bật. Máy bật "giảm chuyển động" thì tự tắt.
  // ---------------------------------------------------------------------------
  autoScroll: {
    enabled: true, // true = bật · false = tắt hẳn (không hiện cả nút ⏸)
    speed: 40,     // Tốc độ (điểm ảnh/giây, từ 5 đến 300): 25 rất chậm · 40 vừa · 70 nhanh
  },
};
