import { describe, it } from "vitest";
import { planAnswer } from "@/lib/agent";
import { SOURCES } from "@/lib/health";
import { lookUpTopic } from "@/lib/lookup";

/** Chỉ chạy khi bấm chạy tay trên GitHub Actions (LIVE_LOOKUP=1): tra Wikipedia thật và mở thử các liên kết nguồn. */
const CASES: Array<[string, RegExp]> = [
  ["Dân số Nhật Bản là bao nhiêu?", /\*\*1\d\d\.\d{3}\.\d{3} người/],
  ["Sông Hương dài bao nhiêu", /\*\*\d+[^*]*km\*\*/],
  ["Vitamin D là gì?", /vitamin/i],
  ["triệu chứng của bệnh sởi là gì", /Sởi[^]*(?:sốt|ban)/i],
  ["Ai viết Số đỏ?", /Vũ Trọng Phụng/],
  ["Hồ Chí Minh sinh năm nào?", /1890/],
  ["ai phát minh ra xe đạp", /xe đạp/i],
  ["Diện tích Hà Nội là bao nhiêu", /km/],
  ["FIFA là gì", /bóng đá/],
  ["ca sĩ Trịnh Công Sơn là ai", /nhạc sĩ/],
];

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe.skipIf(!process.env.LIVE_LOOKUP)("chạy thử với dịch vụ thật", () => {
  it("tra câu hỏi chung", { timeout: 120_000 }, async () => {
    let right = 0;
    let wrong = 0;
    for (const [question, expected] of CASES) {
      const { lookup, events } = planAnswer([{ role: "user", content: question }]);
      const found = lookup ? await lookUpTopic(question) : null;
      const text = found?.text ?? (lookup ? "" : events.map((e) => (e.type === "text" ? e.text : "")).join(""));
      const ok = expected.test(text);
      if (ok) right++;
      else if (text) wrong++;
      process.stdout.write(`${ok ? "ĐÚNG" : text ? "SAI " : "BỎ  "} ${question} → ${text ? text.replace(/\n+/g, " ").slice(0, 260) : "không có"}${lookup ? "" : " [không tra]"}\n`);
      if (lookup) await pause(2500);
    }
    process.stdout.write(`Đúng ${right}/${CASES.length}, sai ${wrong}\n`);
  });

  it("liên kết nguồn còn mở được", { timeout: 120_000 }, async () => {
    const links = Object.values(SOURCES).map((s) => s.href);
    const states = await Promise.all(
      links.map(async (href, i) => {
        await pause((i % 8) * 400);
        const res = await fetch(href, { headers: { "User-Agent": "Mozilla/5.0 (link check)" }, signal: AbortSignal.timeout(20_000) }).catch((error: Error) => error.name);
        if (typeof res === "string") return `${res} ${href}`;
        const title = res.ok ? ((await res.text()).match(/<title[^>]*>([^<]*)/i)?.[1].trim() ?? "") : "";
        return `${res.status}${res.redirected ? ` → ${res.url}` : ""} ${href} | ${title}`;
      }),
    );
    process.stdout.write(states.map((s) => `LIÊN KẾT ${s}\n`).join("") + `Liên kết: ${links.length}, mở được ngay ${states.filter((s) => s.startsWith("200")).length}\n`);
  });
});
