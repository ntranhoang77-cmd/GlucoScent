import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const page = (title: string, extract: string, index = 1) => ({ title, index, extract, fullurl: `https://vi.wikipedia.org/wiki/${encodeURIComponent(title)}` });
const PARIS = page("Paris", "Paris (phiên âm: Pa-ri) là thủ đô và là thành phố lớn nhất của Pháp, nằm bên dòng sông Seine ở miền Bắc nước này.");
const LYON = page("Lyon", "Lyon là thành phố ở miền đông nam, nằm nơi hai dòng sông gặp nhau và nổi tiếng về ẩm thực.", 2);

const CAPITAL = page(
  "Thủ đô",
  "Thủ đô là trung tâm hành chính của một quốc gia. Thủ đô thường là nơi đặt các cơ quan quyền lực như cơ quan hành pháp, lập pháp và tư pháp tối cao.",
);

const urls: URL[] = [];
const headers: Array<Record<string, string>> = [];
function serve(...replies: Array<() => Response>) {
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    urls.push(new URL(url));
    headers.push(init.headers as Record<string, string>);
    return (replies.shift() ?? (() => new Response("", { status: 500 })))();
  });
}
const pages = (...list: unknown[]) => () => Response.json({ query: { pages: list } });
const load = () => import("@/lib/lookup");

beforeEach(() => {
  urls.length = 0;
  headers.length = 0;
  vi.resetModules();
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("tra cứu câu hỏi chung", () => {
  it("chỉ gửi từ khóa chủ đề, trả lời kèm nguồn", async () => {
    serve(pages(LYON, PARIS));
    const { lookUpTopic } = await load();
    const found = await lookUpTopic("Cho mình hỏi thủ đô của Pháp là gì ạ?");
    expect(urls[0].origin).toBe("https://vi.wikipedia.org");
    expect(urls[0].searchParams.get("gsrsearch")).toBe("thủ đô của Pháp");
    expect(headers[0]).toEqual({ "User-Agent": "web-assistant/1.0", Accept: "application/json" });
    expect(found?.text).toMatch(/^\*\*Paris\*\*\nParis là thủ đô/);
    expect(found?.source.href).toBe("https://vi.wikipedia.org/wiki/Paris");
  });

  it("chọn bài nói đúng tên riêng, không nhầm “Pháp” với “hành pháp”", async () => {
    for (const question of ["Thủ đô của Pháp là gì?", "thủ đô của pháp là gì vậy"]) {
      vi.resetModules();
      serve(pages(CAPITAL, { ...LYON, index: 2 }, { ...PARIS, index: 3 }));
      const { lookUpTopic } = await load();
      expect((await lookUpTopic(question))?.source.label, question).toBe("Wikipedia – Paris");
    }
  });

  it("câu trả lời nằm giữa bài thì trích đúng câu đó", async () => {
    const filler = "Đây là một câu mở đầu khá dài nói về lịch sử, địa lý, con người và văn hóa của đất nước này qua nhiều thời kỳ khác nhau, kèm theo nhiều chi tiết không liên quan. ".repeat(3);
    serve(pages(page("Pháp", `${filler}Thủ đô và thành phố lớn nhất của Pháp là Paris. Các đô thị lớn khác là Lyon và Marseille.`)));
    const { lookUpTopic } = await load();
    expect((await lookUpTopic("Thủ đô của Pháp là gì?"))?.text).toMatch(/^\*\*Pháp\*\*\nThủ đô và thành phố lớn nhất của Pháp là Paris\./);
  });

  it("nhớ kết quả, không hỏi lại cùng chủ đề", async () => {
    serve(pages(PARIS));
    const { lookUpTopic } = await load();
    await lookUpTopic("Thủ đô của Pháp là gì?");
    expect((await lookUpTopic("thủ đô của Pháp là gì vậy"))?.text).toContain("Paris");
    expect(urls).toHaveLength(1);
  });

  it("không đúng chủ đề thì không trả lời", async () => {
    serve(pages(LYON));
    const { lookUpTopic } = await load();
    expect(await lookUpTopic("Ai phát minh ra bóng đèn?")).toBeNull();
  });

  it("dịch vụ lỗi: bỏ qua và nghỉ một lúc", async () => {
    serve(() => new Response("", { status: 503 }), pages(PARIS));
    const { lookUpTopic } = await load();
    const at = Date.now();
    expect(await lookUpTopic("Thủ đô của Pháp là gì?", undefined, at)).toBeNull();
    expect(await lookUpTopic("Thủ đô của Pháp là gì?", undefined, at + 1000)).toBeNull();
    expect(urls).toHaveLength(1);
    expect((await lookUpTopic("Thủ đô của Pháp là gì?", undefined, at + 3 * 60_000))?.text).toContain("Paris");
  });

  it("không tra thuốc, chính trị, thông tin cá nhân", async () => {
    const { canLookUp } = await load();
    for (const q of ["uống thuốc gì để hạ sốt", "số điện thoại 0912345678 của ai", "giá vàng hôm nay", "bệnh của mẹ mình là gì"]) expect(canLookUp(q), q).toBe(false);
    expect(canLookUp("Núi cao nhất thế giới là núi nào?")).toBe(true);
  });
});
