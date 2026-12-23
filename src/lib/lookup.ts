import type { Source } from "./health";
import { keywords } from "./search";
import { expandShorthand, normalizeVi, toWords, type Word } from "./text";

/**
 * Tra nhanh Wikipedia tiếng Việt (và số liệu trên Wikidata) cho câu hỏi chung mà kho kiến thức không có (chỉ chạy trên máy chủ).
 * Chỉ gửi đi vài từ khóa chủ đề, không gửi thông tin người hỏi.
 *
 * Cách tra: tách câu hỏi thành sự vật ("Nhật Bản") và chi tiết ("dân số"), mở đúng bài về sự vật đó
 * rồi tìm câu nói về chi tiết. Không có bài đúng tên → không trả lời, thay vì đoán.
 */
const API = "https://vi.wikipedia.org/w/api.php";
const HEADERS = { "User-Agent": "web-assistant/1.0", Accept: "application/json" };
const TIMEOUT_MS = 6000;
const CACHE_MS = 24 * 60 * 60 * 1000;
const MAX_CACHED = 300;
const PAUSE_MS = 2 * 60 * 1000;
/** Lỗi lẻ tẻ thì bỏ qua; lỗi liên tiếp chừng này lần mới tạm nghỉ. */
const MAX_FAILURES = 3;

export type Lookup = { text: string; sources: Source[] };

const cache = new Map<string, { at: number; page: Page | null }>();
let pausedUntil = 0;
let failures = 0;

/** Chủ đề không tra tự động: thuốc và điều trị (cần bác sĩ), nội dung nhạy cảm, người và việc đang thay đổi. */
const SKIP =
  /\b(uong thuoc|thuoc gi|lieu|ke don|chua (tri|benh|duoc)|dieu tri|cach tri|sex|khieu dam|ma tuy|co bac|ca do|vu khi|che bom|giet|hack|chu tich nuoc|tong bi thu|thu tuong|tong thong|dang cong san|bieu tinh|bau cu|gia vang|ty gia|gia xang|chung khoan|ket qua xo so|ty so|hom nay|hom qua|bay gio|hien nay|moi nhat)\b/;
const PERSONAL = /\d{6,}|@|\b(vo|chong|me|bo|ba|con|anh|chi|em) (minh|toi|em|cua)\b/;
const HEALTH = /\b(benh|trieu chung|viem|ung thu|virus|vi khuan|suy|hoi chung|co the|suc khoe|vitamin|thuc pham)\b/;

