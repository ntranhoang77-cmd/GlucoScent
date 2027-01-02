import { COLOR_SCALE } from "./site";

/**
 * Hướng dẫn y tế dùng chung cho trang "Lưu ý", hộp thoại đọc màu từ ảnh và Trợ lý AI —
 * một nguồn duy nhất để ba nơi luôn nói giống nhau.
 *
 * Kết quả chỉ nói về MỨC ĐƯỜNG TRONG NƯỚC TIỂU theo thang màu (tầm soát cảnh báo sớm ban đầu).
 * Không suy ra con số đường huyết, không chẩn đoán.
 */

/** Mức đường trong nước tiểu ước lượng theo thang màu, đúng thứ tự mức 0–4. */
export const SUGAR_LEVELS = ["Không phát hiện", "Ít", "Vừa", "Nhiều", "Rất nhiều"] as const;

export const SITUATIONS = [
  { id: "pregnant", label: "Đang mang thai" },
  { id: "symptoms", label: "Khát, tiểu nhiều, sụt cân" },
  { id: "diabetes", label: "Đã có tiểu đường" },
  { id: "sugarDrug", label: "Uống thuốc thải đường (SGLT2)" },
  { id: "kidney", label: "Có bệnh thận" },
  { id: "vitaminC", label: "Vitamin C liều cao" },
  { id: "cleaner", label: "Vừa dùng chất tẩy, viên xanh" },
] as const;

export type SituationId = (typeof SITUATIONS)[number]["id"];
export const isSituation = (value: unknown): value is SituationId => SITUATIONS.some((s) => s.id === value);
const situationLabel = (id: SituationId) => SITUATIONS.find((s) => s.id === id)?.label ?? "";

export const EMERGENCY_SIGNS = "nôn nhiều, đau bụng, thở nhanh, lơ mơ hoặc mệt lả";
export const EMERGENCY_TEXT = `**Nếu có ${EMERGENCY_SIGNS}: gọi 115 hoặc đến cấp cứu ngay.** Đừng chờ đọc lại màu nước. Đường huyết quá cao hoặc quá thấp đều có thể nguy hiểm nhanh.`;

/** Lưu ý riêng cho từng tình huống, khi nước chuyển xanh / khi nước vẫn trắng. */
const CAUTION: Record<SituationId, { blue: string; clear: string }> = {
  pregnant: {
    blue: "Thận dễ để đường ra nước tiểu hơn khi mang thai, nên nước xanh khá thường gặp và chưa có nghĩa là tiểu đường thai kỳ. Hãy báo bác sĩ sản khoa, đi sớm nếu xanh đậm hoặc xanh lặp lại.",
    clear:
      "Nước trắng không loại trừ tiểu đường thai kỳ. Bạn vẫn cần làm nghiệm pháp dung nạp đường theo lịch của bác sĩ, thường ở tuần 24–28.",
  },
  symptoms: {
    blue: "Khát nhiều, tiểu nhiều, sụt cân đi kèm nước xanh: nên xét nghiệm đường huyết ngay hôm nay hoặc ngày mai.",
    clear: "Khát nhiều, tiểu nhiều, sụt cân thì nên xét nghiệm máu sớm, kể cả khi nước trắng.",
  },
  diabetes: {
    blue: "Bạn đã có tiểu đường: hãy đo lại bằng máy đo đường huyết và làm theo dặn dò của bác sĩ. Không tự chỉnh thuốc theo màu nước.",
    clear: "Bạn đã có tiểu đường: màu nước không thay cho máy đo đường huyết. Không tự chỉnh thuốc theo màu nước.",
  },
  sugarDrug: {
    blue: "Thuốc nhóm SGLT2 (dapagliflozin, empagliflozin…) tự thải đường qua nước tiểu, nên nước xanh dù đường huyết ổn. Nếu thuốc của bạn thuộc nhóm này thì không dùng GlucoScent: hãy theo dõi bằng máy đo, không tự ngưng thuốc.",
    clear: "Nếu thuốc của bạn thuộc nhóm SGLT2 (dapagliflozin, empagliflozin…) thì không dùng GlucoScent, vì thuốc tự thải đường qua nước tiểu nên màu nước không còn đáng tin. Hãy theo dõi bằng máy đo, không tự đổi thuốc.",
  },
  kidney: {
    blue: "Bệnh thận có thể làm đường ra nước tiểu dù đường huyết không cao. Hãy dựa vào xét nghiệm máu và hỏi bác sĩ đang điều trị.",
    clear: "Bệnh thận làm màu nước kém tin cậy. Hãy dựa vào xét nghiệm máu và hỏi bác sĩ đang điều trị.",
  },
  vitaminC: {
    blue: "Vitamin C liều cao có thể làm màu nhạt đi, nên mức thật có thể cao hơn mức bạn thấy.",
    clear: "Vitamin C liều cao có thể gây âm tính giả. Hãy đọc lại vào ngày không dùng liều cao.",
  },
  cleaner: {
    blue: "Đừng tính lần này: chất tẩy và viên xanh khử mùi có thể tự làm nước đổi màu. Xả 2–3 lần cho nước trong hẳn rồi đọc lại.",
    clear: "Chất tẩy có thể làm hỏng phản ứng màu. Xả 2–3 lần cho nước trong hẳn rồi đọc lại.",
  },
};

