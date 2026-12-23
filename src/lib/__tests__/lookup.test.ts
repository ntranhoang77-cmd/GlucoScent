import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const page = (title: string, extract: string) => ({ title, extract, fullurl: `https://vi.wikipedia.org/wiki/${encodeURIComponent(title)}` });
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
const titles = (...list: string[]) => () => Response.json({ query: { search: list.map((title) => ({ title })) } });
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
    expect(found?.sources[0].href).toContain("https://vi.wikipedia.org/wiki/");
  });

  it("hỏi năm sinh thì giữ phần ngày tháng trong ngoặc", async () => {
    serve(pages(missing("nguyễn du"), NGUYEN_DU));
    const { lookUpTopic } = await load();
    expect((await lookUpTopic("nguyễn du sinh năm nào"))?.text).toContain("3 tháng 1 năm 1766");
  });

  it("theo tên chuyển hướng, không có thì tìm bài có tên gần nhất", async () => {
    serve(() => Response.json({ query: { redirects: [{ from: "Einstein", to: "Albert Einstein" }], pages: [EINSTEIN] } }));
    let { lookUpTopic } = await load();
    expect((await lookUpTopic("Einstein là ai?"))?.sources[0].label).toBe("Wikipedia – Albert Einstein");

    vi.resetModules();
    urls.length = 0;
    serve(pages(missing("Einstein")), titles("Danh sách phát minh của Einstein", "Lyon", "Bảo tàng Albert Einstein", "Albert Einstein"), pages(EINSTEIN));
    ({ lookUpTopic } = await load());
    expect((await lookUpTopic("Einstein là ai?"))?.sources[0].label).toBe("Wikipedia – Albert Einstein");
    expect(urls[1].searchParams.get("srsearch")).toBe("Einstein");
  });

  it("phần giới thiệu không ghi con số thì lấy số mới nhất trên Wikidata", async () => {
    const river = { ...page("Sông Hương", "Sông Hương là con sông nổi tiếng chảy qua trung tâm thành phố Huế, miền Trung Việt Nam."), pageprops: { wikibase_item: "Q1138600" } };
    const claim = (amount: string, year: string, rank = "normal", unit = "http://www.wikidata.org/entity/Q828224") => ({
      rank,
      mainsnak: { datavalue: { value: { amount, unit } } },
      qualifiers: { P585: [{ datavalue: { value: { time: `+${year}-01-01T00:00:00Z` } } }] },
    });
    serve(pages(river), () => Response.json({ claims: { P2043: [claim("+30", "2001"), claim("+80", "2015"), claim("+999", "2020", "deprecated")] } }));
    const { lookUpTopic } = await load();
    const found = await lookUpTopic("Sông Hương dài bao nhiêu?");
    expect(found?.text).toContain("Chiều dài: khoảng **80 km** (số liệu năm 2015).");
    expect(found?.sources.map((s) => s.label)).toEqual(["Wikidata – Sông Hương", "Wikipedia – Sông Hương"]);
    expect(urls[1].searchParams.get("entity")).toBe("Q1138600");

    vi.resetModules();
    serve(pages(river), () => new Response("", { status: 500 }));
    expect((await (await load()).lookUpTopic("Sông Hương dài bao nhiêu?"))?.text).toContain("chưa nêu đúng chi tiết");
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
    serve(pages(missing("Xe đạp")), titles("Lyon", "Paris"));
    const { lookUpTopic } = await load();
    expect(await lookUpTopic("Ai phát minh ra xe đạp?")).toBeNull();
  });

  it("lỗi lẻ tẻ thì bỏ qua, bị từ chối hoặc lỗi liên tiếp thì nghỉ một lúc", async () => {
    const fail = (status: number) => () => new Response("", { status });
    serve(fail(503), pages(JAPAN));
    let { lookUpTopic } = await load();
    const at = Date.now();
    expect(await lookUpTopic("Dân số Nhật Bản?", undefined, at)).toBeNull();
    expect((await lookUpTopic("Dân số Nhật Bản?", undefined, at + 1000))?.text).toContain("123 triệu");

    vi.resetModules();
    urls.length = 0;
    serve(fail(429), pages(JAPAN));
    ({ lookUpTopic } = await load());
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
