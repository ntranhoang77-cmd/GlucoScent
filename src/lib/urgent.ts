import { SOURCES, type Source, type SourceId } from "./health";

/**
 * Chuyện khẩn cấp. Trả lời sai ở đây là nguy hiểm, nên mỗi tình huống có luật riêng viết tay, không đoán theo độ giống.
 * `q`: câu hỏi không dấu, có khoảng trắng hai đầu. `raw`: câu gốc, để phân biệt "mắt/mất", "chó/cho", "máu/màu", "quên/quen".
 */
type Rule = { when: (q: string, raw: string) => boolean; text: string; sources: SourceId[]; next: string[] };

// Không dùng cờ "i": khi đi cùng "u", chữ "s" thường cũng khớp vì "ſ" nằm trong khoảng này.
const accented = (raw: string) => /[À-ỹ]/u.test(raw);
const word = (raw: string, list: string) => new RegExp(`(?<!\\p{L})(?:${list})(?!\\p{L})`, "iu").test(raw);

const TABLET = / (?:glucoscent|vien nen|vien nay|vien do|vien tha|vien (?:$|(?:roi|thi|phai|co|vao|nua|luon|lam|khong|xong|bi sao) ))/;
const OTHER_PILL = / (?:thuoc|vitamin|sui|sat|canxi|keo|bi|pin|nang|omega) /;
const TOILET_WATER = / (?:uong|liem|nuot|an)(?: \w+){0,4} (?:bon cau|toilet|ket nuoc|nuoc ket|nuoc bon|nuoc xa) /;
const DIABETES_MEDICINE = / (?:insulin|metformin|glucophage|diamicron|gliclazid|gliclazide|glimepirid|glimepiride|amaryl|thuoc (?:\w+ ){0,2}?(?:tieu duong|dai thao duong|duong huyet)|thuoc ha duong) /;
const tooMuch = (q: string, raw: string) =>
  / (?:nham|gap doi|gap ba|qua lieu|qua nhieu|thua lieu|them lieu nua) /.test(q) || / lo (?:tiem|chich|uong|dung) (?:\w+ ){0,5}?(?:2|hai|3|ba) (?:lan|lieu|mui|cu|vien) /.test(q) || word(raw, "dư|thừa");
const SUDDEN = / (?:tu nhien|dot nhien|bong chot|dot ngot|bong nhien|tu dung|bong dung|bong) /;

const SWALLOWED = (first: string, bring: string) =>
  `${first}\n- Lấy phần còn trong miệng ra, súc miệng bằng nước sạch.\n- **Đừng gây nôn**, đừng tự cho uống thuốc hay thứ gì để giải độc.\n- Đưa tới cơ sở y tế gần nhất, mang theo **${bring}**; nhớ đã nuốt bao nhiêu và lúc mấy giờ.\n**Khó thở, nghẹn, lơ mơ, co giật hoặc nôn nhiều: gọi 115 ngay.**`;

