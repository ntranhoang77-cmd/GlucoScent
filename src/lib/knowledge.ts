import { ACTION, type KnowledgeAction } from "./assistant";
import { HEALTH, SOURCES, type Source } from "./health";
import { EMERGENCY_TEXT, FALSE_NEGATIVES, FALSE_POSITIVES, PREGNANCY_GUIDE } from "./medical";
import { PHRASES } from "./phrases";
import { createSearch } from "./search";
import { TABLET_SPEC } from "./tablet";

/**
 * Kho kiến thức của trợ lý (chỉ dùng trên máy chủ): sản phẩm (KNOWLEDGE) và sức khỏe (health/).
 * Dùng cho mục Câu hỏi thường gặp, bộ trả lời tại chỗ và bối cảnh cho mô hình AI.
 * Quy tắc nội dung: không nêu tên hóa chất/enzyme cụ thể hay quy trình sản xuất.
 */
export type KnowledgeEntry = {
  id: string;
  question: string;
  answer: string;
  /** Các cách hỏi khác nhau mà người dùng hay gõ. */
  ask: string[];
  /** Mã các mục nên gợi ý hỏi tiếp. */
  next: string[];
  /** Hiện ở mục Câu hỏi thường gặp. Chỉ bật cho câu mà chưa trang nào trả lời, để không lặp nội dung. */
  faq?: boolean;
  actions?: KnowledgeAction[];
  sources?: Source[];
  /** Chỉ trả lời khi câu hỏi có nhắc tới bệnh, hoặc tới một trong các từ này (không dấu). */
  anchor?: true | string[];
  /** "health" = kiến thức sức khỏe; bỏ trống = mục về sản phẩm. */
  topic?: "health";
};

const titles = (cases: Array<{ title: string }>) => cases.map((c) => c.title.toLowerCase().replace("sglt2", "SGLT2").replace("vitamin c", "Vitamin C")).join("; ");