const word = (list: string) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${list})(?![\\p{L}\\p{N}])`, "giu");
const FILLER = word(
  "xin chào|chào bạn|cho (?:mình|tôi|em) hỏi|(?:bạn|mày) (?:có )?biết|hãy|giúp (?:mình|tôi|em)|giải thích|nói về|kể về|tìm hiểu về|thông tin về|nghĩa là gì|có nghĩa là gì|là (?:con |cái |cây |món |chất |nước |người |loại )?gì|là ai|ai là|là sao|là như thế nào|như thế nào|thế nào|ra sao|tại sao|vì sao|ở đâu|nằm ở đâu|khi nào|bao giờ|năm nào|bao nhiêu|mấy|cái gì|gì|nào|không|nhỉ|nhé|vậy|thế|ạ|à|hả|ơi|mình|tôi|em|bạn|với",
);

/** Số liệu có sẵn dạng bảng trên Wikidata, dùng khi phần giới thiệu của bài không ghi con số. */
type Measure = { name: string; properties: readonly string[] };
const DATA_API = "https://www.wikidata.org/w/api.php";
const UNITS: Record<string, string> = { "1": "người", Q712226: "km²", Q25343: "m²", Q35852: "ha", Q11573: "m", Q828224: "km", Q174728: "cm", Q3710: "feet" };

/** Chi tiết được hỏi → câu nào trong bài nói về chi tiết đó (mẫu chặt trước, mẫu lỏng sau). */
const DETAILS: ReadonlyArray<{ ask: RegExp; said: readonly RegExp[]; dates?: boolean; measure?: Measure }> = [
  { ask: word("dân số(?: của)?|có bao nhiêu (?:dân|người)|bao nhiêu dân"), said: [/dân số[^.]*?\d[\d.,]*\s*(?:triệu|tỷ|nghìn|người)|\d[\d.,]*\s*(?:(?:triệu|tỷ|nghìn)\s*)?(?:người|dân)(?![\p{L}])/iu, /dân số|cư dân/iu], measure: { name: "Dân số", properties: ["P1082"] } },
  { ask: word("diện tích(?: của)?|rộng bao nhiêu"), said: [/\d[\d.,]*\s*(?:km²|km2|ki-?lô-?mét vuông|km vuông)/iu, /diện tích/iu], measure: { name: "Diện tích", properties: ["P2046"] } },
  { ask: word("sinh (?:vào )?(?:năm|ngày) (?:nào|bao nhiêu|mấy)|(?:năm|ngày) sinh(?: của)?|mất (?:vào )?(?:năm|ngày) nào|chết (?:vào )?năm nào|bao nhiêu tuổi|sinh ở đâu|quê (?:quán )?(?:ở )?(?:đâu|của)"), said: [/\d{4}/u, /sinh|quê/iu], dates: true },
  { ask: word("thủ đô(?: của)?"), said: [/thủ đô/iu] },
  { ask: word("nguồn gốc(?: của)?|xuất xứ(?: của)?|(?:có nguồn gốc |bắt nguồn |xuất xứ )?từ đâu"), said: [/nguồn gốc|xuất xứ|bắt nguồn/iu, /đầu tiên|từ /iu] },
  { ask: word("(?:được )?(?:thành lập|xây dựng|xây|diễn ra|ra đời|bắt đầu|kết thúc|phát hành|sáng lập|khánh thành)(?: vào)?(?: (?:năm|ngày|lúc|khi) nào| bao giờ)?"), said: [/(?:thành lập|xây|diễn ra|ra đời|bắt đầu|phát hành|khánh thành|sáng lập)[^.]*\d{3,4}/iu, /\d{3,4}/u], dates: true },
  { ask: word("cao (?:bao nhiêu|mấy)(?: mét| m)?|chiều cao(?: của)?|độ cao(?: của)?"), said: [/cao[^.]*?\d[\d.,]*\s*(?:m|mét|km|ki-?lô-?mét)(?![\p{L}])/iu], measure: { name: "Chiều cao", properties: ["P2048", "P2044"] } },
  { ask: word("dài (?:bao nhiêu|mấy)(?: mét| km| cây số)?|chiều dài(?: của)?"), said: [/dài[^.]*?\d[\d.,]*\s*(?:m|mét|km|ki-?lô-?mét)(?![\p{L}])/iu], measure: { name: "Chiều dài", properties: ["P2043"] } },
  { ask: word("(?:sâu|nặng) (?:bao nhiêu|mấy)(?: mét| km| kg| cân| tấn)?"), said: [/(?:sâu|nặng)[^.]*?\d[\d.,]*\s*(?:m|mét|km|kg|tấn)(?![\p{L}])/iu] },
  { ask: word("tác giả(?: của)?|(?:do )?ai (?:là người )?(?:viết|sáng tác|vẽ|thành lập|sáng lập|phát minh)(?: ra)?"), said: [/tác giả|sáng tác|sáng lập|thành lập|phát minh|chế tạo|của (?:nhà văn|nhạc sĩ|nhà thơ|họa sĩ)/iu, /viết|của /iu] },
  { ask: word("(?:triệu chứng|dấu hiệu|biểu hiện)(?: của)?"), said: [/triệu chứng|dấu hiệu|biểu hiện/iu] },
  { ask: word("nguyên nhân(?: gây(?: ra)?| của)?"), said: [/nguyên nhân/iu, /do |gây/iu] },
  { ask: word("(?:nằm |thuộc |sống )?(?:ở )(?:đâu|nước nào|tỉnh nào|châu lục nào|châu nào)|thuộc (?:nước|tỉnh|châu lục|châu|họ|loài) nào"), said: [/(?:^| )(?:nằm|thuộc|tọa lạc|phân bố|ở|tại) /iu] },
];

const clean = (text: string) =>
  text
    .replace(FILLER, " ")
    .replace(/[^\p{L}\p{N}\s.-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^(?:(?:của|về|là|ra) )+|(?: (?:của|về|là|được|ra))+$/giu, "");

/** "Cho mình hỏi dân số của Nhật Bản là bao nhiêu ạ?" → sự vật "Nhật Bản", chi tiết "dân số". */
export function topicOf(question: string) {
  const text = expandShorthand(question).normalize("NFC");
  const detail = DETAILS.find((d) => text.search(d.ask) >= 0);
  const thing = clean(detail ? text.replace(detail.ask, " ") : text);
  return thing.length >= 2 ? { thing, detail } : { thing: clean(text), detail: undefined };
}

const PRONOUN = /(?<!\p{L})(?:của\s+)?(?:nó|họ|(?:ông|bà|cô|anh|chị) (?:ấy|ta|này|đó)|(?:người|nước|thành phố|tỉnh|con sông|sông|ngọn núi|núi|bệnh|con|loài|cây|món|chỗ|nơi|cái) (?:này|đó|ấy|kia)|ở đó|đó)(?!\p{L})/giu;
const EMPTY = /(?<!\p{L})(?:thế|vậy|còn|thì|là|gì|nào|mấy|bao nhiêu|khoảng|có|những|các|nhỉ|ạ|hả|và)(?!\p{L})/giu;

/** "Ông ấy sinh năm nào?" → "sinh năm nào": câu chỉ hỏi chi tiết mà không nói về ai, cái gì. Câu đủ ý thì trả null. */
export function detailOnly(question: string): string | null {
  const text = expandShorthand(question).normalize("NFC").replace(PRONOUN, " ").replace(/[?.!,]/g, " ").replace(/\s+/g, " ").trim();
  const detail = DETAILS.find((d) => text.search(d.ask) >= 0);
  if (!detail) return null;
  const rest = clean(text.replace(detail.ask, " ").replace(EMPTY, " ").replace(EMPTY, " "));
  return rest.length < 2 ? text.replace(/^(?:(?:thế|vậy|còn|và) )+/iu, "") : null;
}

export function canLookUp(question: string) {
  const plain = normalizeVi(question);
  return question.length <= 140 && !SKIP.test(plain) && !PERSONAL.test(plain) && !PERSONAL.test(question) && topicOf(question).thing.length >= 2;
}

type Page = { title: string; missing?: boolean; extract?: string; fullurl?: string; pageprops?: { disambiguation?: string; wikibase_item?: string } };
type Reply = { query?: { pages?: Page[]; search?: Array<{ title: string }>; normalized?: Array<{ from: string; to: string }>; redirects?: Array<{ from: string; to: string }> } };

const usable = (p: Page) => !p.missing && (p.extract?.length ?? 0) > 60 && Boolean(p.fullurl?.startsWith("https://vi.wikipedia.org/")) && p.pageprops?.disambiguation === undefined;

const alike = (a: Word, b: Word) => a.base === b.base && (!a.accented || !b.accented || a.accented === b.accented);

/** Tên bài chứa đủ các từ được hỏi; ít từ thừa nhất thì đúng nhất (kết quả tìm kiếm đã xếp theo độ liên quan). */
function closest(thing: string, titles: string[]): string | undefined {
  const asked = keywords(thing);
  if (!asked.length) return undefined;
  return titles
    .filter((title) => !/^(danh sách|bản mẫu)/iu.test(title))
    .map((title) => ({ title, words: toWords(title.replace(/\s*\([^)]*\)/g, "")) }))
    .filter(({ words }) => asked.every((w) => words.some((t) => alike(w, t))) && words.length <= toWords(thing).length + 2)
    .sort((a, b) => a.words.length - b.words.length)[0]?.title;
}

/** Bỏ chú thích trong ngoặc (trừ khi hỏi ngày tháng), tách thành từng câu; bỏ câu cuối bị cắt dở. */
function sentencesOf(extract: string, keepBrackets: boolean) {
  const cut = /(?:\.\.\.|…)\s*$/.test(extract);
  const list = (keepBrackets ? extract : extract.replace(/\s*\([^()]{0,200}\)/g, ""))
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[.!?])\s+(?=[\p{Lu}\d"“])/u);
  return cut && list.length > 1 ? list.slice(0, -1) : list;
}

/** Ghép các câu liền nhau từ vị trí `from`, dừng trước khi quá dài. */
function passage(sentences: string[], from: number, max = 420) {
  let text = sentences[from];
  for (const next of sentences.slice(from + 1)) {
    if (text.length + next.length + 1 > max) break;
    text += ` ${next}`;
  }
  return text.length <= max ? text : `${text.slice(0, text.lastIndexOf(" ", max))}…`;
}

type Claim = {
  rank?: string;
  mainsnak?: { datavalue?: { value?: { amount?: string; unit?: string } } };
  qualifiers?: { P585?: Array<{ datavalue?: { value?: { time?: string } } }> };
};

/** Con số mới nhất (hoặc được đánh dấu ưu tiên) trên Wikidata; lỗi hay không có thì bỏ qua. */
async function measured(measure: Measure, page: Page, signal: AbortSignal): Promise<{ line: string; source: Source } | null> {
  const id = page.pageprops?.wikibase_item;
  if (!id || !/^Q\d+$/.test(id)) return null;
  for (const property of measure.properties) {
    const res = await fetch(`${DATA_API}?${new URLSearchParams({ action: "wbgetclaims", format: "json", entity: id, property })}`, { headers: HEADERS, signal }).catch(() => null);
    const data = res?.ok ? ((await res.json().catch(() => null)) as { claims?: Record<string, Claim[]> } | null) : null;
    const found = (data?.claims?.[property] ?? [])
      .filter((c) => c.rank !== "deprecated")
      .map((c) => {
        const value = c.mainsnak?.datavalue?.value;
        const unit = value?.unit?.replace("http://www.wikidata.org/entity/", "") ?? "";
        return { amount: Number(value?.amount), unit: UNITS[unit], best: c.rank === "preferred", year: Number(c.qualifiers?.P585?.[0]?.datavalue?.value?.time?.slice(1, 5) ?? 0) };
      })
      .filter((c) => Number.isFinite(c.amount) && c.unit)
      .sort((a, b) => Number(b.best) - Number(a.best) || b.year - a.year)[0];
    if (found) {
      const number = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 2 }).format(found.amount);
      return { line: `${measure.name}: khoảng **${number} ${found.unit}**${found.year ? ` (số liệu năm ${found.year})` : ""}.`, source: { label: `Wikidata – ${page.title}`, href: `https://www.wikidata.org/wiki/${id}` } };
    }
  }
  return null;
}