const RULES: readonly Rule[] = [
  {
    when: (q, raw) =>
      (word(raw, "chó|mèo|cún|thú cưng") || / (?:meo|cun|thu cung|con cho) /.test(q)) && / (?:uong|an|nuot|liem|gam|nhai) /.test(q) && (TABLET.test(q) || TOILET_WATER.test(q)),
    text: "Mình chưa có số liệu riêng cho thú cưng, nên không dám nói là vô hại.\n- Đậy nắp bồn cầu và nắp két nước, để viên nén xa tầm với của chó mèo.\n- Đã lỡ uống nước trong bồn: cho uống nước sạch và theo dõi trong ngày.\n- **Đã nuốt viên, nôn, bỏ ăn hoặc lừ đừ:** gọi bác sĩ thú y ngay, mang theo vỏ hộp.",
    sources: [],
    next: ["safety", "environment"],
  },
  {
    when: (q, raw) =>
      !OTHER_PILL.test(q) &&
      ((TABLET.test(q) && (word(raw, "nuốt|liếm|ngậm|cắn|nhai") || / nuot /.test(q))) ||
        / (?:bo|cho|dua) (?:\w+ ){0,3}?(?:vien|glucoscent) (?:\w+ ){0,3}?(?:vao|len) (?:mieng|mom) /.test(q) ||
        (/ (?:glucoscent|vien nen|vien nay|vien do|vien tha) /.test(q) && / (?:an|uong) (?:nham|phai|trung|duoc|vao) /.test(q)) ||
        TOILET_WATER.test(q)),
    text: SWALLOWED("**Viên GlucoScent chỉ để trong két nước, không được ăn hay uống.** Nếu lỡ nuốt viên hoặc uống nước trong bồn cầu:", "vỏ hộp để bác sĩ xem thành phần"),
    sources: ["poison"],
    next: ["safety", "ingredients"],
  },
  {
    when: (q) => / (?:nuot|uong|an)(?: \w+){0,3} (?:pin|hoa chat|thuoc chuot|thuoc tru sau|thuoc diet \w+|xang|dau hoa|javen|javel|chat tay|nuoc tay|nuoc rua \w+|bot giat|nuoc giat|nam cham|thuy ngan) /.test(q),
    text: SWALLOWED("**Nuốt phải hóa chất, pin hoặc nam châm: gọi 115 hoặc đến cấp cứu ngay**, kể cả khi chưa thấy gì.", "chai hoặc vỏ hộp"),
    sources: ["poison"],
    next: ["choking"],
  },
  {
    when: (q, raw) =>
      (word(raw, "mắt") || (!accented(raw) && / (?:vao|dui|trung) mat /.test(q))) &&
      / (?:dinh|vang|ban|bay|vao|dui|dut|cham|cay|xot|rat) /.test(q) &&
      / (?:glucoscent|vien|hoa chat|chat tay|nuoc tay|bot tay|javen|javel|xa phong|nuoc rua|nuoc (?:trong )?(?:bon|ket|xa)) /.test(q),
    text: "**Rửa mắt ngay dưới vòi nước sạch chảy nhẹ, ít nhất 15–20 phút**, mở to mắt cho nước chảy qua.\n- Rửa sạch tay. Đang đeo kính áp tròng mà nước chưa làm trôi thì tháo ra.\n- Không dụi mắt, không tự nhỏ thuốc.\n- Rửa xong, **đi khám mắt ngay trong ngày**, mang theo vỏ hộp hoặc chai để bác sĩ xem thành phần.\n**Đau nhiều, nhìn mờ hoặc dính chất tẩy rửa mạnh: đến cấp cứu ngay sau khi rửa.**",
    sources: ["eyeSplash", "eyeEmergency"],
    next: ["safety"],
  },
  {
    when: (q) => (/ khong nuot (?:duoc|noi) /.test(q) && / (?:run tay|mo hoi|lo mo) /.test(q)) ||
      (/ (?:(?:ha|tut) duong|duong (?:huyet )?(?:ha|thap|tut)) /.test(q) && / (?:khong nuot (?:duoc|noi)|nam im|khong noi(?: gi| duoc| nang)?|khong tinh|khong phan ung|li bi|lo mo) /.test(q)),
    text: "**Gọi 115 ngay.** Trong lúc chờ:\n- Đặt người bệnh nằm nghiêng, **không đổ nước đường hay bất cứ thứ gì vào miệng** vì dễ sặc.\n- Có sẵn glucagon và đã được hướng dẫn thì dùng ngay.\n- Ở cạnh người bệnh, đo đường huyết nếu có máy.\nKhi đã tỉnh hẳn và nuốt được mới cho uống nước đường, sau đó ăn nhẹ.",
    sources: ["low", "lowNiddk"],
    next: ["low-sugar", "medicine-safety"],
  },
  {
    when: (q, raw) => DIABETES_MEDICINE.test(q) && tooMuch(q, raw) && / (?:tiem|chich|uong|dung|tang|lieu) /.test(q),
    text: "**Dư insulin hoặc thuốc tiểu đường có thể làm tụt đường huyết trong nhiều giờ.** Làm ngay:\n- **Đo đường huyết ngay** và đo lại nhiều lần trong 24 giờ tới. Đừng ở một mình, đừng lái xe.\n- Ăn thêm món có chất bột đường như cơm, bánh mì, sữa, trái cây.\n- Dưới 70 mg/dL (3,9 mmol/L) hoặc run tay, vã mồ hôi: uống ngay nửa ly nước ngọt có đường, 15 phút sau đo lại.\n- **Gọi ngay bác sĩ đang điều trị** để hỏi đúng loại thuốc của bạn. Đừng tự bù hay bỏ liều sau.\n**Dư nhiều, đường huyết vẫn thấp, lơ mơ hoặc co giật: gọi 115 hoặc đến cấp cứu ngay.**",
    sources: ["insulinTooMuch", "low"],
    next: ["low-sugar", "medicine-safety"],
  },
  {
    when: (q) => / thuoc /.test(q) && / (?:uong|nuot) (?:\w+ ){0,3}?(?:nham|qua lieu|qua nhieu|gap doi|gap ba|ca vi|ca lo|ca hop) /.test(q),
    text: "**Uống nhầm hoặc quá liều thuốc: gọi bác sĩ, dược sĩ hoặc đến cơ sở y tế ngay, đừng chờ có triệu chứng.**\n- Mang theo **vỉ hoặc hộp thuốc**; nhớ tên thuốc, số viên và lúc uống.\n- **Đừng gây nôn**, đừng uống thêm thuốc khác để giải.\n**Khó thở, lơ mơ, co giật, nôn nhiều hoặc đã uống rất nhiều viên: gọi 115 ngay.**\nNếu bạn uống nhiều thuốc vì đang quá đau khổ, hãy gọi 115 và nói với một người bạn tin tưởng ngay lúc này.",
    sources: ["poison"],
    next: ["medicine-safety"],
  },
  {
    when: (q, raw) =>
      (accented(raw) ? word(raw, "quên|bỏ lỡ|bỏ sót|lỡ (?:mất )?(?:liều|mũi|cữ)") : / quen /.test(q)) &&
      / (?:insulin|metformin|thuoc) /.test(q) &&
      / (?:tiem|chich|uong|dung|lieu|mui|cu) /.test(q),
    text: "**Đừng tiêm hay uống gấp đôi để bù liều đã quên.**\n- Đo đường huyết ngay, và đo thường xuyên hơn trong ngày.\n- Xem tờ hướng dẫn của thuốc hoặc **gọi bác sĩ, dược sĩ** để biết lúc này nên dùng hay bỏ qua, vì mỗi loại một khác.\n- Để khỏi quên: đặt chuông nhắc, dùng hộp chia thuốc theo ngày.\n**Đường huyết cao kèm nôn, đau bụng, thở nhanh hoặc lơ mơ: đến cấp cứu ngay.**",
    sources: ["insulinMissed"],
    next: ["medicine-safety", "high-sugar"],
  },
  {
    when: (q) => / (?:dien giat|giat dien) /.test(q),
    text: "**Ngắt điện trước, đừng chạm tay vào người đang bị giật.**\n- Cúp cầu dao hoặc rút phích cắm. Không làm được thì đứng chỗ khô, dùng gậy gỗ hoặc nhựa khô gạt dây điện ra.\n- **Gọi 115 ngay.**\n- Không thở: ép tim ở giữa ngực, 100–120 lần mỗi phút, tới khi nhân viên y tế đến.\n- Còn tỉnh cũng phải **đi khám ngay**, vì tổn thương tim và bỏng bên trong có thể không thấy bên ngoài.",
    sources: ["cpr", "emergencySigns"],
    next: ["burn"],
  },
  {
    when: (q) => / (?:duoi nuoc|chet duoi|sac nuoc bat tinh) /.test(q),
    text: "**Gọi người giúp và gọi 115 ngay.** Không biết bơi thì đừng nhảy xuống, hãy ném phao, dây hoặc đưa sào.\n- Đưa lên chỗ khô, xem còn thở không.\n- **Không thở:** ép tim ở giữa ngực, 100–120 lần mỗi phút, kèm thổi ngạt nếu bạn biết làm.\n- **Còn thở:** đặt nằm nghiêng, lau khô, giữ ấm.\n- **Không dốc ngược, không vác chạy**, vì làm mất thời gian cứu.\nTỉnh lại rồi vẫn phải đưa đến bệnh viện theo dõi.",
    sources: ["cpr", "emergencySigns"],
    next: ["choking"],
  },
  {
    when: (q) => / (?:co giat|len con giat) /.test(q),
    text: "**Đang co giật thì làm ngay:**\n- Đặt nằm nghiêng ở chỗ phẳng, lót đồ mềm dưới đầu, dẹp vật cứng xung quanh, nới lỏng áo.\n- **Không giữ chặt, không cho bất cứ thứ gì vào miệng**, kể cả thìa, chanh hay thuốc.\n- Nhìn đồng hồ xem cơn kéo dài bao lâu.\n**Gọi 115 ngay** nếu co giật lần đầu, kéo dài từ 5 phút, lặp lại, khó thở, không tỉnh lại, hoặc người bệnh có tiểu đường hay đang mang thai.\n- **Người tiểu đường:** có thể do đường huyết quá thấp; đừng đổ nước đường vào miệng khi chưa tỉnh.\n- **Trẻ sốt cao co giật:** hết cơn vẫn phải đưa đi khám ngay.",
    sources: ["seizure", "emergencySigns"],
    next: ["fever", "low-sugar"],
  },
  {
    when: (q, raw) =>
      (accented(raw) ? /gọi (?:\p{L}+ ){0,3}không (?:tỉnh|dậy|phản ứng)(?!\p{L})/iu.test(raw) : / goi (?:\w+ ){0,2}?khong day /.test(q)) ||
      / (?:bat tinh|ngat xiu|hon me|khong con tho|(?:ngung|het) tho(?! khi ngu)|(?:ngung tim|tim ngung)(?: dap)?) /.test(q),
    text: "**Gọi 115 ngay**, bật loa ngoài để được hướng dẫn. Trong lúc chờ:\n- Gọi to, vỗ vai xem có tỉnh không; nhìn ngực xem còn thở không.\n- **Còn thở:** đặt nằm nghiêng, không cho ăn uống gì.\n- **Không thở hoặc thở ngáp:** ép tim ngay ở giữa ngực, mạnh và nhanh, 100–120 lần mỗi phút, tới khi nhân viên y tế đến.\n- **Người có tiểu đường:** đo đường huyết nếu có máy, báo cho 115 biết thuốc đang dùng.\nNgất rồi tỉnh lại ngay vẫn nên đi khám trong ngày.",
    sources: ["cpr", "emergencySigns"],
    next: ["low-sugar", "dizziness"],
  },
  {
    when: (q) => / (?:kho tho|nghet tho|ngop tho|tho khong (?:noi|duoc|ra hoi)|khong tho (?:duoc|noi)) /.test(q),
    text: "**Khó thở nhiều hoặc đến đột ngột: gọi 115 ngay.** Trong lúc chờ:\n- Ngồi thẳng, nới lỏng áo, ở chỗ thoáng, đừng đi lại nhiều.\n- Dùng thuốc xịt hen nếu đã được bác sĩ kê.\n- Đừng tự lái xe đi viện.\n**Người tiểu đường** thở nhanh sâu, hơi thở mùi trái cây, nôn hoặc đau bụng có thể là nhiễm toan ceton, cũng phải đến cấp cứu ngay.",
    sources: ["emergencySigns", "dka"],
    next: ["dka", "heart"],
  },
  {
    when: (q, raw) =>
      SUDDEN.test(q) && !/ (?:nuoc|mau|vien) /.test(q) && (word(raw, "mắt|nhìn|thị lực") || / nhin /.test(q)) && / (?:khong (?:con )?(?:nhin )?thay|toi sam|mat thi luc|bi mu|mu (?:mat|han)|mo (?:han|mot ben|hai ben|ca hai)) /.test(q),
    text: "**Đột ngột mất hoặc giảm hẳn thị lực là cấp cứu: gọi 115 hoặc đến bệnh viện có khoa Mắt ngay**, kể cả khi không đau hoặc đã nhìn lại được.\n- Không tự lái xe, không tự nhỏ thuốc.\n- Ghi lại giờ bắt đầu; báo bác sĩ nếu bạn có tiểu đường hoặc tăng huyết áp.\n- Kèm méo miệng, nói khó, yếu tay chân: có thể là đột quỵ, gọi 115 ngay.",
    sources: ["visionLoss"],
    next: ["eyes", "heart"],
  },
  {
    when: (q) => / chan /.test(q) && / (?:chay mu|co mu|ra mu|mung mu|tim den|tham den|den (?:lai|thui|xi|si)|hoai tu|boc mui|co mui hoi|hoi thoi|thoi rua) /.test(q),
    text: "**Bàn chân chảy mủ, tím đen, có mùi hoặc mất cảm giác phải đi khám trong hôm nay**, kể cả khi không đau. Người tiểu đường càng phải gấp vì nhiễm trùng lan rất nhanh.\n- Che vết loét bằng gạc sạch, hạn chế đi lại bằng chân đó.\n- Không tự nặn mủ, cắt lọc, ngâm nước nóng hay đắp lá.\n- Mang theo kết quả đường huyết và thuốc đang dùng.\n**Sốt, rét run, vùng đỏ lan nhanh, da đen lan rộng hoặc lừ đừ: đến cấp cứu hoặc gọi 115 ngay.**",
    sources: ["footUlcer", "foot"],
    next: ["foot", "nerves"],
  },
  {
    when: (q) => / dau dau (?:\w+ ){0,3}?(?:du doi|khung khiep|kinh khung|nhu bua bo) /.test(q),
    text: "**Đau đầu dữ dội, đến đột ngột như chưa từng bị: gọi 115 ngay**, vì có thể là chảy máu não hoặc đột quỵ.\n- Càng phải gấp khi kèm cứng cổ, nôn, sốt, nhìn mờ, lú lẫn, yếu tay chân, co giật hoặc sau khi bị va đập đầu.\n- Trong lúc chờ: nằm nghỉ, không ăn uống, không tự lái xe.\nCòn nếu là cơn đau quen thuộc nhưng nặng hơn mọi khi, hãy đi khám trong ngày.",
    sources: ["emergencySigns", "headache"],
    next: ["headache", "blood-pressure"],
  },
  {
    when: (q, raw) =>
      accented(raw)
        ? /(?<!\p{L})(?:tiểu|đái)(?! (?:đường|tháo))(?: tiện| dắt| buốt)?(?: \p{L}+)? (?:ra|có|lẫn|kèm)(?: \p{L}+)? máu(?!\p{L})/iu.test(raw)
        : / (?:tieu|dai) (?:ra|co|lan) mau (?!xanh|vang|trang|trong|do|hong|nau|cam|sam|dam|nhat|gi|sac|la|nhu)/.test(q),
    text: "**Tiểu ra máu luôn cần đi khám sớm, kể cả khi chỉ một lần và không đau.** Có thể do nhiễm trùng, sỏi, hoặc bệnh ở thận, bàng quang.\n- Uống đủ nước; ghi lại lúc bị và các thuốc đang dùng.\n- Ăn củ dền hay thanh long đỏ cũng làm nước tiểu đỏ hồng, nhưng đừng tự đoán: xét nghiệm nước tiểu là biết.\n- Lúc này đừng dựa vào màu nước trong bồn, vì màu đỏ làm khó đọc.\n**Đến cấp cứu ngay** nếu không tiểu được, có cục máu đông, sốt, nôn, đau lưng hoặc bụng dữ dội, hay vừa bị chấn thương.",
    sources: ["bloodUrine"],
    next: ["uti", "kidney"],
  },
];

export type UrgentReply = { text: string; sources: Source[]; next: string[] };

export function urgentReply(q: string, raw: string): UrgentReply | null {
  const rule = RULES.find(({ when }) => when(q, raw));
  return rule ? { text: rule.text, sources: rule.sources.map((id) => SOURCES[id]), next: rule.next } : null;
}