export type AdviceTone = "ok" | "watch" | "soon";

export type Advice = {
  level: number;
  /** Mức đường trong nước tiểu bằng lời. */
  sugar: string;
  title: string;
  tone: AdviceTone;
  steps: string[];
  cautions: Array<{ id: SituationId; label: string; text: string }>;
};

/**
 * Ba nhóm hướng dẫn theo mức màu (dùng cho trang "Lưu ý" và mọi câu trả lời về kết quả).
 * Mốc "3 ngày liên tiếp" theo đúng video hướng dẫn; màu đậm thì đi kiểm tra sớm hơn.
 */
export const LEVEL_GUIDES: Array<{ tone: AdviceTone; levels: number[]; title: string; steps: string[] }> = [
  {
    tone: "ok",
    levels: [0],
    title: "Không phát hiện đường trong nước tiểu",
    steps: [
      "Tiếp tục theo dõi như bình thường.",
      "Nước trong chưa chắc là khỏe: có nguy cơ, hoặc hay khát, tiểu nhiều, sụt cân thì vẫn nên xét nghiệm máu.",
    ],
  },
  {
    tone: "watch",
    levels: [1, 2],
    title: "Có dấu hiệu đường trong nước tiểu",
    steps: [
      "Xem lại ở các lần đi vệ sinh tiếp theo và loại trừ những tình huống gây sai.",
      "Đổi màu 3 ngày liên tiếp: đến ngay cơ sở y tế để bác sĩ kiểm tra.",
    ],
  },
  {
    tone: "soon",
    levels: [3, 4],
    title: "Dấu hiệu đường trong nước tiểu rõ",
    steps: [
      "Không đợi đủ 3 ngày: đo đường huyết trong hôm nay hoặc ngày mai, tại cơ sở y tế hoặc bằng máy đo.",
      "Ghi lại mức màu và thời điểm đọc để bác sĩ tham khảo.",
    ],
  },
];

export function adviceFor(level: number, situations: readonly SituationId[] = []): Advice {
  const guide = LEVEL_GUIDES.find((g) => g.levels.includes(level)) ?? LEVEL_GUIDES[0];
  const tone = situations.includes("symptoms") ? "soon" : guide.tone;
  return {
    level,
    sugar: SUGAR_LEVELS[level],
    title: guide.title,
    tone,
    steps: tone === "soon" ? [...guide.steps, `Nếu có ${EMERGENCY_SIGNS}: gọi 115 ngay.`] : guide.steps,
    cautions: situations.map((id) => ({ id, label: situationLabel(id), text: CAUTION[id][level > 0 ? "blue" : "clear"] })),
  };
}

