/**
 * Kho kiến thức GlucoScent — dùng cho:
 *  - phần Câu hỏi thường gặp,
 *  - chế độ trả lời ngoại tuyến của trợ lý AI (khi chưa cấu hình khóa API),
 *  - bối cảnh cho mô hình Claude (system prompt).
 * Tuân thủ quy tắc nội dung: không nêu tên hóa chất/enzyme cụ thể hay quy trình sản xuất.
 */

export type KnowledgeEntry = {
  id: string;
  question: string;
  answer: string;
  keywords: string[];
  faq?: boolean;
};

export const KNOWLEDGE: KnowledgeEntry[] = [
  {
    id: "what",
    question: "GlucoScent là gì?",
    answer:
      "GlucoScent là viên nén sinh học 2 trong 1, thả vào két nước bồn cầu để giúp tầm soát sớm dấu hiệu đường trong nước tiểu hoàn toàn thụ động. Bạn không cần lấy máu hay thao tác đo — chỉ cần quan sát màu nước trong lòng bồn cầu sau khi đi vệ sinh.",
    keywords: ["glucoscent la gi", "san pham", "la gi", "gioi thieu", "hoat dong the nao", "co che", "vien nen"],
    faq: true,
  },
  {
    id: "how-to",
    question: "Sử dụng GlucoScent như thế nào?",
    answer:
      "Chỉ 4 bước:\n- Bước 1: Mở nắp két nước, thả 01 viên nén vào góc két (cách xa ống xả).\n- Bước 2: Đợi 10 phút để viên nén hòa tan ổn định, rồi nhấn xả để lớp enzym phủ đều lòng bồn cầu.\n- Bước 3: Đi vệ sinh như bình thường, đợi khoảng 20–30 giây.\n- Bước 4: Quan sát màu nước và đối chiếu với cột màu đi kèm trong hộp.",
    keywords: ["cach dung", "su dung", "huong dan", "dung nhu the nao", "buoc", "tha vien", "ket nuoc", "bat dau"],
    faq: true,
  },
  {
    id: "duration",
    question: "Một viên dùng được bao lâu?",
    answer:
      "Mỗi viên dùng được khoảng 30 ngày, tương đương khoảng 400–500 lần xả. Viên nén tự tiêu sinh học trong khoảng 30 ngày — khi viên tan hết, bạn chỉ cần thả viên mới. Đăng ký nhắc lịch qua Zalo OA để không bỏ lỡ.",
    keywords: ["bao lau", "thoi gian", "30 ngay", "may lan xa", "thay vien", "het vien", "bao nhieu lan", "dung duoc"],
    faq: true,
  },
  {
    id: "colors",
    question: "Đọc kết quả màu như thế nào?",
    answer:
      "Sau khi đi vệ sinh khoảng 20–30 giây, hãy so màu nước trong lòng bồn cầu với cột màu đối chiếu trong hộp (5 mức: Trắng/Trong → Xanh nhạt → Xanh vừa → Xanh dương → Xanh biển đậm).\n- Không đổi màu (trắng/trong): trạng thái bình thường, không ghi nhận dấu hiệu bất thường.\n- Chuyển xanh (từ xanh nhạt đến xanh biển đậm): có dấu hiệu thay đổi màu — hãy đối chiếu mức độ, theo dõi thêm hoặc chủ động kiểm tra tại cơ sở y tế.",
    keywords: ["mau", "doc ket qua", "ket qua", "cot mau", "doi chieu", "mau xanh", "trang", "y nghia"],
    faq: true,
  },
  {
    id: "blue",
    question: "Nước chuyển xanh thì nên làm gì?",
    answer:
      "Đừng quá lo lắng. Hãy đối chiếu mức màu với cột màu trong hộp và theo dõi thêm ở những lần sau, đồng thời rà lại các lưu ý (ví dụ vừa ăn thanh long đỏ, củ dền hay dùng thực phẩm/đồ uống làm đổi màu nước tiểu). Nếu màu xanh xuất hiện lặp lại hoặc bạn có biểu hiện như khát nhiều, tiểu nhiều, mệt mỏi, sụt cân không rõ nguyên nhân, hãy chủ động đến cơ sở y tế để được xét nghiệm và thăm khám.",
    keywords: ["chuyen xanh", "doi mau", "bi xanh", "nen lam gi", "duong tinh", "di kham", "lo lang", "xanh dam"],
    faq: true,
  },
  {
    id: "diagnosis",
    question: "GlucoScent có thay thế xét nghiệm máu không?",
    answer:
      "Không. GlucoScent hỗ trợ tầm soát cảnh báo sớm ban đầu tại nhà, giúp bạn nhận biết dấu hiệu để chủ động thăm khám. Kết luận về bệnh tiểu đường cần dựa trên xét nghiệm và chẩn đoán của bác sĩ tại cơ sở y tế.",
    keywords: ["thay the", "xet nghiem", "chan doan", "chinh xac", "bac si", "duong huyet", "thu mau", "do duong"],
    faq: true,
  },
  {
    id: "accuracy",
    question: "Làm sao để kết quả chính xác hơn?",
    answer:
      "Một vài lưu ý:\n- Tránh dùng Vitamin C liều cao: có thể ảnh hưởng phản ứng màu, dễ gây âm tính giả (không đổi màu dù có dấu hiệu).\n- Hạn chế thanh long đỏ, củ dền hoặc thực phẩm, đồ uống, thuốc nhuộm màu nước tiểu trước khi theo dõi vì có thể gây dương tính giả.\n- Quan sát trong khoảng 20–30 giây sau khi đi vệ sinh, trước khi xả nước.\n- Bảo quản viên nén nơi khô ráo, thoáng mát.",
    keywords: ["vitamin c", "thanh long", "cu den", "am tinh gia", "duong tinh gia", "sai lech", "luu y", "chinh xac hon", "thuc pham"],
    faq: true,
  },
  {
    id: "price",
    question: "Giá bao nhiêu và đặt mua ở đâu?",
    answer:
      "Bộ trải nghiệm GlucoScent có giá khoảng 80.000đ/tháng (1 viên dùng ~30 ngày, ~400–500 lần xả). Bạn có thể đặt trước ngay tại mục “Đăng ký mua” trên trang này và chọn nhận nhắc lịch thay viên qua Zalo OA.",
    keywords: ["gia", "bao nhieu tien", "chi phi", "mua", "dat hang", "dat truoc", "dang ky", "80"],
    faq: true,
  },
  {
    id: "toilet",
    question: "Dùng được cho loại bồn cầu nào?",
    answer:
      "GlucoScent dùng cho bồn cầu có két nước mở được nắp để thả viên nén vào góc két. Viên nén không cần lắp đặt và không chạm vào cơ cấu xả.",
    keywords: ["bon cau nao", "loai bon cau", "ket am tuong", "lap dat", "phu hop", "tuong thich"],
    faq: true,
  },
  {
    id: "family",
    question: "Cả gia đình dùng chung được không?",
    answer:
      "Được. Viên nén hoạt động sau mỗi lần xả nên cả gia đình dùng chung một bồn cầu đều có thể quan sát màu sau mỗi lần đi vệ sinh. Hãy xả nước sau khi quan sát để lần sử dụng tiếp theo cho kết quả riêng.",
    keywords: ["gia dinh", "dung chung", "nhieu nguoi", "nguoi gia", "ong ba", "bo me"],
  },
  {
    id: "safety",
    question: "Cần lưu ý gì về an toàn khi bảo quản?",
    answer:
      "Bảo quản viên nén nơi khô ráo, thoáng mát và để xa tầm tay trẻ em. Nên đậy nắp két nước sau khi thả viên. Thông tin thành phần được ghi đầy đủ trên bao bì sản phẩm.",
    keywords: ["an toan", "tre em", "thu cung", "bao quan", "doc hai", "thanh phan", "nguyen lieu", "hoa chat"],
  },
  {
    id: "environment",
    question: "Sản phẩm có thân thiện với môi trường không?",
    answer:
      "Có. Viên nén tự tiêu sinh học trong khoảng 30 ngày và không tạo ra rác thải y tế như que thử hay kim chích (Zero Medical Waste).",
    keywords: ["moi truong", "rac thai", "phan huy", "tu tieu", "sinh hoc", "ben vung"],
  },
  {
    id: "zalo",
    question: "Nhắc lịch qua Zalo OA hoạt động thế nào?",
    answer:
      "Khi đăng ký và chọn nhận nhắc lịch, bạn sẽ được nhắc thay viên mới sau mỗi chu kỳ khoảng 30 ngày qua Zalo OA của GlucoScent, kèm hướng dẫn đọc màu nhanh khi cần.",
    keywords: ["zalo", "nhac lich", "nhac nho", "thong bao", "oa"],
  },
];

