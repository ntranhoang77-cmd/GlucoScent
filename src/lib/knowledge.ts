import { EMERGENCY_TEXT, FALSE_NEGATIVES, FALSE_POSITIVES, PREGNANCY_GUIDE } from "./medical";

/**
 * Kho kiến thức GlucoScent — dùng cho:
 *  - phần Câu hỏi thường gặp,
 *  - chế độ trả lời ngoại tuyến của trợ lý AI (khi chưa cấu hình khóa API),
 *  - bối cảnh cho mô hình Claude (system prompt).
 * Tuân thủ quy tắc nội dung: không nêu tên hóa chất/enzyme cụ thể hay quy trình sản xuất.
 */

/** Nút gợi ý hành động hiển thị dưới câu trả lời của trợ lý. */
export type KnowledgeAction = { href: string; label: string };

export type KnowledgeEntry = {
  id: string;
  question: string;
  answer: string;
  keywords: string[];
  faq?: boolean;
  actions?: KnowledgeAction[];
};

export const ACTION = {
  mechanism: { href: "/co-che-san-pham#co-che", label: "Xem cách hoạt động" },
  model: { href: "/co-che-san-pham#san-pham", label: "Xem viên nén 3D" },
  guide: { href: "/co-che-san-pham#huong-dan", label: "Xem hướng dẫn 3D" },
  colors: { href: "/co-che-san-pham?buoc=4#huong-dan", label: "Thử mô phỏng cột màu" },
  lifecycle: { href: "/co-che-san-pham#vong-doi", label: "Xem vòng đời viên nén" },
  precautions: { href: "/co-che-san-pham#luu-y", label: "Xem lưu ý" },
  falseResults: { href: "/co-che-san-pham#ket-qua-sai", label: "Khi nào kết quả bị sai" },
  pregnancy: { href: "/co-che-san-pham#me-bau", label: "Hướng dẫn cho mẹ bầu" },
  doctor: { href: "/co-che-san-pham#khi-nao-di-kham", label: "Khi nào cần đi khám" },
  order: { href: "/hoi-dap-dang-ky#dang-ky", label: "Đặt trước GlucoScent" },
  reminder: { href: "/hoi-dap-dang-ky#dang-ky", label: "Đăng ký nhắc lịch Zalo" },
  contact: { href: "/hoi-dap-dang-ky#dang-ky", label: "Để lại thông tin tư vấn" },
  privacy: { href: "/chinh-sach-bao-mat", label: "Xem chính sách bảo mật" },
} satisfies Record<string, KnowledgeAction>;

/** Gợi ý hành động dưới kết quả đọc màu từ ảnh. */
export const PHOTO_RESULT_ACTIONS: KnowledgeAction[] = [ACTION.falseResults, ACTION.doctor];

const titles = (cases: Array<{ title: string }>) => cases.map((c) => c.title.toLowerCase().replace("sglt2", "SGLT2").replace("vitamin c", "Vitamin C")).join("; ");