export const NOT_BLOOD_SUGAR =
  "Kết quả chỉ để tầm soát cảnh báo sớm ban đầu: màu nước cho biết đường trong nước tiểu ở mức ước lượng, không phải chỉ số đường huyết và không thay thế xét nghiệm hay chẩn đoán.";

/** Giải thích một mức màu bằng lời (định dạng RichText). */
export function adviceText(level: number, situations: readonly SituationId[] = []) {
  const advice = adviceFor(level, situations);
  return [
    `**Mức ${level}/${COLOR_SCALE.length - 1}, ${COLOR_SCALE[level].name}.** Đường trong nước tiểu: **${advice.sugar.toLowerCase()}**.`,
    ...advice.cautions.map((c) => `- **${c.label}:** ${c.text}`),
    ...advice.steps.map((s) => `- ${s}`),
    "",
    NOT_BLOOD_SUGAR,
  ].join("\n");
}

/** Lưu ý cho tình huống khi chưa biết mức màu. */
export function situationText(situations: readonly SituationId[]) {
  return [
    ...situations.flatMap((id) => [
      `**${situationLabel(id)}:**`,
      `- Nếu nước chuyển xanh: ${CAUTION[id].blue}`,
      `- Nếu nước vẫn trắng: ${CAUTION[id].clear}`,
    ]),
    "",
    NOT_BLOOD_SUGAR,
  ].join("\n");
}

export type FalseCase = {
  title: string;
  why: string;
  action: string;
  /** Đã có thẻ riêng ở trang "Lưu ý" nên không liệt kê lại trong danh sách ở đó. */
  own?: true;
};

/** Nước chuyển xanh nhưng đường huyết có thể không cao. */
export const FALSE_POSITIVES: FalseCase[] = [
  {
    title: "Vừa dùng chất tẩy hoặc viên xanh khử mùi",
    why: "Chất tẩy chứa clo, oxy già có thể tự gây đổi màu, còn viên xanh nhuộm xanh sẵn nước.",
    action: "Xả 2–3 lần cho nước trong hẳn rồi mới đọc. Không dùng chung viên xanh.",
  },
  {
    title: "Đang uống thuốc tiểu đường nhóm SGLT2",
    why: "Nhóm thuốc này (dapagliflozin, empagliflozin…) tự thải đường qua nước tiểu, nên nước xanh dù đường huyết ổn.",
    action: "Theo dõi bằng máy đo đường huyết, không tự ngưng thuốc. Chưa rõ thuốc của mình thuộc nhóm nào thì hỏi bác sĩ hoặc dược sĩ.",
    own: true,
  },
  {
    title: "Đang mang thai",
    why: "Thận dễ để đường ra nước tiểu hơn, kể cả khi đường huyết bình thường.",
    action: "Báo bác sĩ sản khoa.",
    own: true,
  },
  {
    title: "Thận thải đường bẩm sinh hoặc bệnh thận",
    why: "Đường ra nước tiểu dù đường huyết không cao.",
    action: "Nếu xanh lặp lại mà đường huyết bình thường, nhờ bác sĩ kiểm tra thận.",
  },
  {
    title: "Vừa ăn nhiều đồ ngọt, đang\u00a0ốm\u00a0nặng hoặc dùng corticoid",
    why: "Đường huyết có thể tăng một thời gian mà chưa phải tiểu đường.",
    action: "Ăn nhiều đồ ngọt: đọc lại vào hôm sau. Đang ốm hoặc dùng corticoid: báo bác sĩ, không tự ngưng thuốc.",
  },
  {
    title: "Thực phẩm, đồ uống làm đổi màu nước tiểu",
    why: "Thanh long đỏ, củ dền hay phẩm màu dễ làm sai lệch quan sát.",
    action: "Tránh trước khi theo dõi, đọc lại vào hôm sau.",
  },
  {
    title: "Nước còn lẫn từ lần dùng trước",
    why: "Màu bạn thấy có thể là của người dùng trước đó.",
    action: "Xả nước sau mỗi lần xem kết quả.",
  },
];

