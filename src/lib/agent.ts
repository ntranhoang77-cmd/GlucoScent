import { ACTION, type KnowledgeAction } from "./assistant";
import type { ChatTurn } from "./chatInput";
import { followUp } from "./followUp";
import { SOURCES, type Source } from "./health";
import { COMMON } from "./health/common";
import { explainNumbers } from "./health/numbers";
import { KNOWLEDGE, entryById, findEntries, questionsOf, type KnowledgeEntry } from "./knowledge";
import { EMERGENCY_TEXT, SITUATIONS, adviceText, isSituation, situationText, type SituationId } from "./medical";
import { bareIntent } from "./intent";
import { urgentReply } from "./urgent";
import { cleanPrefill, type OrderPrefill } from "./orderPrefill";
import { PLAN_SIZES, PROVINCES, isPlanSize } from "./registerSchema";
import { PRICE_PER_FLUSH, SITE, formatVnd } from "./site";
import { crisisReply, smallTalk } from "./smalltalk";
import { expandShorthand, normalizeVi } from "./text";

/**
 * Trợ lý GlucoScent: các công cụ của agent và bộ trả lời tại chỗ.
 *
 * Cùng một bộ công cụ được dùng ở hai nơi:
 * - /api/chat: mô hình AI tự chọn công cụ (AGENT_TOOLS → runTool).
 * - planAnswer: khi chưa có AI, chọn công cụ theo luật và tìm trong kho kiến thức.
 */

/** Mỗi dòng JSON trong luồng trả lời của /api/chat. */
export type AgentEvent =
  | { type: "mode"; mode: "ai" | "offline" }
  | { type: "step"; label: string }
  | { type: "text"; text: string }
  | { type: "actions"; actions: KnowledgeAction[] }
  | { type: "sources"; sources: Source[] }
  | { type: "suggest"; questions: string[] }
  | { type: "prefill"; order: OrderPrefill };

type ToolResult = { text: string; events: AgentEvent[]; failed?: boolean };

/* ---------------- Công cụ ---------------- */

const LINK_IDS = Object.keys(ACTION) as Array<keyof typeof ACTION>;

export const AGENT_TOOLS = [
  {
    name: "explain_result",
    description:
      "Lấy hướng dẫn y tế đã được GlucoScent duyệt cho một mức màu nước, có tính tới tình huống của người dùng (mang thai, có triệu chứng, đã có tiểu đường, thuốc SGLT2, bệnh thận, vitamin C, chất tẩy). Luôn gọi trước khi giải thích một kết quả màu.",
    input_schema: {
      type: "object" as const,
      properties: {
        level: {
          type: "integer",
          enum: [0, 1, 2, 3, 4],
          description: "0 trắng/trong, 1 xanh nhạt, 2 xanh vừa, 3 xanh dương, 4 xanh biển đậm. Chỉ dùng mức người dùng đã nêu, không tự đoán.",
        },
        situations: { type: "array", items: { type: "string", enum: SITUATIONS.map((s) => s.id) }, description: "Các tình huống người dùng đã kể." },
      },
      required: ["level"],
    },
  },
  {
    name: "explain_numbers",
    description:
      "So chỉ số mà người dùng TỰ CUNG CẤP (HbA1c, đường huyết, huyết áp, chiều cao và cân nặng, vòng eo) với ngưỡng tham khảo đã công bố. Luôn gọi trước khi nhận xét một chỉ số. Không dùng cho màu nước.",
    input_schema: {
      type: "object" as const,
      properties: {
        statement: { type: "string", description: "Câu nêu chỉ số, đủ thời điểm đo và hoàn cảnh nếu có, ví dụ: 'đường huyết lúc đói 7.2 mmol/L, đang mang thai'." },
      },
      required: ["statement"],
    },
  },
  {
    name: "estimate_usage",
    description: "Tính một viên dùng được tối đa khoảng bao lâu và tốn bao nhiêu tiền theo số lần xả mỗi ngày của gia đình.",
    input_schema: {
      type: "object" as const,
      properties: {
        flushes_per_day: { type: "number", description: "Tổng số lần xả mỗi ngày của cả nhà. Nếu chỉ biết số người, tạm tính 5 lần mỗi người và nói rõ đó là tạm tính." },
      },
      required: ["flushes_per_day"],
    },
  },
  {
    name: "prefill_order",
    description:
      "Điền sẵn form đặt trước trên trang bằng thông tin người dùng đã tự cung cấp. KHÔNG gửi đơn: người dùng phải tự xem lại, tích đồng ý và bấm gửi. Chỉ gọi khi người dùng muốn đặt mua; bỏ trống trường chưa biết.",
    input_schema: {
      type: "object" as const,
      properties: {
        name: { type: "string", description: "Họ tên người nhận" },
        phone: { type: "string", description: "Số điện thoại Việt Nam" },
        province: { type: "string", description: "Tỉnh hoặc thành phố" },
        address: { type: "string", description: "Địa chỉ nhận hàng" },
        months: { type: "integer", enum: [...PLAN_SIZES], description: "Số viên trong gói" },
        note: { type: "string", description: "Ghi chú của khách" },
      },
    },
  },
  {
    name: "show_links",
    description: "Hiện tối đa 3 nút dẫn tới đúng mục trên website để người dùng xem thêm hoặc làm bước tiếp theo.",
    input_schema: {
      type: "object" as const,
      properties: { links: { type: "array", items: { type: "string", enum: LINK_IDS } } },
      required: ["links"],
    },
  },
];

const fail = (text: string): ToolResult => ({ text, events: [], failed: true });
const asRecord = (value: unknown) => (value && typeof value === "object" ? (value as Record<string, unknown>) : {});

