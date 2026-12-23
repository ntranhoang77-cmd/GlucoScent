import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const page = (title: string, extract: string, index = 1) => ({ title, index, extract, fullurl: `https://vi.wikipedia.org/wiki/${encodeURIComponent(title)}` });
const PARIS = page("Paris", "Paris (phiên âm: Pa-ri) là thủ đô và là thành phố lớn nhất của Pháp, nằm bên dòng sông Seine ở miền Bắc nước này.");
const LYON = page("Lyon", "Lyon là thành phố ở miền đông nam nước Pháp, nằm nơi hai dòng sông gặp nhau và nổi tiếng về ẩm thực.", 2);
const JAPAN = page(
  "Nhật Bản",
  "Nhật Bản (日本) là một đảo quốc ở vùng Đông Á. Quốc gia này nằm bên rìa phía đông của Biển Nhật Bản. Dân số Nhật Bản khoảng 123 triệu người, đứng thứ 12 thế giới. Câu này bị cắt dở...",
);
const NGUYEN_DU = page("Nguyễn Du", "Nguyễn Du (chữ Hán: 阮攸; 3 tháng 1 năm 1766 – 16 tháng 9 năm 1820), tên tự là Tố Như, là một nhà thơ, nhà văn hóa lớn của Việt Nam.");
const EINSTEIN = page("Albert Einstein", "Albert Einstein là một nhà vật lý lý thuyết người Đức, người phát triển thuyết tương đối.");
const missing = (title: string) => ({ title, missing: true });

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
  it("tách sự vật và chi tiết được hỏi", async () => {
    const { topicOf } = await load();
    for (const [question, thing, hasDetail] of [
      ["Cho mình hỏi dân số của Nhật Bản là bao nhiêu ạ?", "Nhật Bản", true],
      ["Nguyễn Du sinh năm nào?", "Nguyễn Du", true],
      ["Vịnh Hạ Long nằm ở đâu?", "Vịnh Hạ Long", true],
      ["blockchain là gì", "blockchain", false],
      ["Einstein là ai?", "Einstein", false],
      ["triệu chứng của bệnh sởi là gì", "bệnh sởi", true],
      ["Ai viết Số đỏ?", "Số đỏ", true],
    ] as const) {
      const topic = topicOf(question);
      expect([topic.thing, Boolean(topic.detail)], question).toEqual([thing, hasDetail]);
    }
  });

  it("chỉ gửi từ khóa chủ đề, trả lời đúng chi tiết kèm nguồn", async () => {
    serve(pages(JAPAN));
    const { lookUpTopic } = await load();
    const found = await lookUpTopic("Cho mình hỏi dân số của Nhật Bản là bao nhiêu ạ?");
    expect(urls).toHaveLength(1);
    expect(urls[0].origin).toBe("https://vi.wikipedia.org");
    expect(urls[0].searchParams.get("titles")).toBe("Nhật Bản");
    expect(headers[0]).toEqual({ "User-Agent": "web-assistant/1.0", Accept: "application/json" });
    expect(found?.text).toMatch(/^\*\*Nhật Bản\*\*\nDân số Nhật Bản khoảng 123 triệu người, đứng thứ 12 thế giới\.\n/);
    expect(found?.source.href).toContain("https://vi.wikipedia.org/wiki/");
  });

  it("hỏi năm sinh thì giữ phần ngày tháng trong ngoặc", async () => {
    serve(pages(missing("nguyễn du"), NGUYEN_DU));
    const { lookUpTopic } = await load();
    expect((await lookUpTopic("nguyễn du sinh năm nào"))?.text).toContain("3 tháng 1 năm 1766");
  });

  it("theo tên chuyển hướng, không có thì tìm bài có tên gần nhất", async () => {
    serve(() => Response.json({ query: { redirects: [{ from: "Einstein", to: "Albert Einstein" }], pages: [EINSTEIN] } }));
    let { lookUpTopic } = await load();
    expect((await lookUpTopic("Einstein là ai?"))?.source.label).toBe("Wikipedia – Albert Einstein");

    vi.resetModules();
    urls.length = 0;
    serve(pages(missing("Einstein")), pages(page("Danh sách phát minh của Einstein", EINSTEIN.extract), { ...LYON, index: 2 }, { ...EINSTEIN, index: 3 }));
    ({ lookUpTopic } = await load());
    expect((await lookUpTopic("Einstein là ai?"))?.source.label).toBe("Wikipedia – Albert Einstein");
    expect(urls[1].searchParams.get("gsrsearch")).toBe("Einstein");
  });

  it("chi tiết không có trong phần giới thiệu thì nói rõ", async () => {
    serve(pages(EINSTEIN));
    const { lookUpTopic } = await load();
    expect((await lookUpTopic("Albert Einstein cao bao nhiêu"))?.text).toContain("chưa nêu đúng chi tiết");
  });

  it("nhớ kết quả, không hỏi lại cùng chủ đề", async () => {
    serve(pages(JAPAN));
    const { lookUpTopic } = await load();
    await lookUpTopic("Dân số Nhật Bản là bao nhiêu?");
    expect((await lookUpTopic("Nhật Bản nằm ở đâu vậy"))?.text).toContain("Đông Á");
    expect(urls).toHaveLength(1);
  });

  it("không có bài đúng tên thì không trả lời", async () => {
    serve(pages(missing("Xe đạp")), pages(LYON, PARIS));
    const { lookUpTopic } = await load();
    expect(await lookUpTopic("Ai phát minh ra xe đạp?")).toBeNull();
  });

  it("dịch vụ lỗi: bỏ qua và nghỉ một lúc", async () => {
    serve(() => new Response("", { status: 503 }), pages(JAPAN));
    const { lookUpTopic } = await load();
    const at = Date.now();
    expect(await lookUpTopic("Dân số Nhật Bản?", undefined, at)).toBeNull();
    expect(await lookUpTopic("Dân số Nhật Bản?", undefined, at + 1000)).toBeNull();
    expect(urls).toHaveLength(1);
    expect((await lookUpTopic("Dân số Nhật Bản?", undefined, at + 3 * 60_000))?.text).toContain("123 triệu");
  });

  it("không tra thuốc, chính trị, thông tin cá nhân", async () => {
    const { canLookUp } = await load();
    for (const q of ["uống thuốc gì để hạ sốt", "số điện thoại 0912345678 của ai", "giá vàng hôm nay", "bệnh của mẹ mình là gì"]) expect(canLookUp(q), q).toBe(false);
    expect(canLookUp("Núi cao nhất thế giới là núi nào?")).toBe(true);
  });
});