/** Nước vẫn trắng nhưng vẫn có thể có vấn đề. */
export const FALSE_NEGATIVES: FalseCase[] = [
  {
    title: "Dùng Vitamin C liều cao hoặc aspirin",
    why: "Hai loại này có thể cản phản ứng đổi màu.",
    action: "Đọc lại vào ngày không dùng. Thuốc bác sĩ kê thì không tự ngưng.",
  },
  {
    title: "Đường huyết tăng nhưng chưa đủ cao",
    why: "Thận thường chỉ để đường ra nước tiểu khi đường huyết vượt khoảng 180 mg/dL (10 mmol/L). Ngưỡng này khác nhau ở mỗi người.",
    action: "Có nguy cơ hoặc triệu chứng thì vẫn xét nghiệm máu, kể cả khi nước luôn trắng.",
  },
  {
    title: "Nước tiểu loãng hoặc quá ít",
    why: "Uống nhiều nước làm đường trong nước tiểu bị pha loãng.",
    action: "Đọc thêm ở một lần khác trong ngày.",
  },
  {
    title: "Đọc quá sớm hoặc xả quá nhanh",
    why: "Màu cần 30 giây đến 1 phút để hiện rõ.",
    action: "Đợi đủ thời gian, xem màu rồi mới xả.",
  },
  {
    title: "Viên mới thả, sắp\u00a0tan\u00a0hết, bị ẩm hoặc hết hạn",
    why: "Lớp phủ trong lòng bồn chưa đều, quá mỏng hoặc đã yếu đi.",
    action: "Viên mới: đợi 10 phút rồi xả một lần. Còn lại: thay viên mới.",
  },
];

/** An toàn khi dùng, theo video hướng dẫn và vỏ hộp. */
export const SAFETY = [
  { id: "swallow", text: "Không nuốt. Lỡ nuốt thì đi khám ngay, mang theo vỏ hộp." },
  { id: "children", text: "Để xa tầm tay trẻ em và vật nuôi." },
  { id: "cleaner", text: "Không dùng cùng chất tẩy khác." },
  { id: "hands", text: "Rửa tay sau khi cầm viên. Dính mắt thì rửa với nhiều nước." },
  { id: "store", text: "Cất nơi khô ráo, thoáng mát, dưới 30\u00a0°C, tránh nắng." },
] as const;

export const PREGNANCY_GUIDE = [
  { title: "Vẫn dùng được", text: "Viên nén nằm trong két nước. Bạn không phải uống, không lấy máu và không cần thêm thao tác nào." },
  { title: "Nước chuyển xanh", text: CAUTION.pregnant.blue },
  { title: "Nước vẫn trắng", text: CAUTION.pregnant.clear },
  { title: "Đi khám ngay", text: `Khi khát nhiều, mệt lả, nôn nhiều, nhìn mờ hoặc thấy thai máy ít đi. Đừng chờ đọc lại màu nước.` },
];

export const MEDICAL_SOURCES = [
  { label: "StatPearls – Đường niệu", href: "https://www.ncbi.nlm.nih.gov/books/NBK557441/" },
  { label: "MedlinePlus – Tầm soát tiểu đường thai kỳ", href: "https://medlineplus.gov/ency/article/007562.htm" },
  { label: "GPnotebook – Đường niệu trong thai kỳ", href: "https://gpnotebook.com/en-GB/pages/obstetrics/glycosuria-in-pregnancy" },
  { label: "LabCE – Dương tính giả, âm tính giả", href: "https://www.labce.com/spg506344_false_positive_and_negative_urine_glucose_results.aspx" },
];