export function runTool(name: string, rawInput: unknown): ToolResult {
  const input = asRecord(rawInput);
  switch (name) {
    case "explain_result": {
      const level = Number(input.level);
      if (!Number.isInteger(level) || level < 0 || level > 4) return fail("Mức màu phải là số nguyên từ 0 đến 4.");
      return explainResult(level, Array.isArray(input.situations) ? input.situations.filter(isSituation) : []);
    }
    case "explain_numbers":
      return readNumbers(String(input.statement ?? "").slice(0, 400)) ?? fail("Không thấy chỉ số nào đọc được. Hãy hỏi lại người dùng con số, đơn vị và thời điểm đo.");
    case "estimate_usage":
      return estimateUsage(Number(input.flushes_per_day));
    case "prefill_order":
      return prefillOrder(input);
    case "show_links": {
      const links = Array.isArray(input.links) ? LINK_IDS.filter((id) => (input.links as unknown[]).includes(id)).slice(0, 3) : [];
      return links.length
        ? { text: "Đã hiện nút.", events: [{ type: "actions", actions: links.map((id) => ACTION[id]) }] }
        : fail("Không có nút nào khớp.");
    }
    default:
      return fail(`Không có công cụ ${name}.`);
  }
}

function explainResult(level: number, situations: SituationId[]): ToolResult {
  const actions = [
    ...(situations.includes("pregnant") ? [ACTION.pregnancy] : []),
    level > 0 || situations.includes("symptoms") ? ACTION.doctor : ACTION.falseResults,
  ];
  return {
    text: adviceText(level, situations),
    events: [
      { type: "step", label: situations.length ? "Đã đối chiếu thang màu và tình huống của bạn" : "Đã đối chiếu thang màu" },
      { type: "actions", actions },
      { type: "suggest", questions: questionsOf(level > 0 ? ["false-results", "dm-tests", "clinic"] : ["false-results", "dm-risk", "screening"]) },
    ],
  };
}

function readNumbers(statement: string): ToolResult | null {
  const found = explainNumbers(statement);
  return (
    found && {
      text: found.text,
      events: [
        { type: "step", label: found.label },
        ...(found.doctor ? [{ type: "actions" as const, actions: [ACTION.doctor] }] : []),
        ...(found.sources.length ? [{ type: "sources" as const, sources: found.sources.map((id) => SOURCES[id]) }] : []),
        { type: "suggest", questions: questionsOf(found.next) },
      ],
    }
  );
}

function estimateUsage(flushesPerDay: number): ToolResult {
  const n = Math.round(flushesPerDay);
  if (!(n >= 1 && n <= 500)) return fail("Số lần xả mỗi ngày phải từ 1 đến 500.");
  const days = Math.floor(SITE.flushesPerTablet / n);
  return {
    text: [
      `Với khoảng **${n} lần xả mỗi ngày**:`,
      `- Một viên (lên tới ${SITE.flushesPerTablet} lần xả) dùng được tối đa khoảng **${days} ngày**.`,
      `- Chi phí khoảng **${formatVnd(n * PRICE_PER_FLUSH)} mỗi ngày**, tức chỉ ${formatVnd(PRICE_PER_FLUSH)} mỗi lần xả.`,
      ...(days < 30 ? ["- Để đỡ phải đặt lại, bạn có thể chọn gói 3 hoặc 6 viên."] : []),
      "Đây là ước tính, thời gian thực tế tùy số lần xả của gia đình.",
    ].join("\n"),
    events: [
      { type: "step", label: "Đã tính theo số lần xả" },
      { type: "actions", actions: [ACTION.order] },
    ],
  };
}

const ORDER_FIELDS = [
  ["name", "họ tên"],
  ["phone", "số điện thoại"],
  ["province", "tỉnh/thành"],
  ["address", "địa chỉ nhận hàng"],
] as const;

function prefillOrder(input: unknown): ToolResult {
  const order = cleanPrefill(input);
  const filled = [
    ...(order.months ? [`gói ${order.months} viên (${formatVnd(order.months * SITE.pricePerTablet)})`] : []),
    ...ORDER_FIELDS.flatMap(([key, label]) => (order[key] ? [`${label}: ${order[key]}`] : [])),
  ];
  const missing = ORDER_FIELDS.flatMap(([key, label]) => (order[key] ? [] : [label]));
  return {
    text: [
      filled.length ? "Mình đã điền sẵn đơn đặt trước cho bạn:" : "Mình đã mở sẵn đơn đặt trước cho bạn.",
      ...filled.map((f) => `- ${f[0].toUpperCase()}${f.slice(1)}`),
      ...(missing.length ? [`Bạn điền thêm ${missing.join(", ")} nhé.`] : []),
      "Đơn **chưa được gửi**: hãy xem lại, tích đồng ý rồi bấm **Gửi đăng ký đặt trước**.",
    ].join("\n"),
    events: [
      { type: "step", label: "Đã điền sẵn đơn đặt trước" },
      { type: "prefill", order },
      { type: "actions", actions: [{ ...ACTION.order, label: "Xem lại và gửi đơn" }] },
    ],
  };
}

/* ---------------- Trả lời tại chỗ (không cần AI) ---------------- */

const has = (q: string, phrases: readonly string[]) => phrases.some((p) => q.includes(` ${p} `));

