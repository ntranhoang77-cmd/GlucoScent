import { detailOnly, topicOf } from "./lookup";

const TAIL = String.raw`(?:\s+(?:thì sao|thì thế nào|thì như thế nào|sao|là gì|là bao nhiêu|nhỉ|ạ|vậy|hả|bạn|em|thì))*\s*[?.!]*$`;
/** "Còn Hàn Quốc thì sao?", "thế còn năm 1995?" */
const SWAP = new RegExp(String.raw`^(?:(?:thế|vậy|à|ừ|rồi|ok)\s+)*(?:còn|với)\s+(?:của\s+|ở\s+)?(.{1,40}?)${TAIL}`, "iu");
const NUMBER = /\d[\d.,/]*\d|\d/u;
const CURRENCY = /^(?:(?:thế|vậy|còn|ở đó|họ|người ta|(?:nước|chỗ|nơi) (?:này|đó|ấy))\s+)*(?:dùng|xài|tiêu) (?:đồng )?tiền gì/iu;

/**
 * Ghép câu hỏi nối tiếp với câu trước để thành câu đủ ý:
 * "Dân số Nhật Bản?" → "Còn Hàn Quốc thì sao?" = "Dân số Hàn Quốc?"; "Einstein là ai?" → "Ông ấy sinh năm nào?" = "Einstein sinh năm nào?".
 * Không ghép được thì trả null.
 */
export function followUp(question: string, previous: string): string | null {
  const text = question.normalize("NFC").trim();
  const before = previous.normalize("NFC").trim();
  if (!text || text.length > 80 || before.length > 140) return null;

  const other = text.match(SWAP)?.[1]?.trim();
  if (other) {
    const number = other.match(NUMBER)?.[0];
    if (number && NUMBER.test(before)) return before.replace(NUMBER, number);
    const { thing } = topicOf(before);
    const at = thing ? before.toLowerCase().indexOf(thing.toLowerCase()) : -1;
    return at >= 0 ? before.slice(0, at) + other + before.slice(at + thing.length) : null;
  }

  const { thing } = topicOf(before);
  if (!thing || thing.length > 40) return null;
  if (CURRENCY.test(text)) return `${thing} dùng tiền gì?`;
  const detail = detailOnly(text);
  return detail ? `${thing} ${detail}?` : null;
}
