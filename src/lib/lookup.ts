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

/** Bỏ chú thích phiên âm trong ngoặc, tách thành từng câu. */
const sentencesOf = (extract: string) =>
  extract
    .replace(/\s*\([^()]{0,200}\)/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[.!?])\s+(?=[\p{Lu}\d"“])/u);

/** Ghép các câu liền nhau từ vị trí `from`, dừng trước khi quá dài. */
function passage(sentences: string[], from: number, max = 420) {
  let text = sentences[from];
  for (const next of sentences.slice(from + 1)) {
    if (text.length + next.length + 1 > max) break;
    text += ` ${next}`;
  }
  return text.length <= max ? text : `${text.slice(0, text.lastIndexOf(" ", max))}…`;
}

function choose(question: string, pages: Page[]): Lookup | null {
  const topic = topicOf(question);
  const ranked = pages
    .filter((p) => p.extract && p.extract.length > 60 && p.fullurl?.startsWith("https://vi.wikipedia.org/") && p.pageprops?.disambiguation === undefined)
    .sort((a, b) => (a.index ?? 99) - (b.index ?? 99))
    .map((page, rank) => {
      const sentences = sentencesOf(page.extract ?? "");
      // Câu trả lời đúng ý nhất trong bài: đủ các từ được hỏi, ưu tiên tên riêng, rồi tới câu đứng trước.
      const best = sentences
        .map((sentence, at) => ({ at, ...coverage(topic, page.title, sentence) }))
        .reduce((a, b) => (b.share > a.share || (b.share === a.share && b.names > a.names) ? b : a));
      return { page, sentences, best, score: best.share + 0.12 * best.names + 0.06 * best.titled - 0.02 * rank };
    });
  const exact = ranked.find((r) => normalizeVi(r.page.title) === normalizeVi(topic));
  const pick = exact ?? ranked.filter((r) => r.best.share >= MIN_COVERAGE).sort((a, b) => b.score - a.score)[0];
  if (!pick) return null;

  const intro = passage(pick.sentences, 0);
  const text = exact || intro.includes(pick.sentences[pick.best.at]) ? intro : passage(pick.sentences, pick.best.at);
  const note = HEALTH.test(normalizeVi(question))
    ? "Đây là thông tin chung mình tra nhanh từ Wikipedia, không phải lời khuyên y tế. Có triệu chứng thì bạn hãy hỏi bác sĩ."
    : "Mình tra nhanh từ Wikipedia tiếng Việt, nên có thể chưa đầy đủ hoặc chưa đúng hẳn ý bạn hỏi.";
  return { text: `**${pick.page.title}**\n${text}\n\n${note}`, source: { label: `Wikipedia – ${pick.page.title}`, href: pick.page.fullurl ?? "" } };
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
    gsrlimit: "10",
    gsrnamespace: "0",
    prop: "extracts|info|pageprops",
    exintro: "1",
    explaintext: "1",
    exlimit: "10",
    exchars: "1200",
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
