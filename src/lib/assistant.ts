/**
 * Phần nhẹ của trợ lý, dùng được trên trình duyệt: nút gợi ý, lời chào, câu hỏi mẫu.
 * Kho kiến thức (knowledge.ts, health/) chỉ nằm trên máy chủ để trang tải nhanh.
 */

/** Nút gợi ý hành động hiển thị dưới câu trả lời của trợ lý. */
export type KnowledgeAction = { href: string; label: string };

export const ACTION = {
  mechanism: { href: "/co-che-san-pham#co-che", label: "Xem cách hoạt động" },
  model: { href: "/co-che-san-pham#san-pham", label: "Xem viên nén 3D" },
  video: { href: "/#video-huong-dan", label: "Xem video hướng dẫn" },
  guide: { href: "/co-che-san-pham#huong-dan", label: "Xem hướng dẫn 3D" },
  colors: { href: "/co-che-san-pham?buoc=4#huong-dan", label: "Thử mô phỏng cột màu" },
  lifecycle: { href: "/co-che-san-pham#vong-doi", label: "Xem viên nén tan dần" },
  precautions: { href: "/co-che-san-pham#luu-y", label: "Xem lưu ý" },
  falseResults: { href: "/co-che-san-pham#ket-qua-sai", label: "Khi nào kết quả bị sai" },
  pregnancy: { href: "/co-che-san-pham#me-bau", label: "Hướng dẫn cho mẹ bầu" },
  doctor: { href: "/co-che-san-pham#khi-nao-di-kham", label: "Khi nào cần đi khám" },
  awards: { href: "/#thanh-tich", label: "Xem thành tích" },
  order: { href: "/hoi-dap-dang-ky#dang-ky", label: "Đặt trước GlucoScent" },
  reminder: { href: "/hoi-dap-dang-ky#dang-ky", label: "Đăng ký nhắc lịch Zalo" },
  contact: { href: "/hoi-dap-dang-ky#dang-ky", label: "Để lại thông tin tư vấn" },
  privacy: { href: "/chinh-sach-bao-mat", label: "Xem chính sách bảo mật" },
} satisfies Record<string, KnowledgeAction>;

/** Gợi ý hành động dưới kết quả đọc màu từ ảnh. */
export const PHOTO_RESULT_ACTIONS: KnowledgeAction[] = [ACTION.falseResults, ACTION.doctor];

export const ABILITIES =
  "- **Tiểu đường và sức khỏe:** dấu hiệu, xét nghiệm, ăn uống, vận động, biến chứng, thai kỳ. Có dẫn nguồn.\n- **Chỉ số của bạn:** HbA1c, đường huyết hay BMI đang ở mức nào.\n- **GlucoScent:** quét màu nước từ ảnh, giải thích kết quả, tính chi phí, điền sẵn đơn đặt trước.\n- **Câu hỏi chung:** bệnh thường gặp, kiến thức phổ thông, tính toán, đổi đơn vị, ngày giờ.";

export const GREETING = `Xin chào! Mình là Trợ lý GlucoScent. Bạn có thể hỏi mình về:\n${ABILITIES}\nBạn đang cần gì?`;

export const PHOTO_PRIVACY = "Xử lý ngay trên máy của bạn, ảnh không bị tải lên.";

/** Lời chào ở màn hình mở đầu của khung chat. */
export const WELCOME = "Xin chào! Mình là **Trợ lý GlucoScent**. Bạn cứ hỏi mình về tiểu đường, ăn uống, chỉ số xét nghiệm, sản phẩm, hoặc một câu hỏi chung bất kỳ.";

/** Câu hỏi mẫu theo chủ đề, hiện khi mới mở trò chuyện. */
export const TOPICS = [
  {
    id: "tieu-duong",
    label: "Tiểu đường",
    questions: [
      "Dấu hiệu của bệnh tiểu đường là gì?",
      "Tiểu đường có chữa khỏi được không?",
      "Tiền tiểu đường có trở lại bình thường được không?",
      "Hạ đường huyết thì xử trí thế nào?",
    ],
  },
  {
    id: "an-uong",
    label: "Ăn uống",
    questions: ["Người tiểu đường nên ăn gì, kiêng gì?", "Tiểu đường ăn trái cây được không?", "Ăn phở, bún có làm tăng đường huyết không?", "Uống cà phê có sao không?"],
  },
  {
    id: "chi-so",
    label: "Đọc chỉ số",
    questions: ["Đường huyết lúc đói 110 có cao không?", "HbA1c 6,2% nghĩa là gì?", "Cao 1m65 nặng 70kg có thừa cân không?"],
  },
  {
    id: "san-pham",
    label: "GlucoScent",
    questions: ["GlucoScent dùng như thế nào?", "Nước xanh nhạt, mình đang mang thai thì sao?", "Nhà 4 người dùng một viên được bao lâu?", "Đặt giúp mình gói 3 viên"],
  },
  {
    id: "hoi-chung",
    label: "Hỏi chung",
    questions: ["Dấu hiệu đột quỵ là gì?", "Mỡ máu bao nhiêu là cao?", "Sinh năm 1990 là tuổi con gì?", "Thủ đô của Pháp là gì?"],
  },
] as const;
