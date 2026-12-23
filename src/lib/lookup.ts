import type { Source } from "./health";
import { coverage } from "./search";
import { expandShorthand, normalizeVi } from "./text";

/**
 * Tra nhanh Wikipedia tiếng Việt cho câu hỏi chung mà kho kiến thức không có (chỉ chạy trên máy chủ).
 * Chỉ gửi đi vài từ khóa chủ đề, không gửi thông tin người hỏi. Không chắc đúng chủ đề → không trả lời.
 */
const API = "https://vi.wikipedia.org/w/api.php";
const TIMEOUT_MS = 2500;
const CACHE_MS = 24 * 60 * 60 * 1000;
const MAX_CACHED = 300;
const MIN_COVERAGE = 0.75;
const PAUSE_MS = 2 * 60 * 1000;

export type Lookup = { text: string; source: Source };

const cache = new Map<string, { at: number; result: Lookup | null }>();
let pausedUntil = 0;

/** Chủ đề không tra tự động: thuốc và điều trị (cần bác sĩ), nội dung nhạy cảm, người và việc đang thay đổi. */
const SKIP =
  /\b(uong thuoc|thuoc gi|lieu|ke don|chua (tri|benh|duoc)|dieu tri|cach tri|sex|khieu dam|ma tuy|co bac|ca do|vu khi|che bom|giet|hack|chu tich nuoc|tong bi thu|thu tuong|tong thong|dang cong san|bieu tinh|bau cu|gia vang|ty gia|gia xang|chung khoan|ket qua xo so|ty so|hom nay|hom qua|bay gio|hien nay|moi nhat)\b/;
const PERSONAL = /\d{6,}|@|\b(vo|chong|me|bo|ba|con|anh|chi|em) (minh|toi|em|cua)\b/;
const HEALTH = /\b(benh|trieu chung|viem|ung thu|virus|vi khuan|suy|hoi chung|co the|suc khoe|vitamin|thuc pham)\b/;

const word = (list: string) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${list})(?![\\p{L}\\p{N}])`, "giu");
const FILLER = word(
  "xin chào|chào bạn|cho (?:mình|tôi|em) hỏi|(?:bạn|mày) (?:có )?biết|hãy|giúp (?:mình|tôi|em)|giải thích|nói về|kể về|tìm hiểu về|thông tin về|nghĩa là gì|có nghĩa là gì|là (?:con |cái |cây |món |chất |nước |người |loại )?gì|là ai|ai là|là sao|là như thế nào|như thế nào|thế nào|ra sao|tại sao|vì sao|ở đâu|nằm ở đâu|khi nào|bao giờ|năm nào|bao nhiêu|mấy|cái gì|gì|nào|không|nhỉ|nhé|vậy|thế|ạ|à|hả|ơi|mình|tôi|em|bạn|với",
);

/** "Cho mình hỏi thủ đô của Pháp là gì ạ?" → "thủ đô của Pháp". */
export function topicOf(question: string) {
  return expandShorthand(question)
    .normalize("NFC")
    .replace(FILLER, " ")
    .replace(/[^\p{L}\p{N}\s.-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function canLookUp(question: string) {
  const plain = normalizeVi(question);
  return question.length <= 140 && !SKIP.test(plain) && !PERSONAL.test(plain) && !PERSONAL.test(question) && topicOf(question).length >= 2;
}

type Page = { title: string; index?: number; extract?: string; fullurl?: string; pageprops?: { disambiguation?: string } };

/** Bỏ chú thích phiên âm trong ngoặc rồi cắt gọn ở cuối câu. */
function shorten(extract: string, max = 420) {
  const text = extract.replace(/\s*\([^()]{0,200}\)/g, "").replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  return end > 80 ? cut.slice(0, end + 1) : `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

function choose(question: string, pages: Page[]): Lookup | null {
  const topic = topicOf(question);
  const ranked = pages
    .filter((p) => p.extract && p.extract.length > 60 && p.fullurl?.startsWith("https://vi.wikipedia.org/") && p.pageprops?.disambiguation === undefined)
    .sort((a, b) => (a.index ?? 99) - (b.index ?? 99))
    .map((page) => ({ page, exact: normalizeVi(page.title) === normalizeVi(topic), score: coverage(topic, `${page.title} ${page.extract}`) }));
  const best = ranked.find((r) => r.exact) ?? ranked.find((r) => r.score >= MIN_COVERAGE);
  if (!best) return null;
  const note = HEALTH.test(normalizeVi(question))
    ? "Đây là thông tin chung mình tra nhanh từ Wikipedia, không phải lời khuyên y tế. Có triệu chứng thì bạn hãy hỏi bác sĩ."
    : "Mình tra nhanh từ Wikipedia tiếng Việt, nên có thể chưa đầy đủ hoặc chưa đúng hẳn ý bạn hỏi.";
  return { text: `**${best.page.title}**\n${shorten(best.page.extract ?? "")}\n\n${note}`, source: { label: `Wikipedia – ${best.page.title}`, href: best.page.fullurl ?? "" } };
}

export async function lookUpTopic(question: string, signal?: AbortSignal, now = Date.now()): Promise<Lookup | null> {
  if (now < pausedUntil || !canLookUp(question)) return null;
  const topic = topicOf(question);
  const key = normalizeVi(topic);
  const saved = cache.get(key);
  if (saved && now - saved.at < CACHE_MS) return saved.result;

  const params = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    generator: "search",
    gsrsearch: topic,
    gsrlimit: "5",
    gsrnamespace: "0",
    prop: "extracts|info|pageprops",
    exintro: "1",
    explaintext: "1",
    exlimit: "5",
    exchars: "700",
    inprop: "url",
    ppprop: "disambiguation",
    redirects: "1",
  });
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  try {
    const res = await fetch(`${API}?${params}`, {
      headers: { "User-Agent": "web-assistant/1.0", Accept: "application/json" },
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as { query?: { pages?: Page[] } };
    const result = choose(question, data.query?.pages ?? []);
    if (cache.size >= MAX_CACHED) cache.delete(cache.keys().next().value as string);
    cache.set(key, { at: now, result });
    return result;
  } catch (error) {
    if (!signal?.aborted) {
      pausedUntil = now + PAUSE_MS;
      console.warn(`[chat] Chưa tra cứu được (${error instanceof Error ? error.name : "lỗi"}).`);
    }
    return null;
  }
}
