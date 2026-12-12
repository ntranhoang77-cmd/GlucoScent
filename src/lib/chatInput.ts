/**
 * Kiểm tra & làm sạch lịch sử trò chuyện gửi lên /api/chat (dùng phía máy chủ).
 */

export const MAX_TURNS = 12;
export const MAX_CHARS = 1500;
/** Giới hạn kích thước thân yêu cầu (ký tự) — đủ cho 12 lượt × 1500 ký tự kèm JSON. */
export const MAX_BODY_CHARS = 32_000;

export type ChatTurn = { role: "user" | "assistant"; content: string };

/**
 * Chỉ giữ tối đa 12 lượt gần nhất, mỗi lượt tối đa 1500 ký tự; bỏ lượt rỗng/sai vai trò;
 * bỏ các lượt của trợ lý ở đầu; lượt cuối phải là của người dùng. Không hợp lệ → null.
 */
export function parseMessages(body: unknown): ChatTurn[] | null {
  if (!body || typeof body !== "object" || !("messages" in body)) return null;
  const raw = (body as { messages: unknown }).messages;
  if (!Array.isArray(raw)) return null;
  const turns: ChatTurn[] = [];
  for (const m of raw.slice(-MAX_TURNS)) {
    if (!m || typeof m !== "object") continue;
    const role = (m as { role?: unknown }).role;
    const content = (m as { content?: unknown }).content;
    if ((role === "user" || role === "assistant") && typeof content === "string" && content.trim()) {
      turns.push({ role, content: content.slice(0, MAX_CHARS) });
    }
  }
  while (turns.length && turns[0].role !== "user") turns.shift();
  if (!turns.length || turns[turns.length - 1].role !== "user") return null;
  return turns;
}

/** Thân yêu cầu dạng chuỗi JSON → lịch sử hợp lệ, hoặc null. */
export function parseChatBody(raw: string): ChatTurn[] | null {
  if (raw.length > MAX_BODY_CHARS) return null;
  try {
    return parseMessages(JSON.parse(raw));
  } catch {
    return null;
  }
}