const EMERGENCY = ["lo mo", "hon me", "bat tinh", "ngat xiu", "co giat", "kho tho", "tho nhanh", "tho gap", "non nhieu", "non lien tuc", "li bi", "me sang", "hoi tho mui trai cay", "hoi tho co mui trai cay"];
const STROKE_OR_HEART = ["meo mieng", "yeu nua nguoi", "liet nua nguoi", "te nua nguoi", "noi kho", "noi ngong", "dau nguc", "dau that nguc", "tuc nguc"];
const HEART_TEXT =
  "**Đau ngực, khó thở, méo miệng, yếu hoặc tê nửa người, nói khó có thể là nhồi máu cơ tim hoặc đột quỵ: gọi 115 ngay**, kể cả khi dấu hiệu chỉ thoáng qua.\n- Ghi lại giờ bắt đầu có dấu hiệu để báo nhân viên y tế.\n- Để người bệnh nằm nghỉ, không cho ăn uống, không tự lái xe đi viện.";

const SITUATION_WORDS: Array<[SituationId, readonly string[]]> = [
  ["pregnant", ["mang thai", "mang bau", "co bau", "me bau", "ba bau", "bau", "thai ky", "co thai", "thai phu"]],
  ["symptoms", ["khat", "khat nuoc", "tieu nhieu", "di tieu nhieu", "sut can", "nhin mo", "mo mat"]],
  ["diabetes", ["bi tieu duong", "mac tieu duong", "benh tieu duong", "co tieu duong", "dai thao duong", "thuoc tieu duong", "tiem insulin"]],
  ["sugarDrug", ["sglt2", "thuoc thai duong", "thuoc tieu duong", "dapagliflozin", "empagliflozin", "forxiga", "jardiance"]],
  ["kidney", ["benh than", "suy than", "than yeu", "chay than"]],
  ["vitaminC", ["vitamin c", "vit c", "c sui"]],
  ["cleaner", ["chat tay", "nuoc tay", "thuoc tay", "vien xanh", "khu mui", "tay bon cau", "co bon cau"]],
];

function parseSituations(q: string): SituationId[] {
  // "Tôi có bị tiểu đường không?" là câu hỏi, chưa phải là đã có bệnh.
  const asking = / co (bi|mac|phai|benh)?( \w+){0,3} (khong|chua) /.test(q);
  const weeks = / thai (?:duoc |ky )?\d{1,2} (?:tuan|thang) /.test(q);
  return SITUATION_WORDS.filter(([id, words]) => (has(q, words) && !(id === "diabetes" && asking)) || (id === "pregnant" && weeks)).map(([id]) => id);
}

/** Mức màu người dùng nêu ("mức 2", "2/4" hoặc tên màu); không rõ → null. */
export function parseLevel(text: string): number | null {
  const q = ` ${normalizeVi(text)} `;
  const digit = q.match(/ muc (?:mau |so |do )?([0-4]) /)?.[1] ?? text.match(/(?<!\d)([0-4])\s*\/\s*4(?!\d)/)?.[1];
  if (digit) return Number(digit);
  if (/ xanh (bien )?(rat )?(dam|den) | dam den /.test(q)) return 4;
  if (/ xanh (\w+ )?nhat | hoi xanh /.test(q)) return 1;
  if (/ xanh vua /.test(q)) return 2;
  if (/ xanh (duong|ro) /.test(q)) return 3;
  if (/ khong (bi |thay |co )?(doi|chuyen|len) mau | (van|mau|nuoc) trang | trong suot | nuoc (van )?trong (?!bon|long|ket|do|nha)/.test(q)) return 0;
  return null;
}

const FOLLOW_UP = ["nen lam gi", "lam gi tiep", "co sao khong", "sao khong", "nguy hiem khong", "phai lam sao", "lam sao bay gio", "thi sao"];
/** Câu hỏi có nhắc tới sản phẩm hoặc màu nước (để không lẫn với câu hỏi về bệnh). */
const WATER_WORDS = ["glucoscent", "nuoc", "mau", "xanh", "trang", "vien", "vien nen", "ket qua", "bon cau", "doi mau", "am tinh", "duong tinh", "san pham"];

const USAGE_WORDS = ["bao lau", "bao nhieu ngay", "may ngay", "may vien", "bao nhieu vien", "chi phi", "ton", "het bao nhieu", "dung duoc", "tiet kiem"];
const FLUSHES_PER_PERSON = 5;

function parseUsage(q: string): { flushes: number; assumed: boolean } | null {
  const number = (re: RegExp) => Number(q.match(re)?.[1] ?? 0);
  const people = number(/ (\d{1,2}) (?:nguoi|thanh vien|nhan khau|mieng an) /);
  const each = number(/ (?:moi|mot|1) nguoi (?:\w+ ){0,3}?(\d{1,2}) lan /);
  const flushing = has(q, ["xa", "vien", "di ve sinh", "bon cau", "glucoscent", ...USAGE_WORDS]);
  if (each && flushing) return { flushes: each * Math.max(1, people), assumed: false };
  if (each && people) return { flushes: each * people, assumed: false };
  const perDay = number(/ (\d{1,3}) lan (?:xa )?(?:moi |mot |1 |tren )?ngay /) || number(/ (?:moi|mot|1) ngay (?:\w+ ){0,5}?(\d{1,3}) lan /);
  if (perDay && flushing) return { flushes: perDay, assumed: false };
  return people && has(q, USAGE_WORDS) ? { flushes: people * FLUSHES_PER_PERSON, assumed: true } : null;
}