async function present(question: string, page: Page, signal: AbortSignal): Promise<Lookup> {
  const { detail } = topicOf(question);
  const sentences = sentencesOf(page.extract ?? "", Boolean(detail?.dates));
  const wiki = { label: `Wikipedia – ${page.title}`, href: page.fullurl ?? "" };
  if (detail?.measure && !sentences.some((s) => detail.said[0].test(s))) {
    const data = await measured(detail.measure, page, signal);
    if (data) return { text: `**${page.title}**\n${data.line}\n${passage(sentences, 0, 260)}\n\nMình tra nhanh từ Wikidata và Wikipedia, nên con số có thể chưa phải mới nhất.`, sources: [data.source, wiki] };
  }
  const at = detail ? (detail.said.map((re) => sentences.findIndex((s) => re.test(s))).find((i) => i >= 0) ?? -1) : 0;
  const text = passage(sentences, Math.max(0, at));
  const notes = [
    ...(at < 0 ? ["Phần giới thiệu chưa nêu đúng chi tiết bạn hỏi, bạn xem bài đầy đủ ở liên kết bên dưới nhé."] : []),
    HEALTH.test(normalizeVi(question))
      ? "Đây là thông tin chung mình tra nhanh từ Wikipedia, không phải lời khuyên y tế. Có triệu chứng thì bạn hãy hỏi bác sĩ."
      : "Mình tra nhanh từ Wikipedia tiếng Việt, nên có thể chưa đầy đủ.",
  ];
  return { text: `**${page.title}**\n${text}\n\n${notes.join(" ")}`, sources: [wiki] };
}