export const KNOWLEDGE: KnowledgeEntry[] = [
  {
    id: "what",
    question: "GlucoScent là gì?",
    answer:
      "GlucoScent là viên nén sinh học 2 trong 1, thả vào két nước bồn cầu để giúp tầm soát sớm dấu hiệu đường trong nước tiểu hoàn toàn thụ động. Bạn không cần lấy máu hay thao tác đo — chỉ cần quan sát màu nước trong lòng bồn cầu sau khi đi vệ sinh.",
    keywords: ["glucoscent la gi", "san pham", "la gi", "gioi thieu", "hoat dong the nao", "co che", "vien nen"],
    faq: true,
    actions: [ACTION.mechanism, ACTION.model],
  },
  {
    id: "how-to",
    question: "Sử dụng GlucoScent như thế nào?",
    answer:
      "Chỉ 4 bước:\n- Bước 1: Mở nắp két nước, thả 01 viên nén vào góc két (cách xa ống xả).\n- Bước 2: Đợi 10 phút để viên nén hòa tan ổn định, rồi nhấn xả để lớp enzym phủ đều lòng bồn cầu.\n- Bước 3: Đi vệ sinh như bình thường, đợi khoảng 20–30 giây.\n- Bước 4: Quan sát màu nước và đối chiếu với cột màu đi kèm trong hộp.",
    keywords: ["cach dung", "su dung", "huong dan", "dung nhu the nao", "buoc", "tha vien", "ket nuoc", "bat dau"],
    faq: true,
    actions: [ACTION.guide, ACTION.precautions],
  },
  {
    id: "duration",
    question: "Một viên dùng được bao lâu?",
    answer:
      "Mỗi viên dùng được lên tới 500 lần xả. Viên nén tan dần đều qua từng lần xả, nên thời gian dùng thực tế tùy số lần xả của gia đình bạn. Khi viên tan hết, bạn chỉ cần thả viên mới — đăng ký nhắc lịch qua Zalo OA để việc theo dõi không bị gián đoạn.",
    keywords: ["bao lau", "thoi gian", "30 ngay", "may lan xa", "thay vien", "het vien", "bao nhieu lan", "dung duoc"],
    faq: true,
    actions: [ACTION.lifecycle, ACTION.reminder],
  },
  {
    id: "colors",
    question: "Đọc kết quả màu như thế nào?",
    answer:
      "Sau khi đi vệ sinh khoảng 20–30 giây, hãy so màu nước trong lòng bồn cầu với cột màu đối chiếu trong hộp (5 mức: Trắng/Trong → Xanh nhạt → Xanh vừa → Xanh dương → Xanh biển đậm).\n- Không đổi màu (trắng/trong): trạng thái bình thường, không ghi nhận dấu hiệu bất thường.\n- Chuyển xanh (từ xanh nhạt đến xanh biển đậm): có dấu hiệu thay đổi màu — hãy đối chiếu mức độ, theo dõi thêm hoặc chủ động kiểm tra tại cơ sở y tế.",
    keywords: ["mau", "doc ket qua", "ket qua", "cot mau", "doi chieu", "mau xanh", "trang", "y nghia"],
    faq: true,
    actions: [ACTION.colors, ACTION.precautions],
  },
  {
    id: "blue",
    question: "Nước chuyển xanh thì nên làm gì?",
    answer:
      "Đừng quá lo lắng. Hãy đối chiếu mức màu với cột màu trong hộp và theo dõi thêm ở những lần sau, đồng thời rà lại các lưu ý (ví dụ vừa ăn thanh long đỏ, củ dền hay dùng thực phẩm/đồ uống làm đổi màu nước tiểu). Nếu màu xanh xuất hiện lặp lại hoặc bạn có biểu hiện như khát nhiều, tiểu nhiều, mệt mỏi, sụt cân không rõ nguyên nhân, hãy chủ động đến cơ sở y tế để được xét nghiệm và thăm khám.",
    keywords: ["chuyen xanh", "doi mau", "bi xanh", "nen lam gi", "duong tinh", "di kham", "lo lang", "xanh dam"],
    faq: true,
    actions: [ACTION.precautions, ACTION.colors],
  },
  {
    id: "photo",
    question: "Trợ lý đọc màu nước từ ảnh như thế nào?",
    answer:
      "Bấm nút máy ảnh trong khung trò chuyện rồi chụp lòng bồn cầu, khoảng 20–30 giây sau khi đi vệ sinh và trước khi xả. Trợ lý **tự quét vùng nước**, cân bằng màu theo sứ trắng, so với thang 5 mức và cho biết đường trong nước tiểu ở mức nào.\n- Chụp thêm ảnh trong cùng một lần thử: các ảnh được gộp lại để kết quả đồng nhất.\n- Ảnh được xử lý ngay trên máy của bạn, không tải lên máy chủ.\n- Đây là **mức ước lượng để tầm soát**, không phải chỉ số đường huyết. Nước xanh lặp lại thì nên đo đường huyết hoặc xét nghiệm.",
    keywords: ["chup anh", "chup hinh", "hinh anh", "anh chup", "phan tich anh", "gui anh", "tai anh", "may anh", "camera", "doc mau tu anh", "nhan dien mau", "tu quet", "quet mau", "chup lai", "dong nhat"],
    faq: true,
    actions: [ACTION.falseResults],
  },
  {
    id: "diagnosis",
    question: "GlucoScent có thay thế xét nghiệm máu không?",
    answer:
      "Không. GlucoScent hỗ trợ tầm soát cảnh báo sớm ban đầu tại nhà, giúp bạn nhận biết dấu hiệu để chủ động thăm khám. Kết luận về bệnh tiểu đường cần dựa trên xét nghiệm và chẩn đoán của bác sĩ tại cơ sở y tế.",
    keywords: ["thay the", "xet nghiem", "chan doan", "chinh xac", "bac si", "duong huyet", "thu mau", "do duong"],
    faq: true,
    actions: [ACTION.mechanism],
  },
  {
    id: "accuracy",
    question: "Làm sao để kết quả chính xác hơn?",
    answer:
      "Một vài lưu ý:\n- Tránh dùng Vitamin C liều cao: có thể ảnh hưởng phản ứng màu, dễ gây âm tính giả (không đổi màu dù có dấu hiệu).\n- Hạn chế thanh long đỏ, củ dền hoặc thực phẩm, đồ uống, thuốc nhuộm màu nước tiểu trước khi theo dõi vì có thể gây dương tính giả.\n- Quan sát trong khoảng 20–30 giây sau khi đi vệ sinh, trước khi xả nước.\n- Bảo quản viên nén nơi khô ráo, thoáng mát.",
    keywords: ["vitamin c", "thanh long", "cu den", "luu y", "chinh xac hon", "thuc pham", "do an", "do uong"],
    faq: true,
    actions: [ACTION.precautions],
  },
  {
    id: "false-results",
    question: "Khi nào kết quả có thể bị sai?",
    answer: `Có hai kiểu sai thường gặp:\n- **Dương tính giả** (nước xanh nhưng đường huyết có thể không cao): ${titles(FALSE_POSITIVES)}.\n- **Âm tính giả** (nước trắng nhưng vẫn có thể có vấn đề): ${titles(FALSE_NEGATIVES)}.\nNếu nghi ngờ, hãy xả 2–3 lần cho nước trong rồi đọc lại. Muốn chắc chắn thì xét nghiệm máu.`,
    keywords: ["am tinh gia", "duong tinh gia", "bi sai", "ket qua sai", "co sai", "sai lech", "doc nham", "chinh xac khong", "do chinh xac", "tin cay", "tin duoc khong"],
    faq: true,
    actions: [ACTION.falseResults],
  },
  {
    id: "pregnancy",
    question: "Đang mang thai có dùng được GlucoScent không?",
    answer: `Được. ${PREGNANCY_GUIDE[0].text} Mẹ bầu chỉ cần hiểu kết quả theo cách riêng:\n${PREGNANCY_GUIDE.slice(1).map((g) => `- **${g.title}:** ${g.text}`).join("\n")}`,
    keywords: ["mang thai", "mang bau", "thai ky", "me bau", "co bau", "ba bau", "bau bi", "thai phu", "co thai", "san khoa", "tieu duong thai ky"],
    faq: true,
    actions: [ACTION.pregnancy, ACTION.doctor],
  },
  {
    id: "cleaner",
    question: "Dùng chung với chất tẩy hoặc viên xanh khử mùi được không?",
    answer:
      "Không nên dùng chung viên xanh khử mùi, vì nước bị nhuộm xanh sẵn nên không đọc được màu. Nếu vừa cọ bồn cầu bằng chất tẩy, hãy xả 2–3 lần cho nước trong hẳn rồi mới đọc kết quả.",
    keywords: ["chat tay", "nuoc tay", "thuoc tay", "vien xanh", "khu mui", "co bon cau", "co rua", "tay rua", "nuoc lau"],
    actions: [ACTION.falseResults],
  },
  {
    id: "when-doctor",
    question: "Khi nào cần đi khám hoặc gọi cấp cứu?",
    answer: `Nên đi khám hoặc xét nghiệm đường huyết khi:\n- Nước xanh lặp lại ở nhiều lần đọc, hoặc xanh dương đến xanh biển đậm.\n- Khát nhiều, tiểu nhiều, mệt mỏi, nhìn mờ hoặc sụt cân không rõ lý do, kể cả khi nước trắng.\n- Đang mang thai và nước chuyển xanh.\n${EMERGENCY_TEXT}`,
    keywords: ["khi nao di kham", "can di kham", "phai di kham", "gap bac si", "trieu chung", "dau hieu", "cap cuu", "115", "nguy hiem khong"],
    actions: [ACTION.doctor],
  },
  {
    id: "after-order",
    question: "Đặt trước xong thì sao?",
    answer:
      "Bạn nhận ngay một mã đơn (dạng GS-XXXXXX). Đội ngũ GlucoScent sẽ gọi hoặc nhắn Zalo theo số bạn để lại để xác nhận đơn, phí giao và thời gian giao. Website không thu tiền trực tuyến nên bạn chưa phải thanh toán gì khi đặt trước.",
    keywords: ["sau khi dang ky", "sau khi dat", "dat xong", "dang ky xong", "ma don", "bao gio nhan", "khi nao giao", "giao hang", "phi ship", "ship", "thanh toan", "tra tien", "huy don", "kiem tra don"],
    actions: [ACTION.order],
  },
  {
    id: "privacy",
    question: "Ảnh và thông tin của mình có được bảo mật không?",
    answer:
      "Ảnh đọc màu chỉ được xử lý trên máy của bạn, không tải lên máy chủ. Thông tin đặt trước được lưu trong kho riêng tư, chỉ người phụ trách đơn hàng của GlucoScent xem được và chỉ dùng để xác nhận, giao hàng, nhắc lịch.",
    keywords: ["bao mat", "rieng tu", "lo thong tin", "du lieu", "ai xem duoc", "luu o dau"],
    actions: [ACTION.privacy],
  },
  {
    id: "price",
    question: "Giá bao nhiêu và đặt mua ở đâu?",
    answer:
      "Mỗi viên GlucoScent có giá khoảng 80.000đ (gói theo tháng, mỗi tháng 1 viên) và dùng được lên tới 500 lần xả — chỉ khoảng 160đ cho mỗi lần xả. Bạn có thể đặt trước ngay tại mục “Đăng ký mua” trên trang này và chọn nhận nhắc lịch thay viên qua Zalo OA.",
    keywords: ["gia", "bao nhieu tien", "chi phi", "mua", "dat hang", "dat truoc", "dang ky", "80", "160", "moi lan xa"],
    faq: true,
    actions: [ACTION.order],
  },
  {
    id: "toilet",
    question: "Dùng được cho loại bồn cầu nào?",
    answer:
      "GlucoScent dùng cho bồn cầu có két nước mở được nắp để thả viên nén vào góc két. Viên nén không cần lắp đặt và không chạm vào cơ cấu xả.",
    keywords: ["bon cau nao", "loai bon cau", "ket am tuong", "lap dat", "phu hop", "tuong thich"],
    faq: true,
    actions: [ACTION.guide],
  },
  {
    id: "family",
    question: "Cả gia đình dùng chung được không?",
    answer:
      "Được. Viên nén hoạt động sau mỗi lần xả nên cả gia đình dùng chung một bồn cầu đều có thể quan sát màu sau mỗi lần đi vệ sinh. Hãy xả nước sau khi quan sát để lần sử dụng tiếp theo cho kết quả riêng.",
    keywords: ["gia dinh", "dung chung", "nhieu nguoi", "nguoi gia", "ong ba", "bo me"],
    actions: [ACTION.guide],
  },
  {
    id: "safety",
    question: "Cần lưu ý gì về an toàn khi bảo quản?",
    answer:
      "Bảo quản viên nén nơi khô ráo, thoáng mát và để xa tầm tay trẻ em. Nên đậy nắp két nước sau khi thả viên. Thông tin thành phần được ghi đầy đủ trên bao bì sản phẩm.",
    keywords: ["an toan", "tre em", "thu cung", "bao quan", "doc hai", "thanh phan", "nguyen lieu", "hoa chat"],
    actions: [ACTION.precautions],
  },
  {
    id: "environment",
    question: "Sản phẩm có thân thiện với môi trường không?",
    answer:
      "Có. Viên nén tự tiêu sinh học khi dùng hết và không tạo ra rác thải y tế như que thử hay kim chích (Zero Medical Waste).",
    keywords: ["moi truong", "rac thai", "phan huy", "tu tieu", "sinh hoc", "ben vung"],
    actions: [ACTION.lifecycle],
  },
  {
    id: "zalo",
    question: "Nhắc lịch qua Zalo OA hoạt động thế nào?",
    answer:
      "Khi đăng ký và chọn nhận nhắc lịch, Zalo OA của GlucoScent sẽ nhắc bạn thay viên mới kịp thời để việc theo dõi không bị gián đoạn, kèm hướng dẫn đọc màu nhanh khi cần.",
    keywords: ["zalo", "nhac lich", "nhac nho", "thong bao", "oa"],
    actions: [ACTION.reminder],
  },
];