export const GREETING =
  "Xin chào! Mình là trợ lý GlucoScent. Bạn có thể hỏi về cách dùng, cách đọc màu, lưu ý để kết quả chính xác hoặc cách đăng ký nhé.";

const FALLBACK_ANSWER =
  "Mình chưa có thông tin chính xác cho câu hỏi này. Bạn có thể hỏi về cách sử dụng, cách đọc kết quả màu, lưu ý để kết quả chính xác, giá và cách đặt trước GlucoScent. Nếu cần tư vấn thêm, hãy để lại thông tin ở mục “Đăng ký mua” để đội ngũ GlucoScent liên hệ.";

const MEDICAL_REDIRECT =
  "Mình là trợ lý thông tin sản phẩm nên không thể đưa ra chẩn đoán hay tư vấn điều trị. Với các câu hỏi về bệnh lý, thuốc hoặc chỉ số đường huyết, bạn nên trao đổi trực tiếp với bác sĩ tại cơ sở y tế. Nếu có dấu hiệu cấp cứu, hãy gọi 115.";

export function normalizeVi(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const MEDICAL_PATTERNS = [
  "insulin",
  "hba1c",
  "duong huyet",
  "dieu tri",
  "chua benh",
  "type 1",
  "type 2",
  "tuyp 1",
  "tuyp 2",
  "toi co bi",
  "co bi benh",
  ...["uong", "ngung", "bo", "doi", "dung", "giam", "tang", "lieu", "ke", "don"].map((v) => `${v} thuoc`),
  "thuoc tieu duong",
  "thuoc ha duong",
];
const GREETING_PATTERNS = ["xin chao", "chao ban", "chao", "hello", "hi", "alo"];

/** Trả lời ngoại tuyến dựa trên kho kiến thức (so khớp từ khóa không dấu). */
export function answerOffline(question: string) {
  const q = ` ${normalizeVi(question)} `;
  if (MEDICAL_PATTERNS.some((p) => q.includes(` ${p} `))) return MEDICAL_REDIRECT;

  let best: KnowledgeEntry | null = null;
  let bestScore = 0;
  for (const entry of KNOWLEDGE) {
    let score = 0;
    for (const kw of entry.keywords) {
      if (q.includes(` ${kw} `)) score += kw.split(" ").length + 0.5;
    }
    if (normalizeVi(entry.question) === q.trim()) score += 10;
    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  }
  if (best && bestScore > 0) return best.answer;
  if (GREETING_PATTERNS.some((p) => q.includes(` ${p} `))) return GREETING;
  return FALLBACK_ANSWER;
}

/** Bối cảnh sản phẩm cho mô hình AI. */
export function knowledgeAsContext() {
  return KNOWLEDGE.map((k) => `Hỏi: ${k.question}\nĐáp: ${k.answer}`).join("\n\n");
}
