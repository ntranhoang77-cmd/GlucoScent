/** Bỏ dấu tiếng Việt, chữ thường, chỉ giữ chữ và số. */
export function normalizeVi(text: string) {
  return plainVi(text)
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Bỏ dấu và viết thường nhưng giữ nguyên dấu câu, số thập phân, %, / (để đọc chỉ số). */
export const plainVi = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");

export type Word = {
  /** Từ không dấu. */
  base: string;
  /** Từ có dấu (thanh điệu tách riêng để "hoà" = "hòa"); null khi cả câu gõ không dấu. */
  accented: string | null;
};

const TONE = /[\u0300\u0301\u0303\u0309\u0323]/g;
const canonical = (word: string) => {
  const parts = word.normalize("NFD");
  return parts.replace(TONE, "") + (parts.match(TONE)?.join("") ?? "");
};

export function toWords(text: string): Word[] {
  const words = text.toLowerCase().normalize("NFC").match(/[\p{L}\p{N}]+/gu) ?? [];
  const typedWithAccents = words.some((w) => plainVi(w) !== w);
  return words.map((w) => ({ base: plainVi(w), accented: typedWithAccents ? canonical(w) : null }));
}

/** Các cách viết tắt hay gặp khi nhắn tin. */
const SHORTHAND: Array<[RegExp, string]> = [
  [/(^|[^\p{L}\p{N}])(?:ko|k|kh|khum|hok|hong|hông|hem|kô|kg)(?![\p{L}\p{N}])/giu, "$1không"],
  [/(^|[^\p{L}\p{N}])(?:đk|dk)(?=\s+(?:mua|nhận|gói|đặt)(?![\p{L}\p{N}]))/giu, "$1đăng ký"],
  [/(^|[^\p{L}\p{N}])(?:dc|đc|đk|dk|đx)(?![\p{L}\p{N}])/giu, "$1được"],
  [/(^|[^\p{L}\p{N}])(?:ntn|nthe nao|nnao)(?![\p{L}\p{N}])/giu, "$1như thế nào"],
  [/(^|[^\p{L}\p{N}])bn(?=\s+(?:ơi|oi|là|la|tên|ten|có|co|giúp|giup|cho|biết|biet|làm|lam)(?![\p{L}\p{N}]))/giu, "$1bạn"],
  [/(^|[^\p{L}\p{N}])(?:bnhieu|bnhiu|bn|bao nhiu)(?![\p{L}\p{N}])/giu, "$1bao nhiêu"],
  [/(^|[^\p{L}\p{N}])(?:j|gỉ|rì)(?![\p{L}\p{N}])/giu, "$1gì"],
  [/(^|[^\p{L}\p{N}])(?:tđ|đtđ|dtd|đtd)(?![\p{L}\p{N}])/giu, "$1tiểu đường"],
  [/(^|[^\p{L}\p{N}])(?:bs)(?![\p{L}\p{N}])/giu, "$1bác sĩ"],
  [/(^|[^\p{L}\p{N}])(?:xn)(?![\p{L}\p{N}])/giu, "$1xét nghiệm"],
  [/(^|[^\p{L}\p{N}])(?:vs)(?![\p{L}\p{N}])/giu, "$1với"],
  [/(^|[^\p{L}\p{N}])(?:lm)(?![\p{L}\p{N}])/giu, "$1làm"],
];

export function expandShorthand(text: string) {
  // "70kg", "70 kg" là cân nặng, không phải "không".
  const guarded = text.replace(/(\d\s*)k(g|í)(?![\p{L}\p{N}])/giu, "$1kilogam").replace(/(\d)\s*k(?![\p{L}\p{N}])/giu, "$1 nghìn");
  return SHORTHAND.reduce((s, [re, to]) => s.replace(re, to), guarded);
}
