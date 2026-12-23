import type { KnowledgeAction } from "@/lib/assistant";
import type { RGB } from "@/lib/colorAnalysis";
import type { Source } from "@/lib/health";
import { COLOR_SCALE } from "@/lib/site";

/** Kết quả đọc màu từ ảnh gắn với câu trả lời (chỉ mức màu và màu đại diện, không giữ ảnh). */
export type PhotoReading = { level: number; position: number; color: RGB };

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  actions?: KnowledgeAction[];
  /** Nguồn tham khảo của câu trả lời. */
  sources?: Source[];
  /** Câu hỏi gợi ý tiếp theo. */
  next?: string[];
  /** Tin nhắn tạo ngay trên máy (đọc màu từ ảnh), không gửi tới máy chủ. */
  local?: boolean;
  reading?: PhotoReading;
  /** Việc trợ lý đã làm để trả lời (đối chiếu thang màu, tính chi phí, điền đơn…). */
  steps?: string[];
  /** Câu hỏi soạn sẵn từ kết quả ảnh, chỉ gửi đi khi người dùng bấm. */
  ask?: string;
};

export const MAX_LEVEL = COLOR_SCALE.length - 1;

/** Hội thoại được giữ trong phiên trình duyệt (đóng tab là xóa), dùng chung cho khung chat ở mọi trang. */
const STORAGE_KEY = "glucoscent:chat:v1";
const MAX_STORED = 40;

let idCounter = 0;
export const nextId = () => `m${Date.now().toString(36)}${(idCounter++).toString(36)}`;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;
const strings = (value: unknown, max: number) => (Array.isArray(value) ? value.filter((x): x is string => typeof x === "string" && x !== "").slice(0, max) : []);
const orNothing = <T,>(list: T[]) => (list.length ? list : undefined);

/** Chỉ nhận đường dẫn trong trang này. */
export const isAction = (value: unknown): value is KnowledgeAction =>
  isRecord(value) && typeof value.href === "string" && /^\/(?!\/)/.test(value.href) && typeof value.label === "string";

export const isSource = (value: unknown): value is Source =>
  isRecord(value) && typeof value.href === "string" && value.href.startsWith("https://") && typeof value.label === "string";

function isReading(value: unknown): value is PhotoReading {
  if (!isRecord(value)) return false;
  const { level, position, color } = value;
  return (
    COLOR_SCALE.some((c) => c.level === level) &&
    typeof position === "number" &&
    position >= 0 &&
    position <= MAX_LEVEL &&
    Array.isArray(color) &&
    color.length === 3 &&
    color.every((v) => Number.isInteger(v) && v >= 0 && v <= 255)
  );
}

/** Dữ liệu đọc lại từ trình duyệt có thể đã bị sửa hoặc thuộc bản cũ: chỉ giữ phần hợp lệ. */
export function reviveMessages(data: unknown): ChatMessage[] | null {
  if (!Array.isArray(data)) return null;
  const messages = data.flatMap((item): ChatMessage[] => {
    if (!isRecord(item)) return [];
    const { id, role, content, actions, sources, next, local, reading, steps, ask } = item;
    if (typeof id !== "string" || (role !== "user" && role !== "assistant") || typeof content !== "string" || !content) return [];
    return [
      {
        id,
        role,
        content,
        actions: Array.isArray(actions) ? orNothing(actions.filter(isAction).slice(0, 3)) : undefined,
        sources: Array.isArray(sources) ? orNothing(sources.filter(isSource).slice(0, 4)) : undefined,
        next: orNothing(strings(next, 3)),
        local: local === true || undefined,
        reading: isReading(reading) ? reading : undefined,
        steps: orNothing(strings(steps, 4)),
        ask: typeof ask === "string" ? ask : undefined,
      },
    ];
  });
  return messages.some((m) => m.role === "user") ? messages : null;
}

export function loadConversation(): ChatMessage[] | null {
  try {
    return reviveMessages(JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) ?? "null"));
  } catch {
    return null;
  }
}

export function saveConversation(messages: ChatMessage[]) {
  try {
    const finished = messages.filter((m) => m.content);
    if (finished.some((m) => m.role === "user")) window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(finished.slice(-MAX_STORED)));
    else window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Trình duyệt chặn lưu trữ (chế độ riêng tư…): bỏ qua.
  }
}

/** Chia hội thoại thành từng lượt: câu hỏi và các câu trả lời theo sau. */
export function groupTurns(messages: ChatMessage[]): ChatMessage[][] {
  const turns: ChatMessage[][] = [];
  for (const m of messages) {
    if (m.role === "user" || !turns.length) turns.push([m]);
    else turns[turns.length - 1].push(m);
  }
  return turns;
}
