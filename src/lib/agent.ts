import type { ChatTurn } from "./chatInput";
import { ACTION, KNOWLEDGE, answerOffline, matchQuestion, normalizeVi, suggestedActions, type KnowledgeAction } from "./knowledge";
import { EMERGENCY_TEXT, SITUATIONS, adviceText, isSituation, situationText, type SituationId } from "./medical";
import { FIELD_LIMITS, PLAN_MONTHS, PROVINCES, cleanText, isPhone, isPlanMonths, normalizePhone } from "./registerSchema";
import { PRICE_PER_FLUSH, SITE, formatVnd } from "./site";

/**
 * Trợ lý GlucoScent: các công cụ của agent và bộ trả lời tại chỗ.
 *
 * Cùng một bộ công cụ được dùng ở hai nơi:
 * - /api/chat: mô hình AI tự chọn công cụ (AGENT_TOOLS → runTool).
 * - planOffline: khi chưa có AI, chọn công cụ theo luật; chạy được cả trên máy chủ lẫn trình duyệt.
 */
export type OrderPrefill = { name?: string; phone?: string; province?: string; address?: string; note?: string; months?: number };

/** Mỗi dòng JSON trong luồng trả lời của /api/chat. */
export type AgentEvent =
  | { type: "mode"; mode: "ai" | "offline" }
  | { type: "step"; label: string }
  | { type: "text"; text: string }
  | { type: "actions"; actions: KnowledgeAction[] }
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
        months: { type: "integer", enum: [...PLAN_MONTHS], description: "Gói theo tháng" },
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
    ],
  };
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
      ...(days < 30 ? ["- Gói theo tháng có 1 viên mỗi tháng, nên nhà bạn có thể cần thêm viên."] : []),
      "Đây là ước tính, thời gian thực tế tùy số lần xả của gia đình.",
    ].join("\n"),
    events: [
      { type: "step", label: "Đã tính theo số lần xả" },
      { type: "actions", actions: [ACTION.order] },
    ],
  };
}