const BUY_VERBS = ["dat mua", "dat hang", "dat truoc", "dat don", "dang ky mua", "mua", "len don", "chot don", "dat giup", "dat cho", "dat goi", "lay goi", "order"];
const BUY_INTENT = ["minh muon", "toi muon", "em muon", "minh can", "cho minh", "cho toi", "cho em", "giup minh", "giup toi", "giup em", "len don", "chot don", "dat ngay", "mua ngay"];
/** Mua thứ khác (máy đo, thuốc, que thử…) thì không phải đặt GlucoScent. */
const OTHER_GOODS = ["may do", "que thu", "thuoc", "insulin", "sua", "bao hiem", "gao", "duong an kieng"];
/** "Đặt 1 viên thử", "lấy 3 gói", "lấy cho mình 6 viên". */
const BUY_COUNT = / (?:dat|lay|mua) (?:(?:cho|giup) \w+ |thu |truoc )?(?:\d{1,4}|mot|hai|ba|bon|sau) (?:vien|goi|hop|bo) /;
/** Hỏi giá hoặc hỏi cần mấy viên thì chưa phải đặt. */
const JUST_ASKING = ["giam gia", "khuyen mai", "uu dai", "re hon", "bao nhieu tien", "gia bao nhieu", "het bao nhieu", "gia the nao", "may vien", "bao nhieu vien"];
const PROVINCE_ALIASES: Array<[string, readonly string[]]> = [
  ["TP. Hồ Chí Minh", ["ho chi minh", "sai gon", "tphcm", "hcm", "tp hcm"]],
  ...PROVINCES.filter((p) => !p.startsWith("TP.")).map((p): [string, readonly string[]] => [p, [normalizeVi(p)]]),
];

/** "mùa", "mưa", "múa" bỏ dấu đều thành "mua": câu có dấu mà không viết đúng "mua" thì không phải mua hàng. */
const notBuying = (text: string) => {
  const t = text.normalize("NFC");
  return /(?<!\p{L})m(?:ùa|ưa|úa)(?!\p{L})/iu.test(t) && !/(?<!\p{L})mua(?!\p{L})/iu.test(t);
};

/** Không có "năm": bỏ dấu thì "năm viên" trùng với "nằm viện". */
const COUNT_WORDS: Record<string, number> = { mot: 1, hai: 2, ba: 3, bon: 4, sau: 6 };

/** Số viên khách nhắn: "3 viên", "hai viên". Ai quen gọi "gói 3 tháng" thì hiểu là 3 viên và được báo lại (sizeNote). */
function askedSize(q: string) {
  const [, count = "", unit] = q.match(/ (\d{1,4}) (vien|thang) /) ?? q.match(/ (mot|hai|ba|bon|sau) (vien) /) ?? [];
  return { size: COUNT_WORDS[count] ?? Number(count), byMonth: unit === "thang" };
}

/** Khách nhắn theo tháng, hoặc số viên không có gói tương ứng: nói rõ để khách tự chọn lại trên form. */
function sizeNote(q: string) {
  const { size, byMonth } = askedSize(q);
  if (!size || (isPlanSize(size) && !byMonth)) return "";
  return isPlanSize(size)
    ? `Gói tính theo số viên, không theo tháng, nên mình chọn sẵn gói ${size} viên. Bạn đổi lại được trên form.\n\n`
    : `Hiện có gói ${PLAN_SIZES.slice(0, -1).join(", ")} và ${PLAN_SIZES.at(-1)} viên. Cần số khác thì bạn chọn gói gần nhất rồi ghi vào ô ghi chú nhé.\n\n`;
}

function parseOrder(text: string, asked: string): OrderPrefill | null {
  const q = notBuying(text) ? asked.replace(/ mua(?= )/g, "") : asked;
  if (!(has(q, BUY_VERBS) || BUY_COUNT.test(q)) || has(q, OTHER_GOODS)) return null;
  const phone = text.match(/(?:\+?84|0)(?:[\s.-]?\d){9}(?!\d)/)?.[0];
  const { size } = askedSize(q);
  const name = text.match(/(?:tên(?: (?:mình|tôi|em))?(?: là)?:?|mình là|tôi là|em là)\s+(\p{Lu}\p{L}*(?:\s+\p{Lu}\p{L}*){0,4})/u)?.[1];
  const address = text.match(/địa chỉ(?: là)?:?\s*([^\n;]{5,}?)(?=\s*(?:[;\n]|, ?(?:sđt|số điện thoại|đt)|\.\s|\.?$))/iu)?.[1];
  if (!phone && !isPlanSize(size) && !name && !has(q, BUY_INTENT) && !BUY_COUNT.test(q)) return null;
  if (!phone && !name && has(q, JUST_ASKING)) return null;
  return cleanPrefill({ phone, months: size, name, address, province: PROVINCE_ALIASES.find(([, words]) => has(q, words))?.[0] });
}

/** Vừa mở đơn xong, người dùng nhắn tiếp họ tên, số điện thoại, địa chỉ: gộp với câu đặt hàng trước đó. */
function continueOrder(turns: readonly ChatTurn[]): OrderPrefill | null {
  const said = turns.filter((t) => t.role === "user").slice(-4).map((t) => t.content);
  const now = said.at(-1) ?? "";
  if (now.includes("?") || now.length > 200 || !/(?:\+?84|0)(?:[\s.-]?\d){9}(?!\d)|(?<!\p{L})(?:tên|địa chỉ|mình là|tôi là|em là)(?!\p{L})/iu.test(now)) return null;
  const start = said.findIndex((text) => parseOrder(text, ` ${normalizeVi(expandShorthand(text))} `));
  if (start < 0 || start === said.length - 1) return null;
  const all = said.slice(start).join("; ");
  return parseOrder(all, ` ${normalizeVi(expandShorthand(all))} `);
}

/** Mức màu và tình huống đã nhắc ở vài câu hỏi trước, để hiểu các câu hỏi nối tiếp. */
function recall(turns: readonly ChatTurn[]) {
  const recent = turns.filter((t) => t.role === "user").slice(-3).reverse();
  const level = recent.map((t) => parseLevel(t.content)).find((l) => l !== null) ?? null;
  return { level, situations: recent.flatMap((t) => parseSituations(` ${normalizeVi(t.content)} `)) };
}