export const KNOWLEDGE: KnowledgeEntry[] = [
  {
    id: "what",
    question: "GlucoScent là gì?",
    answer:
      "GlucoScent là viên nén sinh học 2 trong 1, thả vào két nước bồn cầu: vừa **làm sạch bồn cầu**, vừa giúp **tầm soát sớm dấu hiệu đường trong nước tiểu**. Bạn không cần lấy máu hay thao tác đo, chỉ cần quan sát màu nước trong lòng bồn cầu sau khi đi vệ sinh.",
    ask: ["GlucoScent là cái gì", "giới thiệu sản phẩm GlucoScent", "sản phẩm này là gì", "viên nén này để làm gì", "GlucoScent có tác dụng gì", "viên này hoạt động ra sao", "nguyên lý hoạt động", "cơ chế hoạt động của sản phẩm", "tại sao nước đổi màu", "2 trong 1 là gì", "công dụng của GlucoScent"],
    next: ["how-to", "colors", "price"],
    actions: [ACTION.video, ACTION.mechanism],
  },
  {
    id: "how-to",
    question: "Sử dụng GlucoScent như thế nào?",
    answer:
      "Chỉ 4 bước:\n- Bước 1: Mở nắp két nước, thả 01 viên nén vào góc két (cách xa ống xả).\n- Bước 2: Đợi 10 phút để viên nén hòa tan ổn định, rồi nhấn xả để lớp enzym phủ đều lòng bồn cầu.\n- Bước 3: Đi vệ sinh như bình thường, đợi 30 giây đến 1 phút.\n- Bước 4: Quan sát màu nước và đối chiếu với cột màu đi kèm trong hộp.",
    ask: ["cách dùng GlucoScent", "hướng dẫn sử dụng viên nén", "dùng như thế nào", "thả viên vào đâu", "đặt viên nén vào két nước thế nào", "bắt đầu dùng ra sao", "các bước sử dụng", "thả vào két hay thả vào bồn", "sử dụng sản phẩm thế nào", "thả viên vào lòng bồn cầu được không"],
    next: ["timing", "colors", "accuracy"],
    actions: [ACTION.video, ACTION.guide],
  },
  {
    id: "duration",
    question: "Một viên dùng được bao lâu?",
    answer:
      "Mỗi viên dùng được lên tới 500 lần xả. Viên nén tan dần đều qua từng lần xả, nên thời gian dùng thực tế tùy số lần xả của gia đình bạn. Khi viên tan hết, bạn chỉ cần thả viên mới — đăng ký nhắc lịch qua Zalo OA để việc theo dõi không bị gián đoạn.",
    ask: ["một viên dùng được bao nhiêu lần xả", "bao lâu phải thay viên", "khi nào hết viên", "dùng được mấy tháng", "thời gian sử dụng của viên nén", "bao lâu thì viên tan hết", "một viên dùng mấy ngày", "khi nào cần thay viên mới"],
    next: ["price", "zalo", "multi-toilet"],
    actions: [ACTION.lifecycle, ACTION.reminder],
  },
  {
    id: "colors",
    question: "Đọc kết quả màu như thế nào?",
    answer:
      "Sau khi đi vệ sinh 30 giây đến 1 phút, hãy so màu nước trong lòng bồn cầu với cột màu đối chiếu trong hộp (5 mức: Trắng/Trong → Xanh nhạt → Xanh vừa → Xanh dương → Xanh biển đậm).\n- Không đổi màu (trắng/trong): trạng thái bình thường, không ghi nhận dấu hiệu bất thường.\n- Chuyển xanh (từ xanh nhạt đến xanh biển đậm): có dấu hiệu thay đổi màu — hãy đối chiếu mức độ, theo dõi thêm hoặc chủ động kiểm tra tại cơ sở y tế.",
    ask: ["đọc kết quả màu thế nào", "cách đọc màu nước", "bảng màu đối chiếu", "ý nghĩa của từng màu", "màu nào là bình thường", "cột màu 5 mức", "các mức màu nghĩa là gì", "nước màu gì là có đường", "nhìn màu thế nào"],
    next: ["blue", "false-results", "photo"],
    actions: [ACTION.colors, ACTION.precautions],
  },
  {
    id: "blue",
    question: "Nước chuyển xanh thì nên làm gì?",
    answer:
      "Đừng quá lo lắng, nước xanh chưa chắc là tiểu đường.\n- So mức màu với cột màu trong hộp và xem lại ở các lần đi vệ sinh tiếp theo.\n- Loại trừ những thứ dễ gây sai: chất tẩy, viên xanh khử mùi, thanh long đỏ, củ dền, đồ uống có phẩm màu.\n- **Đổi màu 3 ngày liên tiếp: đến ngay cơ sở y tế** để bác sĩ kiểm tra.\n- Xanh dương, xanh biển đậm, hoặc kèm khát nhiều, tiểu nhiều, sụt cân: không đợi đủ 3 ngày, đo đường huyết trong hôm nay hoặc ngày mai.",
    ask: ["nước bồn cầu chuyển xanh", "nước đổi màu xanh phải làm sao", "kết quả dương tính thì sao", "nước bị xanh có sao không", "nước xanh có phải bị tiểu đường không", "thấy nước xanh thì làm gì", "màu xanh lặp lại nhiều lần", "nước xanh có nguy hiểm không"],
    next: ["false-results", "dm-tests", "clinic"],
    actions: [ACTION.doctor, ACTION.falseResults],
  },
  {
    id: "photo",
    question: "Trợ lý quét màu nước từ ảnh như thế nào?",
    answer:
      "Bấm nút máy ảnh trong khung trò chuyện rồi chụp lòng bồn cầu, 30 giây đến 1 phút sau khi đi vệ sinh và trước khi xả. Trợ lý **tự quét vùng nước**, cân bằng màu theo sứ trắng, so với thang 5 mức và cho biết đường trong nước tiểu ở mức nào.\n- Chụp thêm ảnh trong cùng một lần thử: các ảnh được gộp lại để kết quả đồng nhất.\n- Ảnh được xử lý ngay trên máy của bạn, không tải lên máy chủ.\n- Đây là **mức ước lượng để tầm soát**, không phải chỉ số đường huyết. Nước đổi màu 3 ngày liên tiếp thì đến cơ sở y tế kiểm tra.",
    ask: ["chụp ảnh đọc màu nước", "gửi ảnh cho bạn xem được không", "quét màu nước bằng camera", "phân tích ảnh màu nước tiểu", "chụp hình bồn cầu để đọc kết quả", "đọc màu từ ảnh có chính xác không", "tải ảnh lên ở đâu", "chụp lại nhiều lần có đồng nhất không"],
    next: ["colors", "false-results", "privacy"],
    actions: [ACTION.falseResults],
  },
  {
    id: "diagnosis",
    question: "GlucoScent có thay thế xét nghiệm máu không?",
    answer:
      "Không. GlucoScent hỗ trợ tầm soát cảnh báo sớm ban đầu tại nhà, giúp bạn nhận biết dấu hiệu để chủ động thăm khám. Màu nước chỉ cho biết đường trong nước tiểu ở mức ước lượng, không cho biết chỉ số đường huyết. Kết luận về bệnh tiểu đường cần dựa trên xét nghiệm và chẩn đoán của bác sĩ tại cơ sở y tế.",
    ask: ["GlucoScent có chẩn đoán được bệnh không", "dùng GlucoScent rồi có cần xét nghiệm máu không", "có thay thế máy đo đường huyết không", "sản phẩm có đo được đường huyết không", "sản phẩm này có thay bác sĩ được không", "GlucoScent cho biết chỉ số đường huyết không", "sản phẩm có trị được tiểu đường không", "GlucoScent có chữa bệnh không"],
    next: ["compare", "dm-tests", "false-results"],
    actions: [ACTION.mechanism],
  },
  {
    id: "accuracy",
    question: "Làm sao để kết quả chính xác hơn?",
    answer:
      "Một vài lưu ý:\n- Vitamin C liều cao, aspirin: có thể cản phản ứng màu, dễ gây âm tính giả (không đổi màu dù có dấu hiệu).\n- Hạn chế thanh long đỏ, củ dền hoặc thực phẩm, đồ uống, thuốc nhuộm màu nước tiểu trước khi theo dõi vì có thể gây dương tính giả.\n- Quan sát 30 giây đến 1 phút sau khi đi vệ sinh, trước khi xả nước.\n- Bảo quản viên nén nơi khô ráo, thoáng mát, dưới 30 °C.",
    ask: ["cần tránh gì để kết quả chính xác", "vì sao tránh vitamin C liều cao", "uống vitamin C có ảnh hưởng kết quả không", "ăn thanh long đỏ có làm sai kết quả không", "củ dền ảnh hưởng màu nước không", "lưu ý khi sử dụng sản phẩm", "thực phẩm nào làm sai kết quả màu", "mẹo để đọc màu chính xác"],
    next: ["false-results", "timing", "cleaner"],
    actions: [ACTION.precautions],
  },
  {
    id: "false-results",
    question: "Khi nào kết quả có thể bị sai?",
    answer: `Có hai kiểu sai thường gặp:\n- **Dương tính giả** (nước xanh dù có thể không phải tiểu đường): ${titles(FALSE_POSITIVES)}.\n- **Âm tính giả** (nước trắng nhưng vẫn có thể có vấn đề): ${titles(FALSE_NEGATIVES)}.\nNếu nghi ngờ, hãy xả 2–3 lần cho nước trong rồi đọc lại. Muốn chắc chắn thì xét nghiệm máu.`,
    ask: ["kết quả có chính xác không", "độ chính xác của GlucoScent", "sản phẩm có đáng tin không", "âm tính giả là gì", "dương tính giả là gì", "kết quả màu có bị sai không", "tỉ lệ sai bao nhiêu", "vì sao nước xanh mà đường huyết bình thường", "nước trắng nhưng vẫn bị tiểu đường được không"],
    next: ["accuracy", "blue", "dm-tests"],
    actions: [ACTION.falseResults],
  },
  {
    id: "pregnancy",
    question: "Đang mang thai có dùng được GlucoScent không?",
    answer: `Được. ${PREGNANCY_GUIDE[0].text} Mẹ bầu chỉ cần hiểu kết quả theo cách riêng:\n${PREGNANCY_GUIDE.slice(1).map((g) => `- **${g.title}:** ${g.text}`).join("\n")}`,
    ask: ["mang thai dùng GlucoScent được không", "bà bầu dùng sản phẩm này được không", "đang có bầu dùng viên nén có an toàn không", "mẹ bầu đọc kết quả thế nào", "nước xanh khi mang thai", "có bầu nước chuyển xanh", "đang mang bầu dùng được không"],
    next: ["gdm", "colors", "when-doctor"],
    actions: [ACTION.pregnancy, ACTION.doctor],
  },
  {
    id: "cleaner",
    question: "Dùng chung với chất tẩy hoặc viên xanh khử mùi được không?",
    answer:
      "Không nên. Chất tẩy khác có thể làm sai phản ứng màu, còn viên xanh khử mùi nhuộm xanh sẵn nước nên không đọc được.\nNếu vừa cọ bồn cầu bằng chất tẩy, hãy xả 2–3 lần cho nước trong hẳn rồi mới đọc kết quả. Viên GlucoScent cũng giúp làm sạch bồn cầu sau mỗi lần xả.",
    ask: ["dùng chung với nước tẩy bồn cầu được không", "dùng chung viên xanh khử mùi", "vừa cọ bồn cầu có đọc được kết quả không", "chất tẩy rửa có ảnh hưởng không", "dùng nước lau bồn cầu cùng lúc", "vệ sinh bồn cầu khi dùng GlucoScent"],
    next: ["accuracy", "false-results", "toilet"],
    actions: [ACTION.falseResults],
  },
  {
    id: "when-doctor",
    question: "Khi nào cần đi khám hoặc gọi cấp cứu?",
    answer: `Nên đi khám hoặc xét nghiệm đường huyết khi:\n- Nước đổi màu 3 ngày liên tiếp, hoặc xanh dương đến xanh biển đậm dù chỉ một lần.\n- Khát nhiều, tiểu nhiều, mệt mỏi, nhìn mờ hoặc sụt cân không rõ lý do, kể cả khi nước trắng.\n- Đang mang thai và nước chuyển xanh.\n${EMERGENCY_TEXT}`,
    ask: ["khi nào phải đi bác sĩ", "khi nào cần gọi 115", "dấu hiệu nào cần đi khám ngay", "lúc nào nên đi khám", "trường hợp nào phải cấp cứu", "khi nào tiểu đường cần nhập viện"],
    next: ["clinic", "dm-tests", "dka"],
    actions: [ACTION.doctor],
  },
  {
    id: "after-order",
    question: "Đặt trước xong thì sao?",
    answer:
      "Bạn nhận ngay một mã đơn (dạng GS-XXXXXX). Đội ngũ GlucoScent sẽ gọi hoặc nhắn Zalo theo số bạn để lại để xác nhận đơn, phí giao và thời gian giao. Website không thu tiền trực tuyến nên bạn chưa phải thanh toán gì khi đặt trước.",
    ask: ["sau khi đăng ký thì sao", "bao giờ nhận được hàng", "khi nào giao hàng", "phí ship bao nhiêu", "giao hàng mất mấy ngày", "thanh toán thế nào", "có trả tiền trước không", "hủy đơn thế nào", "kiểm tra đơn hàng của mình", "mã đơn dùng để làm gì", "có thanh toán khi nhận hàng không", "đổi trả hàng thế nào", "đặt hàng xong bao lâu có"],
    next: ["contact", "price", "privacy"],
    actions: [ACTION.order],
  },
  {
    id: "license",
    question: "GlucoScent đã được Bộ Y tế cấp phép chưa?",
    answer:
      "Mình chưa có thông tin về giấy phép lưu hành hay số công bố của GlucoScent, nên không dám khẳng định. Bạn hãy hỏi trực tiếp đội ngũ GlucoScent và xem thông tin trên bao bì trước khi dùng.\nDù thế nào, sản phẩm chỉ giúp **tầm soát cảnh báo sớm ban đầu**, không thay thế xét nghiệm hay chẩn đoán của bác sĩ.",
    ask: ["sản phẩm có được bộ y tế cấp phép chưa", "có giấy phép lưu hành không", "GlucoScent có kiểm định chưa", "có giấy chứng nhận không", "đã công bố sản phẩm chưa", "sản phẩm này có hợp pháp không"],
    next: ["contact", "about", "diagnosis"],
    actions: [ACTION.contact],
  },
  {
    id: "period-result",
    question: "Đang có kinh nguyệt thì đọc màu được không?",
    answer:
      "Nên đợi **hết kỳ kinh** rồi hãy đọc, vì máu lẫn trong nước làm lệch màu và dễ đọc sai. Nếu cần theo dõi trong những ngày này, bạn đo đường huyết bằng máy hoặc đi xét nghiệm nhé.",
    ask: ["đang có kinh nguyệt thì kết quả có đúng không", "đang tới tháng đọc màu nước có đúng không", "đến tháng thì đọc màu được không", "tới tháng có dùng được không", "ngày đèn đỏ đọc màu nước có sai không", "có kinh nguyệt nước đổi màu"],
    next: ["false-results", "timing"],
  },
  {
    id: "privacy",
    question: "Ảnh và thông tin của mình có được bảo mật không?",
    answer:
      "Ảnh đọc màu chỉ được xử lý trên máy của bạn, không tải lên máy chủ. Thông tin đặt trước được lưu trong kho riêng tư, chỉ người phụ trách đơn hàng của GlucoScent xem được và chỉ dùng để xác nhận, giao hàng, nhắc lịch.",
    ask: ["thông tin của mình có bị lộ không", "ảnh chụp có bị lưu lại không", "dữ liệu lưu ở đâu", "ai xem được thông tin của tôi", "có bán thông tin khách hàng không", "trò chuyện có bị lưu không"],
    next: ["photo", "after-order", "contact"],
    actions: [ACTION.privacy],
  },
  {
    id: "price",
    question: "Giá bao nhiêu và đặt mua ở đâu?",
    answer:
      "Mỗi viên GlucoScent có giá khoảng 80.000đ và dùng được lên tới 500 lần xả — chỉ khoảng 160đ cho mỗi lần xả. Có 3 gói: 1 viên (80.000đ), 3 viên (240.000đ) và 6 viên (480.000đ). Bạn có thể đặt trước ngay tại mục “Đăng ký mua” trên trang này và chọn nhận nhắc lịch thay viên qua Zalo OA.",
    ask: ["giá bao nhiêu", "bao nhiêu tiền một viên", "mua ở đâu", "đặt mua thế nào", "chi phí một lần xả", "giá gói 3 viên", "giá gói 6 viên", "giá gói 3 tháng", "có những gói nào", "có bán ở nhà thuốc không", "mua GlucoScent ở đâu", "có khuyến mãi không", "đăng ký mua sản phẩm", "sản phẩm có đắt không", "mắc không"],
    next: ["after-order", "duration", "multi-toilet"],
    actions: [ACTION.order],
  },
  {
    id: "toilet",
    question: "Dùng được cho loại bồn cầu nào?",
    answer:
      "GlucoScent dùng cho bồn cầu có két nước mở được nắp để thả viên nén vào góc két. Viên nén không cần lắp đặt và không chạm vào cơ cấu xả.",
    ask: ["dùng được cho bồn cầu nào", "két nước âm tường có dùng được không", "bồn cầu bệt dùng được không", "có cần lắp đặt không", "bồn cầu thông minh dùng được không", "bồn cầu cảm ứng dùng được không", "có làm hỏng két nước không", "bồn cầu xổm dùng được không", "viên nén có làm tắc bồn cầu không"],
    next: ["how-to", "multi-toilet", "cleaner"],
    faq: true,
    actions: [ACTION.guide],
  },
  {
    id: "family",
    question: "Cả gia đình dùng chung được không?",
    answer:
      "Được. Viên nén hoạt động sau mỗi lần xả nên cả gia đình dùng chung một bồn cầu đều có thể quan sát màu sau mỗi lần đi vệ sinh. Hãy xả nước sau khi quan sát để lần sử dụng tiếp theo cho kết quả riêng.",
    ask: ["cả nhà dùng chung một viên được không", "nhiều người dùng chung bồn cầu thì đọc sao", "làm sao biết kết quả của ai", "ông bà dùng được không", "dùng cho người già được không", "mấy người dùng chung một viên"],
    next: ["duration", "multi-toilet", "timing"],
    faq: true,
    actions: [ACTION.guide],
  },
  {
    id: "safety",
    question: "Cần lưu ý gì về an toàn khi bảo quản?",
    answer:
      "Viên nén chỉ để trong két nước, **không được ăn hay uống**.\n- Để nơi khô ráo, thoáng mát, dưới 30 °C, tránh nắng, xa tầm tay trẻ em và vật nuôi; thả xong thì đậy nắp két nước.\n- Hạn sử dụng in ở mặt sau hộp. Viên bị ẩm hoặc hết hạn thì thay viên mới, vì màu có thể không còn đúng.\n- Chạm tay vào viên thì rửa lại bằng xà phòng. Da dễ kích ứng nên đeo găng.\n- **Lỡ nuốt viên: đi khám ngay**, mang theo vỏ hộp. Dính vào mắt thì rửa ngay với nhiều nước sạch.\n- Không dùng cùng chất tẩy khác.\nThông tin thành phần được ghi đầy đủ trên bao bì sản phẩm.",
    ask: ["viên nén có độc không", "có an toàn cho trẻ em không", "bảo quản viên nén thế nào", "chó mèo uống nước bồn cầu có sao không", "có hại cho da không", "để viên nén ở đâu", "trẻ nuốt phải viên nén thì sao", "viên nén có mùi không", "hạn sử dụng ghi ở đâu", "viên bị ẩm hoặc hết hạn có dùng được không"],
    next: ["ingredients", "environment", "how-to"],
    actions: [ACTION.precautions],
  },
  {
    id: "environment",
    question: "Sản phẩm có thân thiện với môi trường không?",
    answer:
      "Có. Viên nén tự tiêu sinh học khi dùng hết và không tạo ra rác thải y tế như que thử hay kim chích (Zero Medical Waste).",
    ask: ["có thân thiện môi trường không", "viên nén có phân hủy không", "có ảnh hưởng hầm cầu không", "rác thải y tế", "sản phẩm có bền vững không", "zero medical waste là gì"],
    next: ["safety", "duration", "what"],
    actions: [ACTION.lifecycle],
  },
  {
    id: "zalo",
    question: "Nhắc lịch qua Zalo OA hoạt động thế nào?",
    answer:
      "Bạn không cần cài thêm ứng dụng nào. Khi đăng ký và chọn nhận nhắc lịch, Zalo OA của GlucoScent sẽ nhắc bạn thay viên mới kịp thời để việc theo dõi không bị gián đoạn, kèm hướng dẫn đọc màu nhanh khi cần.",
    ask: ["nhắc lịch qua zalo là gì", "nhận nhắc thay viên thế nào", "zalo oa của glucoscent", "có nhắc khi hết viên không", "tắt nhắc lịch zalo", "tải app GlucoScent ở đâu", "kết nối app thế nào"],
    next: ["duration", "after-order", "price"],
    actions: [ACTION.reminder],
  },
  {
    id: "timing",
    question: "Đi vệ sinh xong bao lâu thì đọc màu?",
    answer:
      "Đợi **30 giây đến 1 phút** sau khi đi vệ sinh rồi xem màu nước, **trước khi xả**. Đọc quá sớm hoặc xả ngay thì màu chưa kịp hiện rõ. Xem xong hãy xả nước để lần sau cho kết quả riêng.\nViên mới thả thì đợi 10 phút, xả một lần rồi mới bắt đầu dùng.",
    ask: ["bao lâu thì nước đổi màu", "đợi mấy giây để xem kết quả", "đọc kết quả khi nào", "nên xem màu lúc nào", "có cần đọc vào buổi sáng không", "đợi 30 giây hay 1 phút", "thả viên xong bao lâu dùng được"],
    next: ["colors", "accuracy", "photo"],
    actions: [ACTION.guide],
  },
  {
    id: "size",
    question: "Viên nén to cỡ nào, nặng bao nhiêu?",
    answer: `Viên màu trắng, hình trụ rỗng lõi:\n- Đường kính ngoài **${TABLET_SPEC.outerDiameterMm} mm**, lõi rỗng ${TABLET_SPEC.innerDiameterMm} mm.\n- Cao **${TABLET_SPEC.heightMm} mm**, nặng khoảng ${TABLET_SPEC.weightG} g.\n- Vỏ hộp 65 × 65 × 40 mm.\nLõi rỗng giúp nước đi qua cả bên trong lẫn bên ngoài, nên viên tan đều qua từng lần xả.`,
    ask: ["kích thước viên nén", "viên nén bao nhiêu gam", "đường kính viên nén", "viên to hay nhỏ", "sao viên lại rỗng ở giữa", "hình dạng viên nén", "thông số viên nén"],
    next: ["duration", "toilet", "how-to"],
    actions: [ACTION.model],
  },
  {
    id: "compare",
    question: "GlucoScent khác máy đo đường huyết và que thử thế nào?",
    answer:
      "- **Máy đo đường huyết:** chích máu đầu ngón tay, cho **con số** tại thời điểm đo. Cần cho người đang điều trị.\n- **Que thử nước tiểu:** phải hứng hoặc nhúng nước tiểu, mỗi lần một que.\n- **GlucoScent:** không chích máu, không thao tác, chỉ nhìn màu nước mỗi ngày. Cho biết **dấu hiệu** đường trong nước tiểu, không cho chỉ số.\nVì vậy GlucoScent hợp để tầm soát sớm hằng ngày. Khi thấy xanh lặp lại hoặc có triệu chứng thì đo đường huyết hoặc xét nghiệm máu.",
    ask: ["so sánh GlucoScent với máy đo đường huyết", "khác gì que thử nước tiểu", "dùng GlucoScent hay máy đo tốt hơn", "ưu điểm so với que thử", "tại sao nên dùng GlucoScent thay vì máy đo", "điểm khác biệt của sản phẩm"],
    next: ["diagnosis", "meter", "price"],
    faq: true,
    actions: [ACTION.mechanism],
  },
  {
    id: "already",
    question: "Người đã bị tiểu đường dùng GlucoScent được không?",
    answer:
      "Tùy thuốc đang uống.\n- **Đang uống thuốc nhóm SGLT2** (dapagliflozin, empagliflozin…): **không dùng** GlucoScent, vì thuốc tự thải đường qua nước tiểu nên nước xanh dù đường huyết ổn. Chưa rõ thuốc của mình thuộc nhóm nào thì hỏi bác sĩ hoặc dược sĩ.\n- **Không uống nhóm này:** dùng được để quan sát thêm, nhưng không thay máy đo đường huyết và không dùng để tự chỉnh thuốc.\nGlucoScent hợp nhất với người chưa được chẩn đoán trong gia đình.",
    ask: ["đang bị tiểu đường có dùng được GlucoScent không", "người đã bị tiểu đường có dùng viên này không", "đang uống thuốc tiểu đường dùng GlucoScent được không", "viên này có dùng để theo dõi tiểu đường không", "có dùng được cho người đã bị tiểu đường không"],
    next: ["false-results", "meter", "family"],
    faq: true,
    actions: [ACTION.precautions],
  },
  {
    id: "multi-toilet",
    question: "Nhà có nhiều phòng vệ sinh thì cần mấy viên?",
    answer:
      "Mỗi bồn cầu cần **một viên riêng** trong két nước, nhà 2 phòng vệ sinh thì cần 2 viên cùng lúc. Nếu chỉ muốn theo dõi một người, bạn thả ở phòng vệ sinh người đó hay dùng nhất là đủ.\nKhi đặt trước, hãy ghi số bồn cầu vào ô ghi chú để đội ngũ tư vấn đúng số viên.",
    ask: ["nhà 2 toilet cần mấy viên", "nhà nhiều bồn cầu thì sao", "mỗi bồn cầu một viên à", "nhà có 3 phòng tắm mua mấy viên", "thả 2 viên cùng lúc được không"],
    next: ["duration", "price", "family"],
    faq: true,
    actions: [ACTION.order],
  },
  {
    id: "ingredients",
    question: "Thành phần của viên nén là gì?",
    answer:
      "Thông tin thành phần được ghi đầy đủ trên bao bì sản phẩm. Về cách hoạt động, bạn có thể hình dung đơn giản: mỗi lần xả, nước để lại một lớp enzym phủ lòng bồn cầu; khi nước tiểu có dấu hiệu chứa đường, nước tự chuyển sang xanh.\nViên nén chỉ nằm trong két nước, không uống và không bôi lên da. Hãy để xa tầm tay trẻ em.",
    ask: ["viên nén làm từ gì", "thành phần gồm những gì", "có hóa chất gì trong viên", "dùng enzyme gì", "công thức của viên nén", "nguyên liệu sản xuất", "viên nén được làm thế nào", "quy trình sản xuất viên nén"],
    next: ["safety", "what", "environment"],
    actions: [ACTION.mechanism],
  },
  {
    id: "about",
    question: "GlucoScent do ai phát triển, có thành tích gì?",
    answer:
      "GlucoScent do đội ngũ GlucoScent phát triển, với sự đồng hành và ươm tạo của Trung tâm FIIS (ĐH Ngoại thương), Vườn ươm APEC và CTCP Dược phẩm Huy Hoàng.\nThành tích năm 2026:\n- Finalist Track 3 MedTech & Digital Health, Vinmec Innovation Challenge (VAMIM 2026).\n- Judges' Special Award, Tokyo Global Innovation Challenge (TGIC 2026).\n- Top 100 TECHFEST Việt Nam, Á Quân CYE Junior Vietnam, Top 5 Social Innovation Launch.",
    ask: ["ai làm ra GlucoScent", "công ty nào sản xuất GlucoScent", "giải thưởng của GlucoScent", "GlucoScent có uy tín không", "đối tác của GlucoScent", "đội ngũ sáng lập", "GlucoScent của nước nào", "sản phẩm đã đoạt giải gì"],
    next: ["what", "contact", "price"],
    actions: [ACTION.awards],
  },
  {
    id: "contact",
    question: "Liên hệ GlucoScent bằng cách nào?",
    answer:
      "Bạn để lại số điện thoại (Zalo) ở mục **Đăng ký mua** và ghi điều cần hỏi vào ô ghi chú, đội ngũ GlucoScent sẽ gọi hoặc nhắn lại. Mình chưa có số tổng đài chính thức để cung cấp, nên bạn hãy cẩn thận với các số lạ tự nhận là GlucoScent.",
    ask: ["số điện thoại hotline", "liên hệ tư vấn", "gặp nhân viên tư vấn", "cho mình gặp người thật", "địa chỉ công ty ở đâu", "email liên hệ", "fanpage facebook GlucoScent", "muốn hợp tác làm đại lý", "khiếu nại sản phẩm", "viên bị vỡ có đổi được không", "hàng lỗi có đổi trả không", "nhận hàng bị bể thì làm sao"],
    next: ["after-order", "price", "about"],
    actions: [ACTION.contact],
  },
];

/** Toàn bộ kho kiến thức: sản phẩm + sức khỏe. */
export const LIBRARY: KnowledgeEntry[] = [
  ...KNOWLEDGE,
  ...HEALTH.map(({ sources, doctor, ...entry }) => ({ ...entry, topic: "health" as const, sources: sources.map((id) => SOURCES[id]), actions: doctor ? [ACTION.doctor] : undefined })),
];

const BY_ID = new Map(LIBRARY.map((e) => [e.id, e]));
export const entryById = (id: string) => BY_ID.get(id);
export const questionsOf = (ids: readonly string[]) => ids.flatMap((id) => BY_ID.get(id)?.question ?? []);

/** Tìm các mục khớp nhất với câu hỏi, kèm điểm 0–1. */
export const findEntries = createSearch(LIBRARY.map((entry) => ({ ...entry, ask: [...entry.ask, ...(PHRASES[entry.id] ?? [])] })));