/** Chỉ giữ các trường hợp lệ để điền vào form. */
export function cleanPrefill(raw: unknown): OrderPrefill {
  const input = asRecord(raw);
  const order: OrderPrefill = {};
  for (const key of ["name", "province", "address", "note"] as const) {
    const value = cleanText(input[key], FIELD_LIMITS[key]);
    if (value) order[key] = value;
  }
  const phone = cleanText(input.phone, FIELD_LIMITS.phone);
  if (isPhone(phone)) order.phone = normalizePhone(phone);
  const months = Number(input.months);
  if (isPlanMonths(months)) order.months = months;
  return order;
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
    ...(order.months ? [`gói ${order.months} tháng (${formatVnd(order.months * SITE.pricePerMonth)})`] : []),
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

const EMERGENCY = ["lo mo", "hon me", "bat tinh", "ngat xiu", "co giat", "kho tho", "tho nhanh", "tho gap", "non nhieu", "non lien tuc", "li bi", "me sang", "hoi tho mui trai cay"];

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
  const asking = / co (bi|mac|phai|benh)?( \w+){0,3} (khong|chua|ko|k) /.test(q);
  return SITUATION_WORDS.filter(([id, words]) => has(q, words) && !(id === "diabetes" && asking)).map(([id]) => id);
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

const USAGE_WORDS = ["bao lau", "bao nhieu ngay", "may ngay", "may vien", "bao nhieu vien", "chi phi", "ton", "het bao nhieu", "dung duoc", "tiet kiem"];
const FLUSHES_PER_PERSON = 5;

function parseUsage(q: string): { flushes: number; assumed: boolean } | null {
  const number = (re: RegExp) => Number(q.match(re)?.[1] ?? 0);
  const people = number(/ (\d{1,2}) (?:nguoi|thanh vien|nhan khau|mieng an) /);
  const each = number(/ (?:moi|mot|1) nguoi (?:\w+ ){0,3}?(\d{1,2}) lan /);
  if (each) return { flushes: each * Math.max(1, people), assumed: false };
  const perDay = number(/ (\d{1,3}) lan (?:xa )?(?:moi |mot |1 |tren )?ngay /) || number(/ (?:moi|mot|1) ngay (?:\w+ ){0,5}?(\d{1,3}) lan /);
  if (perDay) return { flushes: perDay, assumed: false };
  return people && has(q, USAGE_WORDS) ? { flushes: people * FLUSHES_PER_PERSON, assumed: true } : null;
}

const BUY_VERBS = ["dat mua", "dat hang", "dat truoc", "dat don", "dang ky mua", "mua", "len don", "chot don", "dat giup", "dat cho", "dat goi", "lay goi", "order"];
const BUY_INTENT = ["minh muon", "toi muon", "em muon", "minh can", "cho minh", "cho toi", "cho em", "giup minh", "giup toi", "giup em", "len don", "chot don", "dat ngay", "mua ngay"];
const PROVINCE_ALIASES: Array<[string, readonly string[]]> = [
  ["TP. Hồ Chí Minh", ["ho chi minh", "sai gon", "tphcm", "hcm", "tp hcm"]],
  ...PROVINCES.filter((p) => !p.startsWith("TP.")).map((p): [string, readonly string[]] => [p, [normalizeVi(p)]]),
];

function parseOrder(text: string, q: string): OrderPrefill | null {
  if (!has(q, BUY_VERBS)) return null;
  const phone = text.match(/(?:\+?84|0)(?:[\s.-]?\d){9}(?!\d)/)?.[0];
  const months = Number(q.match(/ (\d{1,2}) (?:thang|vien) /)?.[1] ?? 0);
  const name = text.match(/(?:tên(?: (?:mình|tôi|em))?(?: là)?:?|mình là|tôi là|em là)\s+(\p{Lu}\p{L}*(?:\s+\p{Lu}\p{L}*){0,4})/u)?.[1];
  const address = text.match(/địa chỉ(?: là)?:?\s*([^\n;]{5,}?)(?=\s*(?:[;\n]|, ?(?:sđt|số điện thoại|đt)|\.\s|\.?$))/iu)?.[1];
  if (!phone && !isPlanMonths(months) && !name && !has(q, BUY_INTENT)) return null;
  return cleanPrefill({ phone, months, name, address, province: PROVINCE_ALIASES.find(([, words]) => has(q, words))?.[0] });
}

/** Mức màu và tình huống đã nhắc ở vài câu hỏi trước, để hiểu các câu hỏi nối tiếp. */
function recall(turns: readonly ChatTurn[]) {
  const recent = turns.filter((t) => t.role === "user").slice(-3).reverse();
  const level = recent.map((t) => parseLevel(t.content)).find((l) => l !== null) ?? null;
  return { level, situations: recent.flatMap((t) => parseSituations(` ${normalizeVi(t.content)} `)) };
}

/** Các mục kiến thức khớp với từng vế của câu hỏi (tối đa 2 mục). */
function lookUp(question: string) {
  const found = question
    .split(/[?!;\n]|\s+và\s+|,\s+(?=còn|với|thế)/iu)
    .map((part) => matchQuestion(part))
    .flatMap((m) => (m.kind === "entry" ? [m.entry] : []));
  const whole = matchQuestion(question);
  return [...new Set(found.length > 1 ? found : whole.kind === "entry" ? [whole.entry] : found)].slice(0, 2);
}

/** Tình huống đã có mục trả lời trọn vẹn trong kho kiến thức (dùng khi chưa biết mức màu). */
const SITUATION_ENTRY: Partial<Record<SituationId, string>> = {
  pregnant: "pregnancy",
  symptoms: "when-doctor",
  vitaminC: "accuracy",
  cleaner: "cleaner",
};

function explainSituations(situations: SituationId[]): ToolResult {
  const entry = situations.length === 1 && KNOWLEDGE.find((k) => k.id === SITUATION_ENTRY[situations[0]]);
  return {
    text: entry ? entry.answer : situationText(situations),
    events: [
      { type: "step", label: "Đã xem lưu ý cho tình huống của bạn" },
      { type: "actions", actions: (entry && entry.actions) || [ACTION.falseResults, ACTION.doctor] },
    ],
  };
}

/** Trả lời tại chỗ: hiểu ý câu hỏi theo luật rồi gọi đúng công cụ. */
export function planOffline(turns: readonly ChatTurn[]): AgentEvent[] {
  const question = turns.at(-1)?.content ?? "";
  const q = ` ${normalizeVi(question)} `;
  if (has(q, EMERGENCY)) return [{ type: "text", text: EMERGENCY_TEXT }, { type: "actions", actions: [ACTION.doctor] }];

  const texts: string[] = [];
  const events: AgentEvent[] = [];
  const use = (result: ToolResult, intro = "") => {
    texts.push(intro + result.text);
    events.push(...result.events);
  };

  const order = parseOrder(question, q);
  if (order) use(prefillOrder(order));

  const before = recall(turns.slice(0, -1));
  const situations = parseSituations(q);
  const stated = parseLevel(question);
  const level = stated ?? (situations.length || has(q, FOLLOW_UP) ? before.level : null);
  if (level !== null) {
    use(explainResult(level, [...new Set([...situations, ...(stated === null ? before.situations : [])])]));
  } else if (situations.length) {
    use(explainSituations(situations));
  }

  const usage = order ? null : parseUsage(q);
  if (usage) use(estimateUsage(usage.flushes), usage.assumed ? `Mình tạm tính mỗi người xả khoảng ${FLUSHES_PER_PERSON} lần mỗi ngày. ` : "");

  if (!texts.length) {
    const entries = lookUp(question);
    if (entries.length > 1) {
      texts.push(...entries.map((e) => `**${e.question}**\n${e.answer}`));
      events.push({ type: "actions", actions: entries.flatMap((e) => e.actions?.slice(0, 1) ?? []) });
    } else {
      texts.push(entries[0]?.answer ?? answerOffline(question));
      const actions = suggestedActions(question);
      if (actions.length) events.push({ type: "actions", actions });
    }
  }
  const steps = events.filter((e) => e.type === "step");
  const rest = events.filter((e) => e.type !== "step");
  return [...steps, { type: "text", text: texts.join("\n\n") }, ...rest];
}

/** Bối cảnh sản phẩm cho mô hình AI. */
export const knowledgeAsContext = () => KNOWLEDGE.map((k) => `Hỏi: ${k.question}\nĐáp: ${k.answer}`).join("\n\n");