/**
 * Điểm tìm kiếm: từ SURE trở lên thì trả lời ngay. Câu ít từ lạ và có một mục trội hẳn thì chỉ cần LIKELY.
 * Thấp hơn thì hỏi lại "có phải bạn muốn hỏi" (từ GUESS) hoặc tra cứu thêm.
 */
export const SURE = 0.44;
const LIKELY = 0.3;
const GUESS = 0.24;

/** Vế câu là một câu hỏi thật sự, không phải phần kể thêm. */
const ASKING = / (gi|nao|sao|khong|may|bao nhieu|dau|chua|bao lau|cach|gia|duoc|khi nao|the nao|tai sao) /;

type Match = { entry: KnowledgeEntry; score: number; strange: number; missing: number; evidence: number };

const DISEASE = / (tieu duong|dai thao duong|duong huyet|dai duong|benh nay|(?:type|tuyp|tip|loai) [12]) /;

/** Câu hỏi có nhắc tới bệnh tiểu đường ("đại dương" bỏ dấu cũng thành "dai duong" nên phải loại ra). */
const aboutDisease = (question: string, q: string) => DISEASE.test(q) && !/đại dương/iu.test(question.normalize("NFC"));

const PRODUCT = / (glucoscent|san pham|vien|vien nen|bon cau|toilet|ket nuoc|nuoc xanh|mau nuoc|shop|don hang|giao hang|ship|dat mua|dat hang|lan xa) /;
/** "Mẹ bầu có dùng được không?": dùng gì không nói rõ thì hiểu là dùng GlucoScent. */
const USE_IT = / (dung|xai|su dung) (duoc |on )?(khong|chua) /;

