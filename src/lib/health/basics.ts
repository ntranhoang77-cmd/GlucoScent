import type { HealthEntry } from "./types";

/** Hiểu bệnh, dấu hiệu, xét nghiệm và điều trị. */
export const BASICS: HealthEntry[] = [
  {
    id: "dm-what",
    anchor: true,
    question: "Tiểu đường là bệnh gì?",
    answer:
      "Tiểu đường (đái tháo đường) là bệnh mạn tính khiến đường trong máu cao kéo dài. Nguyên nhân là tuyến tụy không tạo đủ insulin, hoặc cơ thể dùng insulin không hiệu quả. Có thể hình dung insulin là chiếc chìa khóa đưa đường từ máu vào tế bào để tạo năng lượng.\n- Ba dạng thường gặp: type 1, type 2 và tiểu đường thai kỳ.\n- Đường huyết cao lâu ngày làm hại tim, mạch máu, mắt, thận và thần kinh.\n- Phát hiện sớm và kiểm soát tốt giúp phòng hoặc làm chậm các biến chứng này.",
    ask: ["tiểu đường là gì", "đái tháo đường là gì", "bệnh tiểu đường là như thế nào", "giải thích bệnh tiểu đường", "hiểu về tiểu đường", "tiểu đường"],
    sources: ["who", "type2"],
    next: ["dm-types", "dm-symptoms", "self-check"],
  },
  {
    id: "dm-types",
    anchor: true,
    question: "Type 1 và type 2 khác nhau thế nào?",
    answer:
      "Khác nhau chủ yếu ở nguyên nhân:\n- **Type 1:** hệ miễn dịch tấn công nhầm tế bào tạo insulin. Dấu hiệu thường đến nhanh trong vài tuần đến vài tháng. Người bệnh cần insulin mỗi ngày và hiện chưa có cách phòng.\n- **Type 2:** cơ thể kháng insulin rồi thiếu insulin dần. Đây là dạng phổ biến nhất (hơn 95% số ca, theo WHO), thường âm thầm nhiều năm và phòng hoặc làm chậm được bằng lối sống.\n- **Thai kỳ:** xuất hiện khi mang thai, thường hết sau sinh nhưng làm tăng nguy cơ type 2 về sau.",
    ask: ["phân biệt type 1 và type 2", "tiểu đường có mấy loại", "có bao nhiêu loại tiểu đường", "các loại tiểu đường", "type 1 khác type 2 chỗ nào", "type 1 hay type 2 nặng hơn", "type 1 hay type 2 nguy hiểm hơn", "loại nào nguy hiểm hơn"],
    sources: ["who", "symptoms", "risk"],
    next: ["dm-type1", "dm-type2", "gdm"],
  },
  {
    id: "dm-type1",
    question: "Tiểu đường type 1 là gì?",
    answer:
      "Type 1 là dạng do hệ miễn dịch tấn công nhầm các tế bào tạo insulin ở tuyến tụy, nên cơ thể gần như không còn insulin.\n- Tuổi nào cũng có thể mắc, hay gặp ở trẻ em và người trẻ. Ở người lớn chiếm khoảng 5–10% số ca được chẩn đoán.\n- Không phải do ăn nhiều đường hay lối sống, và hiện chưa có cách phòng.\n- Người bệnh cần insulin mỗi ngày để sống khỏe.\n- Khát nhiều, tiểu nhiều, sụt cân nhanh: hãy đi khám ngay, vì type 1 có thể trở nặng trong vài tuần.",
    ask: ["type 1 là gì", "type 1 có chữa được không", "type 1 có phòng được không", "nguyên nhân type 1", "tiểu đường tự miễn", "type 1 sống được bao lâu"],
    sources: ["type1", "risk", "symptoms"],
    next: ["insulin", "children", "dka"],
    doctor: true,
  },
  {
    id: "dm-type2",
    question: "Tiểu đường type 2 là gì?",
    answer:
      "Type 2 là dạng phổ biến nhất: cơ thể không đáp ứng tốt với insulin (kháng insulin), tuyến tụy phải làm việc quá sức rồi dần không đủ insulin.\n- Thường tiến triển âm thầm nhiều năm. Nhiều người không có dấu hiệu gì cho tới khi đi xét nghiệm.\n- Nguy cơ tăng khi thừa cân, ít vận động, từ 45 tuổi trở lên hoặc có người thân mắc bệnh.\n- Kiểm soát bằng ăn uống, vận động, cân nặng và thuốc khi cần.\n- Có thể phòng hoặc làm chậm bằng lối sống lành mạnh.",
    ask: ["type 2 là gì", "tiểu đường tuýp 2 có nguy hiểm không", "type 2 có nặng không"],
    sources: ["type2", "risk"],
    next: ["treatment", "food", "cure"],
  },
  {
    id: "dm-symptoms",
    question: "Dấu hiệu của bệnh tiểu đường là gì?",
    answer:
      "Các dấu hiệu thường gặp:\n- Khát nhiều, đi tiểu nhiều (nhất là ban đêm).\n- Đói nhiều, sụt cân không rõ lý do, mệt mỏi.\n- Nhìn mờ, tê hoặc châm chích tay chân.\n- Da khô, vết thương lâu lành, hay bị nhiễm trùng.\nType 2 có thể **không có dấu hiệu gì trong nhiều năm**, nên người có nguy cơ vẫn cần xét nghiệm dù thấy khỏe. Nếu có vài dấu hiệu trên, hãy xét nghiệm đường huyết sớm.",
    ask: ["triệu chứng tiểu đường", "triệu chứng bệnh tiểu đường giai đoạn đầu", "dấu hiệu nhận biết sớm tiểu đường", "làm sao nhận biết bị tiểu đường", "bị tiểu đường có biểu hiện gì", "người bị tiểu đường thường thấy thế nào", "dấu hiệu tiểu đường type 2", "tiểu đường nhẹ có triệu chứng không"],
    sources: ["symptoms", "causes"],
    next: ["self-check", "night-urine", "dm-tests"],
    doctor: true,
  },
  {
    id: "self-check",
    question: "Làm sao biết mình có bị tiểu đường không?",
    answer:
      "Cách duy nhất để biết chắc là **xét nghiệm máu** (đường huyết lúc đói hoặc HbA1c). Mình không thể kết luận qua trò chuyện hay qua màu nước.\nBạn nên xét nghiệm sớm nếu:\n- Khát nhiều, tiểu nhiều, sụt cân, mệt mỏi hoặc nhìn mờ.\n- Nước GlucoScent chuyển xanh lặp lại.\n- Có nguy cơ: từ 45 tuổi, thừa cân, ít vận động, người thân mắc bệnh, từng bị tiểu đường thai kỳ.\nBạn có thể kể thêm dấu hiệu hoặc gửi chỉ số đã đo, mình sẽ giải thích ý nghĩa.",
    ask: ["tôi có bị tiểu đường không", "mình có bị tiểu đường không", "mình nghi bị tiểu đường", "có phải mình bị tiểu đường rồi không", "cách tự kiểm tra tiểu đường tại nhà", "làm sao để biết mắc tiểu đường", "chẩn đoán giúp mình với", "nghi ngờ mắc bệnh tiểu đường", "làm thế nào để biết mình bị tiểu đường"],
    sources: ["tests", "risk"],
    next: ["dm-tests", "dm-risk", "clinic"],
    doctor: true,
  },
  {
    id: "dm-cause",
    anchor: true,
    question: "Nguyên nhân gây tiểu đường là gì?",
    answer:
      "Tùy dạng bệnh:\n- **Type 1:** phản ứng tự miễn làm hỏng tế bào tạo insulin. Gen và môi trường có thể góp phần.\n- **Type 2:** kháng insulin do nhiều yếu tố cộng lại: thừa cân (nhất là mỡ bụng), ít vận động, tuổi tác, di truyền.\n- **Thai kỳ:** thay đổi nội tiết khi mang thai làm insulin kém hiệu quả hơn.\n- **Nguyên nhân khác:** bệnh tuyến tụy, bệnh nội tiết hoặc dùng một số thuốc như thuốc kháng viêm corticoid kéo dài.",
    ask: ["tại sao bị tiểu đường", "vì sao mắc bệnh tiểu đường", "do đâu mà bị tiểu đường", "cái gì gây ra tiểu đường", "nguyên nhân bệnh tiểu đường type 2", "kháng insulin là gì", "đề kháng insulin", "thuốc nào làm tăng đường huyết"],
    sources: ["causes", "risk"],
    next: ["dm-risk", "sugar-myth", "hereditary"],
  },
  {
    id: "dm-risk",
    anchor: true,
    question: "Ai có nguy cơ mắc tiểu đường?",
    answer:
      "Nguy cơ type 2 cao hơn nếu bạn:\n- Thừa cân, nhất là mỡ bụng (người châu Á nên để ý từ BMI 23).\n- Từ 45 tuổi trở lên, dù ngày càng nhiều người trẻ mắc.\n- Có cha mẹ hoặc anh chị em ruột bị type 2.\n- Vận động dưới 3 lần mỗi tuần, hút thuốc, ngủ ít.\n- Đang có tiền tiểu đường, từng bị tiểu đường thai kỳ hoặc sinh con trên 4 kg.\nCó từ một yếu tố trở lên thì nên hỏi bác sĩ về xét nghiệm tầm soát.",
    ask: ["yếu tố nguy cơ tiểu đường", "những ai dễ bị tiểu đường", "đối tượng nào dễ mắc tiểu đường", "nguy cơ tiểu đường của mình có cao không", "bao nhiêu tuổi thì dễ bị tiểu đường", "người trẻ có bị tiểu đường không", "tuổi nào hay bị tiểu đường", "mấy tuổi có thể bị tiểu đường"],
    sources: ["risk", "smoking"],
    next: ["screening", "prevention", "bmi"],
  },
  {
    id: "screening",
    question: "Ai nên xét nghiệm tầm soát, bao lâu một lần?",
    answer:
      "Bạn nên hỏi bác sĩ về xét nghiệm tầm soát nếu:\n- Từ 45 tuổi trở lên.\n- Trẻ hơn nhưng thừa cân (BMI từ 23) và có thêm yếu tố nguy cơ như người thân mắc bệnh, cao huyết áp, mỡ máu, ít vận động.\n- Từng bị tiểu đường thai kỳ, hoặc có dấu hiệu nghi ngờ (khi đó xét nghiệm ngay, bất kể tuổi).\nKết quả bình thường thì thường kiểm tra lại sau 1–3 năm; có tiền tiểu đường thì sớm hơn, theo hẹn của bác sĩ.",
    ask: ["khi nào nên xét nghiệm tiểu đường", "bao lâu nên kiểm tra đường huyết một lần", "bao nhiêu tuổi nên tầm soát tiểu đường", "có cần đi tầm soát tiểu đường không", "không có triệu chứng có cần xét nghiệm không", "khám sức khỏe định kỳ tiểu đường"],
    sources: ["risk", "tests"],
    next: ["dm-tests", "fasting-test", "clinic"],
  },
  {
    id: "dm-tests",
    question: "Chỉ số bao nhiêu thì bị tiểu đường?",
    answer:
      "Ngưỡng thường dùng cho người không mang thai:\n- **HbA1c:** dưới 5,7% là bình thường; 5,7–6,4% là tiền tiểu đường; từ 6,5% là ngưỡng tiểu đường.\n- **Đường huyết lúc đói:** dưới 100 mg/dL (5,6 mmol/L) là bình thường; 100–125 (5,6–6,9) là tiền tiểu đường; từ 126 (7,0) là ngưỡng tiểu đường.\n- **2 giờ sau uống 75 g đường:** dưới 140 (7,8); 140–199 (7,8–11,0); từ 200 (11,1).\n- **Đo bất kỳ lúc nào:** từ 200 mg/dL (11,1 mmol/L) kèm triệu chứng rõ.\nBác sĩ mới là người kết luận, và thường cần hai kết quả bất thường. Bạn gửi chỉ số của mình, mình giải thích giúp.",
    ask: ["chỉ số đường huyết bao nhiêu là tiểu đường", "đường huyết bao nhiêu là cao", "tiêu chuẩn chẩn đoán tiểu đường", "bảng chỉ số đường huyết", "ngưỡng chẩn đoán tiểu đường", "xét nghiệm gì để biết tiểu đường", "các loại xét nghiệm tiểu đường", "nghiệm pháp dung nạp đường là gì", "đường huyết lúc đói bao nhiêu là bị bệnh", "chẩn đoán tiểu đường như thế nào"],
    sources: ["tests", "testsNiddk"],
    next: ["a1c", "targets", "fasting-test"],
  },
  {
    id: "a1c",
    question: "HbA1c là gì?",
    answer:
      "HbA1c cho biết **đường huyết trung bình khoảng 3 tháng gần nhất**, nên không bị ảnh hưởng bởi một bữa ăn hay một ngày cụ thể và không cần nhịn ăn.\n- Dưới 5,7%: bình thường. 5,7–6,4%: tiền tiểu đường. Từ 6,5%: ngưỡng tiểu đường.\n- Người đang điều trị thường đặt mục tiêu dưới 7%, nhưng bác sĩ có thể chọn mức khác cho từng người.\n- Thiếu máu, mất máu, bệnh thận hoặc mang thai có thể làm kết quả lệch.\nNên xét nghiệm ít nhất 2 lần mỗi năm nếu bạn đã có tiểu đường.",
    ask: ["chỉ số hba1c là gì", "xét nghiệm hba1c để làm gì", "hba1c bao nhiêu là bình thường", "hba1c bao nhiêu là tốt", "hba1c cho người tiểu đường", "bao lâu xét nghiệm hba1c một lần", "hba1c có chính xác không"],
    sources: ["a1c", "tests"],
    next: ["dm-tests", "targets", "fasting-test"],
  },
  {
    id: "fasting-test",
    question: "Xét nghiệm tiểu đường có cần nhịn ăn không?",
    answer:
      "Tùy loại xét nghiệm:\n- **Đường huyết lúc đói** và **nghiệm pháp dung nạp đường:** nhịn ăn ít nhất 8 giờ, chỉ uống nước lọc. Nên làm vào buổi sáng.\n- **HbA1c** và **đường huyết bất kỳ:** không cần nhịn ăn, làm lúc nào cũng được.\nNếu bạn đang uống thuốc hoặc tiêm insulin, hãy hỏi trước nơi xét nghiệm để tránh bị hạ đường huyết khi nhịn ăn.",
    ask: ["trước khi xét nghiệm đường huyết có được ăn không", "nhịn ăn mấy tiếng trước khi xét nghiệm", "đi thử máu tiểu đường có phải nhịn đói không", "xét nghiệm hba1c có cần nhịn ăn không", "uống nước trước khi xét nghiệm được không"],
    sources: ["testsNiddk", "a1c"],
    next: ["dm-tests", "a1c", "clinic"],
  },
  {
    id: "targets",
    question: "Đường huyết bao nhiêu là bình thường?",
    answer:
      "- **Người chưa có tiểu đường:** lúc đói dưới 100 mg/dL (5,6 mmol/L).\n- **Người đang điều trị**, mục tiêu thường gặp: trước ăn 80–130 mg/dL (4,4–7,2 mmol/L); 2 giờ sau khi bắt đầu ăn dưới 180 mg/dL (10 mmol/L).\n- **Dưới 70 mg/dL (3,9 mmol/L)** là hạ đường huyết, cần xử trí ngay.\nMục tiêu có thể khác theo tuổi, bệnh kèm theo và thai kỳ, nên hãy theo mức bác sĩ đặt cho bạn.",
    ask: ["đường huyết bình thường là bao nhiêu", "chỉ số đường huyết an toàn", "đường huyết sau ăn bao nhiêu là bình thường", "đường huyết sau ăn 2 tiếng", "mục tiêu đường huyết cho người tiểu đường", "người tiểu đường đường huyết bao nhiêu là ổn", "đường huyết lúc đói bình thường", "đường huyết trước khi ngủ"],
    sources: ["targets", "tests"],
    next: ["dm-tests", "meter", "low-sugar"],
  },
  {
    id: "meter",
    question: "Đo đường huyết tại nhà thế nào cho đúng?",
    answer:
      "- Rửa tay bằng xà phòng và nước ấm, **lau thật khô** (tay dính đường làm kết quả sai).\n- Chuẩn bị máy và que thử còn hạn, đậy kín hộp que ngay sau khi lấy.\n- Chích đầu ngón tay, cho giọt máu nhỏ chạm vào que, đợi kết quả vài giây.\n- Ghi lại chỉ số, giờ đo và bữa ăn gần nhất.\n- Không dùng chung kim chích hay máy đo với người khác.\nNên đo lúc nào, mấy lần mỗi ngày tùy thuốc bạn dùng, hãy hỏi bác sĩ. Các thời điểm hay đo: lúc đói buổi sáng, trước ăn, 2 giờ sau ăn, trước khi ngủ.",
    ask: ["cách đo đường huyết", "cách dùng máy đo đường huyết", "đo đường huyết khi nào", "đo đường huyết mấy lần một ngày", "nên đo đường huyết vào lúc nào", "máy đo tại nhà có chính xác không", "đo hai lần ra kết quả khác nhau", "mua máy đo đường huyết loại nào"],
    sources: ["monitor"],
    next: ["targets", "dawn", "low-sugar"],
  },
  {
    id: "dawn",
    question: "Vì sao đường huyết buổi sáng lại cao?",
    answer:
      "Sáng sớm, cơ thể tiết nhiều nội tiết tố để chuẩn bị thức dậy, làm đường huyết tăng dù bạn chưa ăn gì. Đây gọi là **hiện tượng bình minh**, hay gặp ở người tiểu đường.\nCác lý do khác: ăn tối muộn hoặc nhiều chất bột đường, ngủ ít, thuốc buổi tối chưa đủ tác dụng.\nBạn hãy ghi lại chỉ số trước khi ngủ và khi thức dậy trong vài ngày rồi đưa bác sĩ xem. Đừng tự tăng thuốc hay bỏ bữa tối.",
    ask: ["sáng ngủ dậy đường huyết cao", "chưa ăn gì mà đường huyết cao", "hiện tượng bình minh", "đường huyết lúc đói cao hơn sau ăn", "tối thấp mà sáng lại cao"],
    sources: ["spikes"],
    next: ["targets", "sleep-stress", "high-sugar"],
  },
  {
    id: "clinic",
    question: "Khám tiểu đường ở đâu, khoa nào?",
    answer:
      "Bạn đăng ký **khoa Nội tiết** (hoặc Nội tiết – Đái tháo đường). Nơi chưa có khoa này thì khám **Nội tổng quát**; bác sĩ sẽ cho xét nghiệm máu ban đầu.\nNên mang theo:\n- Kết quả xét nghiệm cũ, tên thuốc đang dùng.\n- Ghi chép dấu hiệu, chỉ số tự đo, mức màu nước và ngày giờ đọc.\n- Thẻ bảo hiểm y tế.\nChi phí khác nhau ở mỗi nơi, bạn nên gọi hỏi trước. Nếu định xét nghiệm lúc đói, hãy đi buổi sáng và nhịn ăn ít nhất 8 giờ.",
    ask: ["khám tiểu đường ở bệnh viện nào", "tiểu đường khám khoa gì", "xét nghiệm tiểu đường ở đâu", "đi khám tiểu đường cần chuẩn bị gì", "xét nghiệm tiểu đường bao nhiêu tiền", "chi phí khám tiểu đường", "bác sĩ nào chữa tiểu đường", "đi khám cần mang theo gì"],
    sources: ["testsNiddk"],
    next: ["fasting-test", "dm-tests", "checkup"],
  },
  {
    id: "prediabetes",
    question: "Tiền tiểu đường là gì, có trở lại bình thường được không?",
    answer:
      "Tiền tiểu đường là khi đường huyết cao hơn bình thường nhưng chưa tới ngưỡng tiểu đường (HbA1c 5,7–6,4% hoặc lúc đói 100–125 mg/dL). Đây là lúc **đảo ngược dễ nhất**:\n- Giảm 5–7% cân nặng nếu đang thừa cân.\n- Vận động ít nhất 150 phút mỗi tuần, ví dụ đi bộ nhanh.\n- Ăn nhiều rau, bớt nước ngọt và chất bột đường.\nTrong nghiên cứu lớn tại Mỹ, cách này giảm **58%** nguy cơ thành type 2 (71% ở người từ 60 tuổi). Bạn nhớ xét nghiệm lại theo hẹn.",
    ask: ["tiền đái tháo đường là gì", "tiền tiểu đường có nguy hiểm không", "tiền tiểu đường có chữa được không", "tiền tiểu đường nên làm gì", "tiền tiểu đường có phải uống thuốc không", "giai đoạn đầu tiểu đường có hết được không", "tiền tiểu đường ăn gì"],
    sources: ["prediabetes", "dpp"],
    next: ["prevention", "food", "exercise"],
  },
  {
    id: "cure",
    anchor: true,
    question: "Tiểu đường có chữa khỏi được không?",
    answer:
      "Hiện **chưa có cách chữa khỏi hẳn**, nhưng kiểm soát tốt thì người bệnh vẫn sống khỏe.\n- **Type 2** có thể **thuyên giảm**: HbA1c dưới 6,5% ít nhất 3 tháng sau khi ngừng thuốc hạ đường huyết (do bác sĩ quyết định). Điều này dễ đạt hơn khi bệnh mới phát hiện và giảm được cân. Bệnh vẫn có thể quay lại nên cần kiểm tra ít nhất mỗi năm.\n- **Type 1** cần insulin suốt đời.\nHãy cảnh giác với quảng cáo \"chữa dứt điểm\". Đừng bỏ thuốc để dùng sản phẩm nào thay thế, kể cả GlucoScent: đây chỉ là sản phẩm tầm soát.",
    ask: ["bệnh tiểu đường có hết không", "tiểu đường type 2 có chữa khỏi không", "có thuốc chữa dứt điểm tiểu đường không", "làm sao để hết bệnh tiểu đường", "thuyên giảm tiểu đường là gì", "đảo ngược tiểu đường type 2", "tiểu đường có khỏi hẳn được không"],
    sources: ["remission", "who"],
    next: ["treatment", "weight", "herbs"],
  },
  {
    id: "prevention",
    anchor: true,
    question: "Phòng bệnh tiểu đường bằng cách nào?",
    answer:
      "Type 2 phòng hoặc làm chậm được. Những việc hiệu quả nhất:\n- Giữ cân nặng hợp lý; thừa cân thì giảm khoảng 5–7%.\n- Vận động ít nhất 150 phút mỗi tuần, bớt ngồi lâu.\n- Nửa đĩa là rau, hạn chế nước ngọt và đồ nhiều đường.\n- Không hút thuốc, ngủ đủ từ 7 giờ.\n- Xét nghiệm định kỳ nếu có nguy cơ.\nCác thay đổi này giảm 58% nguy cơ tiến triển thành type 2 ở người có nguy cơ cao. Type 1 thì hiện chưa phòng được.",
    ask: ["cách phòng ngừa tiểu đường", "làm sao để không bị tiểu đường", "phòng tránh tiểu đường", "ngăn ngừa bệnh tiểu đường", "bố mẹ bị tiểu đường con phải phòng thế nào", "giảm nguy cơ tiểu đường"],
    sources: ["dpp", "who", "prediabetes"],
    next: ["food", "exercise", "screening"],
  },
  {
    id: "treatment",
    anchor: true,
    question: "Điều trị tiểu đường gồm những gì?",
    answer:
      "Bốn phần đi cùng nhau:\n- **Ăn uống:** cân đối chất bột đường, nhiều rau, đủ đạm.\n- **Vận động và cân nặng:** đều đặn mỗi tuần.\n- **Thuốc:** type 2 thường bắt đầu bằng thuốc uống, có thể thêm thuốc khác hoặc insulin theo thời gian. Type 1 cần insulin từ đầu.\n- **Theo dõi:** đường huyết, HbA1c, huyết áp, mỡ máu và khám mắt, thận, bàn chân định kỳ.\nBác sĩ sẽ chọn thuốc và mục tiêu riêng cho bạn, nên đừng dùng theo đơn của người khác.",
    ask: ["cách điều trị tiểu đường", "chữa tiểu đường như thế nào", "phác đồ điều trị tiểu đường", "làm sao kiểm soát đường huyết", "cách giảm đường huyết", "làm sao hạ đường trong máu", "cách ổn định đường huyết", "bị tiểu đường phải làm sao", "chăm sóc người bị tiểu đường"],
    sources: ["medicines", "targets", "type2"],
    next: ["medicines", "food", "checkup"],
  },
  {
    id: "medicines",
    question: "Có những loại thuốc tiểu đường nào?",
    answer:
      "Bác sĩ chọn thuốc theo dạng bệnh, chỉ số và bệnh kèm theo. Các nhóm hay gặp ở type 2:\n- **Metformin:** thường là thuốc đầu tiên, giúp gan bớt tạo đường và cơ thể dùng insulin tốt hơn. Hay gặp nhất là tiêu chảy, khó chịu bụng; dùng lâu có thể thiếu vitamin B12.\n- **Nhóm kích thích tụy tiết insulin (sulfonylurea):** có thể gây hạ đường huyết nếu bỏ bữa.\n- **Nhóm SGLT2** (dapagliflozin, empagliflozin…): thải đường qua nước tiểu nên nước xanh dù đường huyết ổn. Đang uống nhóm này thì không dùng GlucoScent.\n- **Thuốc tiêm:** insulin và một số thuốc khác.\nBị tác dụng phụ thì báo bác sĩ, đừng tự ngưng.",
    ask: ["thuốc tiểu đường nào tốt", "thuốc hạ đường huyết loại nào", "metformin là thuốc gì", "metformin có tác dụng phụ gì", "uống metformin bị tiêu chảy", "uống thuốc tiểu đường có hại thận không", "tác dụng phụ của thuốc tiểu đường", "sglt2 là gì", "tiểu đường uống thuốc gì", "thuốc tiểu đường uống trước hay sau ăn"],
    sources: ["medicines", "pills"],
    next: ["already", "medicine-safety", "low-sugar"],
    doctor: true,
  },
  {
    id: "medicine-safety",
    question: "Có được tự ngưng hoặc đổi liều thuốc không?",
    answer:
      "Không nên. Mình cũng không thể tư vấn liều thuốc: chỉ bác sĩ nắm rõ chỉ số và bệnh kèm theo của bạn mới quyết định được. Tự ngưng, bỏ bớt hay tăng thuốc có thể làm đường huyết tăng vọt hoặc tụt nguy hiểm.\n- **Chỉ số đã đẹp:** có thể chính nhờ thuốc. Hãy hỏi bác sĩ trước khi giảm.\n- **Quên thuốc:** xem tờ hướng dẫn hoặc gọi bác sĩ, dược sĩ. Không tự uống gấp đôi để bù.\n- **Khó chịu vì tác dụng phụ:** báo bác sĩ để đổi loại phù hợp.",
    ask: ["tôi có nên ngừng uống thuốc không", "đường huyết ổn rồi có bỏ thuốc được không", "quên uống thuốc tiểu đường thì sao", "liều insulin bao nhiêu là đủ", "tăng liều metformin được không", "uống mấy viên thuốc một ngày", "có phải uống thuốc tiểu đường suốt đời không", "giảm liều thuốc tiểu đường", "đổi thuốc tiểu đường", "ngưng thuốc tiểu đường", "bỏ thuốc", "liều thuốc", "tiêm bao nhiêu đơn vị insulin"],
    sources: ["medicines"],
    next: ["medicines", "clinic", "low-sugar"],
    doctor: true,
  },
  {
    id: "insulin",
    question: "Insulin là gì, khi nào phải tiêm?",
    answer:
      "Insulin là nội tiết tố do tuyến tụy tạo ra, giúp đường từ máu đi vào tế bào.\n- **Type 1:** cần insulin mỗi ngày vì cơ thể không tự tạo được.\n- **Type 2:** có thể cần khi thuốc uống không đủ. Đôi khi chỉ dùng tạm thời, ví dụ lúc nằm viện hoặc mang thai.\n- Insulin **không phải chất gây nghiện**, và phải tiêm không có nghĩa là bạn đã thất bại.\nCần lưu ý nhất là hạ đường huyết: luôn mang theo đồ ngọt và đừng tự đổi liều.",
    ask: ["tiêm insulin có hại không", "tiêm insulin có bị nghiện không", "khi nào phải tiêm insulin", "insulin có tác dụng gì", "tiêm insulin suốt đời", "insulin là thuốc gì", "tiêm insulin rồi có bỏ được không", "sợ tiêm insulin"],
    sources: ["medicines", "type1"],
    next: ["low-sugar", "medicine-safety", "dm-type1"],
    doctor: true,
  },
  {
    id: "herbs",
    question: "Thuốc nam, lá cây, quế, khổ qua có chữa được tiểu đường không?",
    answer:
      "Theo Trung tâm Quốc gia Hoa Kỳ về y học bổ sung và tích hợp (NCCIH), **chưa đủ bằng chứng** rằng thảo dược hay thực phẩm bổ sung nào giúp kiểm soát hoặc phòng type 2. Quế và khổ qua đã được nghiên cứu nhưng kết quả chưa rõ ràng.\n- Không dùng thay thuốc bác sĩ kê: bỏ điều trị làm tăng nguy cơ biến chứng.\n- Một số sản phẩm có thể tương tác với thuốc hoặc hại thận, nên hãy báo bác sĩ trước khi dùng.\n- Tránh sản phẩm không rõ nguồn gốc, quảng cáo \"khỏi hẳn\".",
    ask: ["thuốc nam chữa tiểu đường", "uống lá gì để hạ đường huyết", "khổ qua có trị tiểu đường không", "quế có hạ đường huyết không", "dây thìa canh có tốt không", "đông y trị tiểu đường", "thực phẩm chức năng cho người tiểu đường", "lá xoài lá ổi trị tiểu đường", "bài thuốc dân gian chữa tiểu đường", "trà thảo mộc hạ đường huyết", "mướp đắng trị tiểu đường", "nấm linh chi đông trùng hạ thảo tiểu đường"],
    sources: ["herbs"],
    next: ["cure", "medicines", "food"],
  },
  {
    id: "complications",
    anchor: true,
    question: "Tiểu đường gây ra những biến chứng gì?",
    answer:
      "Đường huyết cao kéo dài làm hại mạch máu và thần kinh, dẫn tới:\n- **Tim và não:** nguy cơ bệnh tim, đột quỵ cao gấp khoảng 2 lần.\n- **Mắt:** tổn thương võng mạc, có thể mất thị lực.\n- **Thận:** suy giảm chức năng thận.\n- **Thần kinh và bàn chân:** tê bì, loét lâu lành.\nTin tốt là kiểm soát đường huyết, huyết áp, mỡ máu và không hút thuốc giúp giảm rõ nguy cơ. Khám định kỳ phát hiện sớm khi chưa có triệu chứng.",
    ask: ["biến chứng tiểu đường", "tiểu đường có nguy hiểm không", "bệnh tiểu đường nguy hiểm thế nào", "tiểu đường để lâu có sao không", "hậu quả của tiểu đường", "không chữa tiểu đường thì sao", "tiểu đường ảnh hưởng gì", "tiểu đường có chết không"],
    sources: ["complications", "problems"],
    next: ["checkup", "foot", "kidney"],
    doctor: true,
  },
  {
    id: "checkup",
    question: "Người tiểu đường cần khám định kỳ những gì?",
    answer:
      "Lịch tham khảo của CDC:\n- **HbA1c:** mỗi 6 tháng; mỗi 3 tháng nếu vừa đổi thuốc hoặc chưa đạt mục tiêu.\n- **Huyết áp:** mỗi lần khám.\n- **Mỗi năm một lần:** khám mắt có soi đáy mắt, xét nghiệm thận, mỡ máu, khám bàn chân kỹ, khám răng, tiêm vắc-xin cúm.\n- **Mỗi ngày:** tự xem bàn chân, đo đường huyết theo dặn dò.\nBác sĩ có thể hẹn dày hơn tùy tình trạng của bạn.",
    ask: ["bao lâu tái khám tiểu đường một lần", "lịch khám cho người tiểu đường", "người bệnh tiểu đường cần xét nghiệm gì định kỳ", "tái khám tiểu đường", "theo dõi bệnh tiểu đường như thế nào"],
    sources: ["schedule"],
    next: ["eyes", "kidney", "foot"],
  },
  {
    id: "foot",
    question: "Chăm sóc bàn chân khi bị tiểu đường thế nào?",
    answer:
      "Tiểu đường làm giảm cảm giác và máu nuôi bàn chân, nên vết xước nhỏ có thể thành loét mà không hay.\n- **Xem bàn chân mỗi ngày**, cả kẽ ngón chân.\n- Rửa, lau khô, không đi chân đất; mang tất và giày vừa chân.\n- Không tự cắt chai chân hay tự đắp lá.\n**Gọi bác sĩ ngay** khi vết cắt, phồng rộp hoặc bầm không bắt đầu lành sau vài ngày; da đỏ, nóng, đau; hoặc vết thương thâm đen, có mùi.",
    ask: ["bàn chân tiểu đường", "vết thương lâu lành có phải tiểu đường", "bị loét chân tiểu đường", "tiểu đường bị hoại tử chân", "vết thương của người tiểu đường lâu lành", "tiểu đường có bị cắt chân không", "chân bị lở loét", "phòng loét bàn chân"],
    sources: ["foot"],
    next: ["nerve", "checkup", "complications"],
    doctor: true,
  },
  {
    id: "nerve",
    question: "Tê bì chân tay có phải do tiểu đường không?",
    answer:
      "Có thể. Đường huyết cao lâu ngày làm hại dây thần kinh, thường bắt đầu ở bàn chân: tê, châm chích, nóng rát hoặc giảm cảm giác, nhất là về đêm. Tuy vậy, tê tay chân còn do nhiều nguyên nhân khác như chèn ép dây thần kinh hoặc thiếu vitamin B12.\n- Chưa biết mình có tiểu đường không: nên xét nghiệm đường huyết.\n- Đã có tiểu đường: báo bác sĩ và xem bàn chân mỗi ngày.\n**Tê yếu đột ngột một bên người, méo miệng, nói khó: gọi 115 ngay**, vì có thể là đột quỵ.",
    ask: ["tê chân tay có phải tiểu đường", "hay bị tê chân", "chân tay châm chích", "tiểu đường bị tê bì chân tay", "nóng rát bàn chân", "kiến bò ở chân", "tổn thương thần kinh do tiểu đường"],
    sources: ["nerve", "symptoms"],
    next: ["foot", "self-check", "checkup"],
    doctor: true,
  },
  {
    id: "eyes",
    question: "Tiểu đường ảnh hưởng tới mắt thế nào?",
    answer:
      "Đường huyết cao làm hỏng các mạch máu nhỏ ở võng mạc, có thể dẫn tới mất thị lực. Giai đoạn đầu thường **không có triệu chứng**.\n- Người tiểu đường nên khám mắt có soi đáy mắt mỗi năm.\n- Nhìn mờ thoáng qua cũng có thể do đường huyết dao động.\n- Đi khám ngay nếu mờ đột ngột, thấy nhiều đốm đen, chớp sáng hoặc như có màn che.\nPhát hiện và điều trị sớm giúp giữ thị lực.",
    ask: ["tiểu đường có bị mù không", "nhìn mờ có phải tiểu đường", "biến chứng mắt tiểu đường", "bệnh võng mạc tiểu đường", "mắt mờ do tiểu đường", "tiểu đường bao lâu khám mắt một lần"],
    sources: ["complications", "schedule"],
    next: ["checkup", "complications", "dm-symptoms"],
    doctor: true,
  },
  {
    id: "kidney",
    question: "Tiểu đường ảnh hưởng tới thận thế nào?",
    answer:
      "Tiểu đường là nguyên nhân hàng đầu gây suy thận; khoảng 1 trong 3 người lớn mắc tiểu đường có bệnh thận mạn (theo CDC). Bệnh thận sớm thường không có triệu chứng.\n- Xét nghiệm thận **mỗi năm** (đạm trong nước tiểu và chức năng lọc).\n- Giữ đường huyết và huyết áp ổn định, ăn bớt mặn.\n- Hỏi bác sĩ trước khi tự dùng thuốc giảm đau hay thuốc nam.\nDấu hiệu muộn cần khám sớm: phù chân, nước tiểu nhiều bọt kéo dài, mệt mỏi.",
    ask: ["tiểu đường có bị suy thận không", "biến chứng thận tiểu đường", "bảo vệ thận khi bị tiểu đường", "tiểu đường phải chạy thận", "tiểu đường và bệnh thận"],
    sources: ["complications", "schedule"],
    next: ["urine-foam", "checkup", "salt"],
    doctor: true,
  },
  {
    id: "heart",
    question: "Tiểu đường và tim mạch, huyết áp liên quan thế nào?",
    answer:
      "Tiểu đường làm nguy cơ bệnh tim và đột quỵ tăng khoảng gấp đôi, nên cần giữ cả ba chỉ số cùng lúc: **đường huyết, huyết áp và mỡ máu**.\n- Đo huyết áp mỗi lần khám và uống thuốc đều nếu được kê.\n- Bớt mặn, bớt đồ chiên và mỡ động vật, tăng rau và cá.\n- Vận động đều, không hút thuốc.\n**Đau thắt ngực, khó thở, méo miệng, yếu nửa người, nói khó: gọi 115 ngay.**",
    ask: ["tiểu đường có gây đột quỵ không", "tiểu đường và cao huyết áp", "tiểu đường kèm mỡ máu", "tiểu đường ảnh hưởng tim mạch", "bị cả tiểu đường và huyết áp cao", "cao huyết áp có liên quan tiểu đường không"],
    sources: ["complications", "schedule"],
    next: ["blood-pressure", "salt", "exercise"],
    doctor: true,
  },
  {
    id: "blood-pressure",
    question: "Huyết áp bao nhiêu là cao?",
    answer:
      "Đo tại phòng khám từ **140/90 mmHg** trở lên được coi là tăng huyết áp (theo ngưỡng Việt Nam đang dùng). Người tiểu đường thường được đặt mục tiêu **dưới 130/80 mmHg**, bác sĩ có thể điều chỉnh theo từng người.\n- Ngồi nghỉ 5 phút, không uống cà phê hay hút thuốc trước khi đo.\n- Đo 2 lần, cách nhau 1–2 phút, ghi lại vài ngày.\n- Một lần đo cao chưa đủ kết luận, nhưng nên đi khám nếu lặp lại.\n**Từ 180/120 kèm đau ngực, khó thở, yếu liệt, nói khó hoặc nhìn mờ: gọi 115 ngay.**",
    ask: ["huyết áp bình thường là bao nhiêu", "chỉ số huyết áp bao nhiêu là tốt", "huyết áp cao phải làm sao", "huyết áp của người tiểu đường nên là bao nhiêu", "cách đo huyết áp tại nhà", "tăng huyết áp là gì"],
    sources: ["bloodPressure", "schedule"],
    next: ["heart", "salt", "exercise"],
    doctor: true,
  },
  {
    id: "teeth",
    question: "Tiểu đường có ảnh hưởng răng miệng không?",
    answer:
      "Có, và ảnh hưởng theo cả hai chiều: tiểu đường làm nướu dễ viêm hơn, còn viêm nướu lại có thể làm đường huyết tăng.\n- Chải răng 2 lần mỗi ngày, làm sạch kẽ răng.\n- Khám răng ít nhất mỗi năm và nói với nha sĩ rằng bạn có tiểu đường.\n- Nướu sưng, chảy máu, hôi miệng hoặc răng lung lay: đi khám sớm.",
    ask: ["tiểu đường chảy máu chân răng", "tiểu đường viêm nướu", "tiểu đường nhổ răng được không", "tiểu đường và bệnh răng miệng", "hôi miệng có phải tiểu đường"],
    sources: ["spikes", "schedule"],
    next: ["checkup", "complications", "smoking"],
  },
  {
    id: "sexual",
    question: "Tiểu đường có ảnh hưởng sinh lý không?",
    answer:
      "Có thể. Đường huyết cao kéo dài làm hại mạch máu và thần kinh, dẫn tới rối loạn cương ở nam, khô hoặc giảm cảm giác ở nữ, và các vấn đề bàng quang.\n- Đây là biến chứng thường gặp và **điều trị được**, nên cứ trao đổi thẳng với bác sĩ.\n- Giữ đường huyết, huyết áp, mỡ máu gần mục tiêu, vận động và bỏ thuốc lá đều giúp ích.\n- Không tự mua thuốc tăng cường sinh lý, vì có thể nguy hiểm khi có bệnh tim hoặc dùng chung với một số thuốc.",
    ask: ["tiểu đường gây yếu sinh lý", "tiểu đường rối loạn cương dương", "tiểu đường quan hệ được không", "tiểu đường ảnh hưởng chuyện vợ chồng"],
    sources: ["sexual"],
    next: ["complications", "clinic", "smoking"],
    doctor: true,
  },
  {
    id: "low-sugar",
    question: "Hạ đường huyết: dấu hiệu và cách xử trí?",
    answer:
      "Hạ đường huyết là khi đường huyết **dưới 70 mg/dL (3,9 mmol/L)**. Dấu hiệu: run tay, vã mồ hôi, đói cồn cào, tim đập nhanh, chóng mặt, cáu gắt, lú lẫn.\n**Nếu còn tỉnh và nuốt được:**\n- Ăn hoặc uống ngay 15 g đường: khoảng nửa ly nước trái cây hoặc nước ngọt có đường, hoặc 1 muỗng canh đường hay mật ong.\n- Đợi 15 phút rồi đo lại. Vẫn dưới 70 thì lặp lại.\n- Khi đã ổn, ăn một bữa nhẹ.\n**Lơ mơ, co giật, không nuốt được: gọi 115 ngay**, đặt nằm nghiêng và không đổ gì vào miệng.",
    ask: ["tay chân lạnh run đổ mồ hôi", "tụt đường huyết phải làm sao", "hạ đường huyết là gì", "triệu chứng hạ đường huyết", "bị run tay vã mồ hôi đói", "đường huyết thấp nên ăn gì", "sơ cứu hạ đường huyết", "hạ đường huyết có nguy hiểm không", "hay bị tụt đường", "vì sao bị hạ đường huyết", "người không bị tiểu đường có bị hạ đường huyết không"],
    sources: ["low", "lowNiddk"],
    next: ["medicine-safety", "meter", "exercise"],
    doctor: true,
  },
  {
    id: "high-sugar",
    question: "Đường huyết tăng cao thì phải làm gì?",
    answer:
      "- Uống nước lọc, tránh nước ngọt và tạm hoãn tập nặng.\n- Dùng thuốc đúng như đã kê, không tự uống thêm.\n- Đo lại sau vài giờ. Gọi bác sĩ nếu vẫn trên 240 mg/dL (13,3 mmol/L) quá một ngày.\n**Gọi 115 hoặc đi cấp cứu ngay** nếu đường huyết vẫn từ 300 mg/dL (16,7 mmol/L) trở lên, hoặc có nôn, đau bụng, thở nhanh sâu, hơi thở mùi trái cây, lơ mơ.\nHãy nghĩ lại nguyên nhân: quên thuốc, ăn nhiều hơn, đang ốm, căng thẳng hay mất ngủ.",
    ask: ["đường huyết cao ăn gì cho hạ", "đường trong máu cao thì ăn gì cho hạ", "đường huyết cao phải làm sao", "đường huyết tăng vọt", "cách hạ đường huyết nhanh", "đường huyết 300 phải làm gì", "tăng đường huyết có nguy hiểm không", "đường cao có cần đi cấp cứu không", "sao đường huyết tăng cao"],
    sources: ["dka", "sick"],
    next: ["dka", "medicine-safety", "sick-day"],
    doctor: true,
  },
  {
    id: "dka",
    question: "Nhiễm toan ceton là gì?",
    answer:
      "Đây là biến chứng cấp tính **nguy hiểm đến tính mạng**: khi thiếu insulin nặng, cơ thể đốt mỡ và tạo ra ceton làm máu bị chua. Hay gặp ở type 1, đôi khi là dấu hiệu đầu tiên của bệnh, và cũng có thể gặp ở type 2.\n- Ban đầu: rất khát, tiểu rất nhiều.\n- Sau đó: thở nhanh sâu, hơi thở mùi trái cây, buồn nôn, nôn, đau bụng, mệt lả, lơ mơ.\n**Có các dấu hiệu này, hãy gọi 115 hoặc đến cấp cứu ngay.** Đừng chờ tự khỏi.",
    ask: ["toan ceton là gì", "ceton trong nước tiểu", "hôn mê tiểu đường", "hơi thở có mùi trái cây", "nhiễm toan ceton tiểu đường", "ketone là gì"],
    sources: ["dka"],
    next: ["high-sugar", "dm-type1", "children"],
    doctor: true,
  },
  {
    id: "sick-day",
    question: "Người tiểu đường bị ốm, sốt thì cần lưu ý gì?",
    answer:
      "Ốm làm đường huyết dễ tăng, kể cả khi bạn ăn ít.\n- **Vẫn dùng insulin và thuốc như thường lệ**, trừ khi bác sĩ dặn khác.\n- Đo đường huyết khoảng 4 giờ một lần và ghi lại.\n- Uống nhiều nước lọc; cố ăn nhẹ như bình thường.\n**Gọi bác sĩ hoặc đi cấp cứu** nếu nôn hoặc tiêu chảy không giữ được nước, khó thở, lơ mơ, đường huyết trên 240 mg/dL (13,3 mmol/L) kéo dài hoặc dưới 70 mg/dL.",
    ask: ["tiểu đường bị cảm cúm", "tiểu đường bị sốt", "tiểu đường bị tiêu chảy", "bị ốm có uống thuốc tiểu đường không", "tiểu đường mắc covid"],
    sources: ["sick"],
    anchor: ["tieu duong", "dai thao duong", "duong huyet", "insulin", "do duong", "duong"],
    next: ["high-sugar", "low-sugar", "medicine-safety"],
    doctor: true,
  },
];