const capitalize = (text: string) => text.replace(/(^|\s)(\p{L})/gu, (_, space: string, letter: string) => space + letter.toUpperCase());

async function ask(params: Record<string, string>, signal: AbortSignal): Promise<Reply> {
  const res = await fetch(`${API}?${new URLSearchParams({ action: "query", format: "json", formatversion: "2", ...params })}`, { headers: HEADERS, signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as Reply;
}

/** Bài có đúng tên được hỏi (kể cả tên chuyển hướng: "Einstein" → "Albert Einstein"). */
async function byTitle(names: string[], signal: AbortSignal): Promise<Page | undefined> {
  const { query } = await ask(
    { titles: names.join("|"), redirects: "1", prop: "extracts|info|pageprops", exintro: "1", explaintext: "1", exlimit: String(names.length), inprop: "url", ppprop: "disambiguation|wikibase_item" },
    signal,
  );
  const moves = [...(query?.normalized ?? []), ...(query?.redirects ?? [])];
  for (const name of names) {
    let title = name;
    for (const move of moves) if (move.from === title) title = move.to;
    const page = query?.pages?.find((p) => p.title === title);
    if (page && usable(page)) return page;
  }
  return undefined;
}

async function findPage(thing: string, signal: AbortSignal): Promise<Page | undefined> {
  const names = [...new Set([thing, capitalize(thing), thing.replace(/^(?:bệnh|con|cây|quả|trái|nước|thành phố|tỉnh|ca sĩ|nhạc sĩ|nhà văn|nhà thơ|cầu thủ) /iu, "")])];
  const page = await byTitle(names, signal);
  if (page) return page;
  const { query } = await ask({ list: "search", srsearch: thing, srlimit: "10", srnamespace: "0", srprop: "" }, signal);
  const title = closest(thing, query?.search?.map((r) => r.title) ?? []);
  return title ? byTitle([title], signal) : undefined;
}

export async function lookUpTopic(question: string, signal?: AbortSignal, now = Date.now()): Promise<Lookup | null> {
  if (now < pausedUntil || !canLookUp(question)) return null;
  const { thing } = topicOf(question);
  const key = thing.toLowerCase();
  const saved = cache.get(key);
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  const both = signal ? AbortSignal.any([signal, timeout]) : timeout;
  if (saved && now - saved.at < CACHE_MS) return saved.page && present(question, saved.page, both);

  try {
    const page = (await findPage(thing, both)) ?? null;
    failures = 0;
    if (cache.size >= MAX_CACHED) cache.delete(cache.keys().next().value as string);
    cache.set(key, { at: now, page });
    return page && (await present(question, page, both));
  } catch (error) {
    if (!signal?.aborted) {
      const reason = error instanceof Error ? error.message : "lỗi";
      failures++;
      if (failures >= MAX_FAILURES || /HTTP (403|429)/.test(reason)) {
        failures = 0;
        pausedUntil = now + PAUSE_MS;
      }
      console.warn(`[chat] Chưa tra cứu được (${reason}).`);
    }
    return null;
  }
}