export const GREETING =
  "Xin chào! Mình là Trợ lý GlucoScent. Mình có thể:\n- Tự quét màu nước từ ảnh chụp và cho biết đường trong nước tiểu ở mức nào.\n- Giải thích kết quả theo tình huống của bạn, ví dụ đang mang thai hoặc đang uống thuốc.\n- Tính chi phí cho gia đình và điền sẵn đơn đặt trước.\nBạn đang cần gì?";

const FALLBACK_ANSWER =
  "Mình chưa có thông tin chính xác cho câu hỏi này. Bạn có thể hỏi về cách sử dụng, cách đọc kết quả màu, lưu ý để kết quả chính xác, giá và cách đặt trước GlucoScent. Nếu cần tư vấn thêm, hãy để lại thông tin ở mục “Đăng ký mua” để đội ngũ GlucoScent liên hệ.";

const MEDICAL_REDIRECT =
  "Mình là trợ lý thông tin sản phẩm nên không thể đưa ra chẩn đoán hay tư vấn điều trị. Màu nước trong bồn cầu (kể cả khi phân tích qua ảnh) chỉ là dấu hiệu tầm soát, không cho biết chỉ số đường huyết. Để biết đường huyết, hãy đo bằng máy đo đường huyết hoặc xét nghiệm tại cơ sở y tế; với câu hỏi về bệnh lý hay thuốc, bạn nên trao đổi trực tiếp với bác sĩ. Nếu có dấu hiệu cấp cứu, hãy gọi 115.";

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
const THANKS_PATTERNS = ["cam on", "thank", "thanks", "ok", "oke", "da hieu"];