/** Kết quả tìm kiếm; `usable` = đủ rõ để trả lời thẳng (mục về bệnh thì câu hỏi phải nhắc tới bệnh). */
function search(question: string): Array<Match & { usable: boolean; onTopic: boolean }> {
  const q = ` ${normalizeVi(expandShorthand(question))} `;
  const disease = aboutDisease(question, q);
  const product = PRODUCT.test(q) || (!disease && USE_IT.test(q));
  const prior = (e: KnowledgeEntry) => (product === disease ? 1 : product === !e.topic ? 1.04 : 0.86);
  return findEntries(question, 8)
    .map((h) => {
      const { anchor } = h.entry;
      return { ...h, score: h.score * prior(h.entry), onTopic: disease || product, usable: !anchor || (anchor === true ? disease : has(q, anchor)) };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}

function isClear(hits: Match[], top: Match & { onTopic?: boolean }) {
  // Câu không nhắc gì tới bệnh hay sản phẩm thì phải khớp rõ hơn hẳn ("cách nấu phở bò" không phải câu hỏi về ăn kiêng).
  if (!top.onTopic) return top.score * (1 - top.strange) >= SURE && (Array.isArray(top.entry.anchor) || top.missing <= 0.3);
  const second = hits.find((h) => h.entry.id !== top.entry.id)?.score ?? 0;
  return top.score >= SURE || (top.score >= LIKELY && top.strange <= 0.4 && top.score - second >= 0.03);
}

/**
 * Đường huyết đang THẤP thì cần ăn đường ngay, đang CAO thì phải tránh. Nhầm hai bên là nguy hiểm nên xét bằng luật riêng.
 * "Muốn hạ đường huyết" là muốn giảm, không phải đang bị thấp.
 */
const SUGAR_HIGH = / duong(?: huyet| trong mau)? (?:\w+ ){0,2}?(?:cao|tang|vot)(?= )/;
const WANTS_LOWER = / (?:muon|cach|de|giup|meo|thuoc|lam sao|lam the nao|lam gi) (?:de |nao |nhanh |lam |cho )*(?:ha|giam) (?:nhanh )?duong | (?:muon|cach|de|giup|cho|lam sao) (?:\w+ ){0,3}?duong(?: huyet| trong mau)? (?:\w+ )?(?:ha|giam|xuong)(?= )/;
const SUGAR_LOW = / (?:(?:bi|dang|hay|khi|luc|neu) ha|tut) duong |(?<! tieu| thao) duong(?: huyet| trong mau)? (?:\w+ ){0,2}?(?:ha|tut)(?= )(?! duoc| xuong duoc| can | huyet ap| noi| long| giang| tinh| nam| dong)| duong (?:huyet|trong mau) (?:\w+ ){0,2}?thap(?= )| duong(?: huyet)? (?:\w+ ){0,2}?xuong (?:qua |rat )?thap | (?:insulin|thuoc tieu duong|thuoc ha duong(?: huyet)?) (?:\w+ ){0,5}?(?:run tay|run ray|bun run|mo hoi|muon xiu|la nguoi) /;
/** Các mục vẫn được trả lời khi câu hỏi nhắc tới hạ đường huyết, vì chính các mục này nói về nguyên nhân gây hạ. */
const EXPLAINS_LOW = new Set(["low-sugar", "alcohol", "fasting-diet", "exercise", "insulin", "medicines", "medicine-safety", "children", "elderly", "gdm", "travel"]);

function safeSugarTopic(q: string, top?: Match): string | null {
  const wantsLower = WANTS_LOWER.test(q) || SUGAR_HIGH.test(q);
  if (!wantsLower && SUGAR_LOW.test(q) && !/ chi so duong/.test(q) && !(top && EXPLAINS_LOW.has(top.entry.id))) return "low-sugar";
  return wantsLower && top?.entry.id === "low-sugar" ? "high-sugar" : null;
}

/** Các mục trả lời được câu hỏi: thường là một, hai khi câu hỏi có hai ý rõ ràng. */
export function matchEntries(question: string, previous?: string): { found: Match[]; close: Match[] } {
  const result = matchByWords(question, previous);
  // "Hả", "Hà Nội" bỏ dấu cũng thành "ha", không phải "hạ".
  const said = question.normalize("NFC").replace(/(?<!\p{L})h[ảàáã](?!\p{L})/giu, " ");
  const id = safeSugarTopic(` ${normalizeVi(expandShorthand(said))} `, result.found[0]);
  const entry = id ? entryById(id) : undefined;
  return entry ? { found: [{ entry, score: 1, strange: 0, missing: 0, evidence: 1 }], close: result.close } : result;
}

function matchByWords(question: string, previous?: string): { found: Match[]; close: Match[] } {
  const hits = search(question);
  let top = hits.find((h) => h.usable);

  const parts = question
    .split(/[?!;\n]+|\.\s+/u)
    .flatMap((part) => ((top?.score ?? 0) >= 0.72 ? [part] : part.split(/\s+và\s+|,\s+/iu)))
    .filter((part) => ASKING.test(` ${normalizeVi(expandShorthand(part))} `));
  if (parts.length > 1) {
    const each = parts.flatMap((c) => search(c).find((h) => h.usable && h.score >= 0.56) ?? []);
    const distinct = each.filter((h, i) => each.findIndex((x) => x.entry.id === h.entry.id) === i);
    if (distinct.length > 1) return { found: distinct.slice(0, 2), close: hits };
    if (distinct.length === 1 && distinct[0].score > (top?.score ?? 0)) top = distinct[0];
  }

  // "Thế còn tập thể dục?" khi đang nói về tiểu đường: hỏi về tập thể dục cho người tiểu đường.
  const other = previous && question.match(/^(?:(?:thế|vậy|à|rồi)\s+)*còn\s+(.{2,40}?)(?:\s+thì (?:sao|thế nào))?\s*[?.!]*$/iu)?.[1];
  if (other && !COMMON_IDS.has(search(previous)[0]?.entry.id ?? "")) {
    const about = search(`tiểu đường ${other}`).find((h) => h.usable);
    if (about && about.score >= SURE && about.score > (top?.score ?? 0)) return { found: [about], close: hits };
  }

  // Câu nối tiếp ngắn ("còn trái cây thì sao?"): ghép với câu hỏi trước rồi tìm lại.
  if (previous && (top?.score ?? 0) < 0.56 && question.trim().split(/\s+/).length <= 9) {
    const joined = search(`${previous} ${question}`);
    const before = search(previous)[0]?.entry.id;
    const fresh = joined.find((h) => h.usable && h.entry.id !== before);
    if (fresh && fresh.score >= SURE && fresh.score > (top?.score ?? 0)) top = fresh;
    // Hỏi tiếp trong cùng chủ đề ("còn xoài thì sao?" sau câu về trái cây).
    else if (top && top.entry.id === before && top.score >= LIKELY) return { found: [top], close: hits };
  }
  return top && isClear(hits, top) ? { found: [top], close: hits } : { found: [], close: hits.filter((h) => h.score >= GUESS) };
}

/** Mục tự nói đủ ăn gì, làm gì cho đúng tình huống đó; không chuyển sang lời khuyên chung. */
/** Bệnh thường gặp ngoài tiểu đường. */
const COMMON_IDS = new Set(COMMON.map((e) => e.id));
const SELF_CONTAINED = new Set(["blood-pressure", "low-sugar", "high-sugar", "dka", "sick-day", "gdm", "plan-pregnancy", "children", "kidney"]);
const NEEDS_TEST = new Set(["dm-symptoms", "self-check", "dm-risk", "screening", "dm-tests", "a1c", "targets", "urine-sugar", "ants"]);
const BASICS = new Set(["dm-what", "dm-types", "dm-type1", "dm-type2", "dm-cause", "dm-symptoms", "dm-risk", "prediabetes"]);

/** Chuyện đang nói ở các lượt trước: một mục kiến thức, một chỉ số, hoặc một mức màu nước. */
function contextOf(turns: readonly ChatTurn[]): { entry?: KnowledgeEntry; numbers?: boolean; level?: boolean } | null {
  for (const { content } of turns.slice(0, -1).filter((t) => t.role === "user").slice(-4).reverse()) {
    if (bareIntent(normalizeVi(expandShorthand(content)))) continue;
    const numbers = readNumbers(content);
    if (numbers) {
      const about = /huyết áp/iu.test(numbers.text) ? "blood-pressure" : /hạ đường huyết/iu.test(numbers.text) ? "low-sugar" : /BMI|vòng eo/iu.test(numbers.text) ? "weight" : "";
      return about ? { entry: entryById(about) } : { numbers: true };
    }
    if (parseLevel(content) !== null) return { level: true };
    const entry = matchEntries(content).found[0]?.entry;
    if (entry) return { entry };
  }
  return null;
}

/** Trả lời câu hỏi trống chủ đề theo chuyện đang nói. */
function answerInContext(q: string, turns: readonly ChatTurn[]): ToolResult | null {
  const intent = bareIntent(q);
  if (!intent) return null;
  const context = contextOf(turns);
  const topic = context?.entry;
  // Bệnh thường gặp: mỗi mục đã có sẵn "khi nào đi khám", nên chỉ lấy đúng phần được hỏi.
  if (topic && COMMON_IDS.has(topic.id)) {
    const wanted = intent === "doctor" || intent === "danger" ? /khám|115|cấp cứu|bệnh viện/iu : intent === "medicine" ? /thuốc|dược sĩ/iu : /./u;
    const lines = topic.answer.split("\n");
    const some = lines.filter((line) => wanted.test(line));
    const note = intent === "medicine" ? "\nMình không kê thuốc được. Bạn hỏi dược sĩ hoặc bác sĩ, nhớ nói bệnh nền và thuốc đang dùng nhé." : "";
    return answerWith([{ ...topic, answer: `**${topic.question}**\n${(some.length ? some : lines).join("\n")}${note}` }]);
  }
  const byIntent = () => {
    if (intent === "doctor") return "when-doctor";
    if (topic && (SELF_CONTAINED.has(topic.id) || (topic.id === "weight" && intent !== "cure"))) return topic.id;
    if (intent === "cure") return "cure";
    if (!context || context.level || (topic && !topic.sources)) return null;
    if (intent === "medicine") return "medicines";
    if (intent === "eat") return "food";
    if (intent === "todo") return context.numbers || NEEDS_TEST.has(topic?.id ?? "") ? "clinic" : null;
    return topic && BASICS.has(topic.id) ? "complications" : null;
  };
  const entry = entryById(byIntent() ?? "");
  return entry ? answerWith([entry]) : null;
}

/** Câu trả lời mở đầu bằng "Có", "Không", "Được" phải kèm câu hỏi, để không ai hiểu nhầm là đang nói về chuyện khác. */
const YES_NO = /^\**(?:Có|Không|Được|Nên|Chưa|Thường là|Tốt nhất)(?!\p{L})/u;

function answerWith(entries: KnowledgeEntry[]): ToolResult {
  const sources = entries.flatMap((e) => e.sources ?? []);
  const actions = entries.length > 1 ? entries.flatMap((e) => e.actions?.slice(0, 1) ?? []) : (entries[0].actions ?? []);
  const next = questionsOf([...new Set(entries.flatMap((e) => e.next))].filter((id) => !entries.some((e) => e.id === id)));
  return {
    text: entries.length > 1 ? entries.map((e) => `**${e.question}**\n${e.answer}`).join("\n\n") : `${YES_NO.test(entries[0].answer) ? `**${entries[0].question}**\n` : ""}${entries[0].answer}`,
    events: [
      ...(actions.length ? [{ type: "actions" as const, actions }] : []),
      ...(sources.length ? [{ type: "sources" as const, sources }] : []),
      ...(next.length ? [{ type: "suggest" as const, questions: next.slice(0, 3) }] : []),
    ],
  };
}

const ABOUT_HEALTH = ["tieu duong", "dai thao duong", "duong huyet", "duong", "insulin", "nuoc tieu", "benh", "hba1c", "glucoscent", "thuoc", "xet nghiem", "bac si", "suc khoe"];
const MEDICINE_QUESTION = / (uong|dung|tiem|mua) (\w+ ){0,2}thuoc | lieu (\w+ ){0,2}| thuoc (gi|nao) /;

const ABOUT_KNOWN = / (tieu duong|dai thao duong|duong huyet|glucoscent|san pham|vien|bon cau|mau nuoc|nuoc tieu|insulin|hba1c) /;

function unsure(q: string, close: Match[]): ToolResult {
  // Câu không liên quan ("cách học tiếng Anh") thì không gợi ý mục chỉ trùng vài từ chung chung.
  const related = ABOUT_KNOWN.test(q) ? close : close.filter((h) => h.missing <= 0.45);
  const questions = related.slice(0, 3).map((h) => h.entry.question);
  if (MEDICINE_QUESTION.test(q)) {
    return {
      text: "Mình không tư vấn thuốc hay liều dùng, vì cần biết rõ bệnh, chỉ số và thuốc bạn đang uống. Bạn hãy hỏi bác sĩ hoặc dược sĩ, và đừng tự ngưng hay đổi thuốc nhé.\nMình có thể giúp bạn hiểu chỉ số xét nghiệm, ăn uống, vận động và dấu hiệu cần đi khám.",
      events: [
        { type: "actions", actions: [ACTION.doctor] },
        { type: "suggest", questions: questions.length ? questions : questionsOf(["medicines", "medicine-safety", "clinic"]) },
      ],
    };
  }
  return {
    text: questions.length
      ? "Mình chưa chắc hiểu đúng ý bạn. Có phải bạn muốn hỏi một trong các câu dưới đây không?"
      : has(q, ABOUT_HEALTH)
        ? "Câu này mình chưa có thông tin đủ tin cậy nên không muốn đoán. Bạn thử hỏi cách khác, ngắn gọn hơn, hoặc hỏi bác sĩ nếu liên quan tới tình trạng của bạn nhé."
        : "Mình chưa tìm được câu trả lời đủ chắc chắn cho câu này. Mình rành nhất về tiểu đường, ăn uống, vận động, đọc chỉ số xét nghiệm và sản phẩm GlucoScent.",
    events: [
      { type: "actions", actions: [ACTION.contact] },
      { type: "suggest", questions: questions.length ? questions : questionsOf(["dm-symptoms", "food", "what"]) },
    ],
  };
}

export type Plan = {
  events: AgentEvent[];
  /** Câu hỏi chung ngoài kho kiến thức: máy chủ nên thử tra cứu trước, không được thì mới dùng `events`. */
  lookup: boolean;
  /** Câu hỏi đầy đủ sau khi ghép với câu trước ("còn Hàn Quốc?" → "Dân số Hàn Quốc?"). */
  question: string;
};

/** Câu trước là câu hỏi chung (đã trả lời bằng kiến thức phổ thông hoặc tra cứu) thì mới ghép câu nối tiếp. */
function completeQuestion(turns: readonly ChatTurn[], now: Date): string {
  const asked = turns.filter((t) => t.role === "user").slice(-5).map((t) => t.content);
  const isGeneral = (question: string) => smallTalk(question, now)?.sure || planAnswer([{ role: "user", content: question }], now).lookup;
  return asked.slice(1).reduce((before, question) => {
    const full = followUp(question, before);
    return full && isGeneral(before) ? full : question;
  }, asked[0] ?? "");
}

/** Trả lời tại chỗ: hiểu ý câu hỏi theo luật, gọi đúng công cụ, rồi mới tìm trong kho kiến thức. */
export function planAnswer(turns: readonly ChatTurn[], now = new Date()): Plan {
  const question = completeQuestion(turns, now);
  const q = ` ${normalizeVi(expandShorthand(question))} `;
  // Câu đã ghép đủ ý thì không cần xét thêm câu trước.
  const previous = question === turns.at(-1)?.content ? turns.slice(0, -1).filter((t) => t.role === "user").at(-1)?.content : undefined;
  const only = (text: string, ...events: AgentEvent[]): Plan => ({ events: [{ type: "text", text }, ...events], lookup: false, question });

  const crisis = crisisReply(question);
  if (crisis) return only(crisis);

  const { found, close } = matchEntries(question, previous);
  if (has(q, STROKE_OR_HEART)) return only(HEART_TEXT, { type: "suggest", questions: questionsOf(["heart", "blood-pressure"]) });
  const urgent = urgentReply(q, question);
  if (urgent) {
    return only(
      urgent.text,
      { type: "actions", actions: [ACTION.doctor] },
      ...(urgent.sources.length ? [{ type: "sources" as const, sources: urgent.sources }] : []),
      { type: "suggest", questions: questionsOf(urgent.next) },
    );
  }
  if (has(q, EMERGENCY)) {
    const related = found[0]?.entry.sources && found[0].entry.id !== "when-doctor" ? `\n\n${found[0].entry.answer}` : "";
    return only(EMERGENCY_TEXT + related, { type: "actions", actions: [ACTION.doctor] }, ...(related ? [{ type: "sources" as const, sources: found[0].entry.sources ?? [] }] : []));
  }

  const texts: string[] = [];
  const events: AgentEvent[] = [];
  const use = (result: ToolResult, intro = "") => {
    texts.push(intro + result.text);
    events.push(...result.events);
  };

  const numbers = readNumbers(question);
  const talk = smallTalk(question, now);
  if (talk?.sure && !numbers) return only(talk.text, ...(talk.next ? [{ type: "suggest" as const, questions: questionsOf(talk.next) }] : []));

  const order = parseOrder(question, q) ?? continueOrder(turns);
  if (order) use(prefillOrder(order), sizeNote(q));

  const inContext = order || numbers ? null : answerInContext(q, turns);
  if (inContext) return { events: [{ type: "text", text: inContext.text }, ...inContext.events], lookup: false, question };

  const before = recall(turns.slice(0, -1));
  const situations = parseSituations(q);
  const stated = parseLevel(question);
  const aboutHealth = Boolean(found[0]?.entry.sources && found[0].score >= 0.5);
  const continues = before.level !== null && (has(q, FOLLOW_UP) || situations.length > 0) && !aboutHealth;
  const level = stated ?? (continues ? before.level : null);
  if (level !== null) {
    use(explainResult(level, [...new Set([...situations, ...(stated === null ? before.situations : [])])]));
  } else if (situations.length > 1 && has(q, WATER_WORDS) && !aboutHealth) {
    use({
      text: situationText(situations),
      events: [
        { type: "step", label: "Đã xem lưu ý cho tình huống của bạn" },
        { type: "actions", actions: [ACTION.falseResults, ACTION.doctor] },
      ],
    });
  }

  if (numbers) use(numbers);

  const usage = order || numbers ? null : parseUsage(q);
  if (usage) use(estimateUsage(usage.flushes), usage.assumed ? `Mình tạm tính mỗi người xả khoảng ${FLUSHES_PER_PERSON} lần mỗi ngày. ` : "");

  let lookup = false;
  if (!texts.length) {
    const strong = found[0]?.score >= 0.6;
    if (talk && (!found.length || (!talk.soft && !strong))) {
      use({ text: talk.text, events: talk.next ? [{ type: "suggest", questions: questionsOf(talk.next) }] : [] });
    } else if (found.length) {
      use(answerWith(found.map((h) => h.entry)));
    } else {
      // Về tiểu đường hay sản phẩm mà không chắc thì hỏi lại, không lấy thông tin ngoài.
      lookup = !aboutDisease(question, q) && !PRODUCT.test(q) && !ABOUT_KNOWN.test(q);
      use(unsure(q, close));
    }
  }
  const steps = events.filter((e) => e.type === "step");
  const rest = events.filter((e) => e.type !== "step");
  return { events: [...steps, { type: "text", text: texts.join("\n\n") }, ...rest], lookup, question };
}

export const planOffline = (turns: readonly ChatTurn[]) => planAnswer(turns).events;

/** Bối cảnh sản phẩm cho mô hình AI. */
export const knowledgeAsContext = () => KNOWLEDGE.map((k) => `Hỏi: ${k.question}\nĐáp: ${k.answer}`).join("\n\n");

/** Các mục sức khỏe khớp nhất với câu hỏi, kèm nguồn, để mô hình AI trả lời có căn cứ. */
export function referencesFor(question: string) {
  const hits = search(question).slice(0, 3).filter((h) => h.entry.sources && (h.onTopic ? h.score >= GUESS : h.score * (1 - h.strange) >= SURE));
  return {
    context: hits.map((h) => `Hỏi: ${h.entry.question}\nĐáp: ${h.entry.answer}`).join("\n\n"),
    sources: hits.filter((h) => h.score >= SURE).flatMap((h) => h.entry.sources ?? []).slice(0, 3),
    next: hits.length && hits[0].score >= SURE ? questionsOf(hits[0].entry.next) : [],
  };
}

export { entryById };
