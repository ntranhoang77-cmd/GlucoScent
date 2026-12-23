import { describe, expect, it } from "vitest";
import { matchEntries } from "@/lib/agent";
import { LIBRARY } from "@/lib/knowledge";
import { OUTSIDE, QUESTIONS } from "./questionSet";

describe("độ chính xác khi hiểu câu hỏi", () => {
  it("mọi đáp án trong bộ câu hỏi là mục có thật", () => {
    const ids = new Set(LIBRARY.map((e) => e.id));
    for (const [question, expected] of QUESTIONS) for (const id of expected.split("|")) expect(ids, question).toContain(id);
  });

  it("trả lời đúng mục cho ít nhất 95% câu hỏi", () => {
    const wrong = QUESTIONS.flatMap(([question, expected]) => {
      const { found, close } = matchEntries(question);
      if (found.length && found.every((f) => expected.split("|").includes(f.entry.id))) return [];
      const got = (found.length ? found : close).map((h) => `${h.entry.id} ${h.score.toFixed(2)}`).join(", ");
      return [`${question} → cần ${expected}, được ${found.length ? "" : "(chưa chắc) "}${got || "không có gì"}`];
    });
    if (process.env.SHOW_MISSES) console.log(`Sai ${wrong.length}/${QUESTIONS.length}\n${wrong.join("\n")}`);
    expect(1 - wrong.length / QUESTIONS.length, wrong.join("\n")).toBeGreaterThanOrEqual(0.95);
  });

  it("câu hỏi ngoài kho kiến thức thì không trả lời bừa", () => {
    const wrong = OUTSIDE.flatMap((q) => matchEntries(q).found.map((f) => `${q} → ${f.entry.id} ${f.score.toFixed(2)}`));
    if (process.env.SHOW_MISSES) console.log(`Trả lời bừa ${wrong.length}/${OUTSIDE.length}\n${wrong.join("\n")}`);
    expect(wrong).toEqual([]);
  });
});