export type QuestionMatch =
  | { kind: "medical" }
  | { kind: "entry"; entry: KnowledgeEntry }
  | { kind: "greeting" }
  | { kind: "thanks" }
  | { kind: "none" };

/** Phân loại câu hỏi: hỏi về bệnh/thuốc, khớp một mục kiến thức, lời chào hay chưa rõ. */
export function matchQuestion(question: string): QuestionMatch {
  const q = ` ${normalizeVi(question)} `;
  if (MEDICAL_PATTERNS.some((p) => q.includes(` ${p} `))) return { kind: "medical" };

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
  if (best && bestScore > 0) return { kind: "entry", entry: best };
  if (THANKS_PATTERNS.some((p) => q.includes(` ${p} `))) return { kind: "thanks" };
  if (GREETING_PATTERNS.some((p) => q.includes(` ${p} `))) return { kind: "greeting" };
  return { kind: "none" };
}

/** Trả lời ngoại tuyến dựa trên kho kiến thức (so khớp từ khóa không dấu). */
export function answerOffline(question: string) {
  const match = matchQuestion(question);
  switch (match.kind) {
    case "medical":
      return MEDICAL_REDIRECT;
    case "entry":
      return match.entry.answer;
    case "greeting":
      return GREETING;
    case "thanks":
      return "Không có gì, mình luôn ở đây. Bạn cần đọc màu nước, tính chi phí hay đặt trước thì cứ nhắn mình nhé.";
    default:
      return FALLBACK_ANSWER;
  }
}

/**
 * Các nút gợi ý hành động phù hợp với câu hỏi (không gợi ý gì cho câu hỏi về bệnh/thuốc).
 * `withContactFallback`: câu hỏi chưa khớp mục nào → gợi ý để lại thông tin tư vấn
 * (khớp với câu trả lời dự phòng của chế độ ngoại tuyến).
 */
export function suggestedActions(question: string, withContactFallback = true): KnowledgeAction[] {
  const match = matchQuestion(question);
  if (match.kind === "entry") return match.entry.actions ?? [];
  if (match.kind === "none" && withContactFallback) return [ACTION.contact];
  return [];
}
