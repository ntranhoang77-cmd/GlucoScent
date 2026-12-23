import type { SourceId } from "./sources";

/** Một câu trả lời về sức khỏe: nội dung ngắn gọn, có nguồn, kèm câu hỏi gợi ý tiếp theo. */
export type HealthEntry = {
  id: string;
  question: string;
  answer: string;
  /** Các cách hỏi khác nhau mà người dùng hay gõ. */
  ask: string[];
  sources: SourceId[];
  /** Mã các mục nên gợi ý hỏi tiếp. */
  next: string[];
  /** Chỉ trả lời khi câu hỏi có nhắc tới bệnh, hoặc tới một trong các từ này ("sống được bao lâu" một mình thì chưa đủ rõ). */
  anchor?: true | string[];
  /** Nên hiện nút "Khi nào cần đi khám". */
  doctor?: boolean;
};
