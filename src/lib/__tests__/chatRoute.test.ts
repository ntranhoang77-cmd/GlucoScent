import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AgentEvent } from "@/lib/agent";

/** Một lượt trả lời dạng SSE của Messages API. */
function reply(blocks: Array<{ text: string } | { tool: string; input: unknown }>) {
  const events: unknown[] = [
    { type: "message_start", message: { id: "m", type: "message", role: "assistant", model: "x", content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } } },
  ];
  blocks.forEach((b, index) => {
    const isText = "text" in b;
    events.push({ type: "content_block_start", index, content_block: isText ? { type: "text", text: "" } : { type: "tool_use", id: `t${index}`, name: b.tool, input: {} } });
    events.push({ type: "content_block_delta", index, delta: isText ? { type: "text_delta", text: b.text } : { type: "input_json_delta", partial_json: JSON.stringify(b.input) } });
    events.push({ type: "content_block_stop", index });
  });
  const stop_reason = blocks.some((b) => "tool" in b) ? "tool_use" : "end_turn";
  events.push({ type: "message_delta", delta: { stop_reason, stop_sequence: null }, usage: { output_tokens: 1 } }, { type: "message_stop" });
  const body = events.map((e) => `event: ${(e as { type: string }).type}\ndata: ${JSON.stringify(e)}\n\n`).join("");
  return new Response(body, { status: 200, headers: { "Content-Type": "text/event-stream" } });
}

async function chat(question: string) {
  const { POST } = await import("@/app/api/chat/route");
  const res = await POST(new Request("https://gluco.test/api/chat", { method: "POST", body: JSON.stringify({ messages: [{ role: "user", content: question }] }) }));
  const events = (await res.text()).trim().split("\n").map((line) => JSON.parse(line) as AgentEvent);
  return { events, text: events.map((e) => (e.type === "text" ? e.text : "")).join("") };
}

const sent: Array<{ url: string; body: Record<string, unknown> }> = [];
function serve(...responses: Array<() => Response>) {
  vi.stubGlobal("fetch", async (url: string | URL | Request, init?: RequestInit) => {
    sent.push({ url: String(url instanceof Request ? url.url : url), body: JSON.parse(String(init?.body)) });
    return (responses.shift() ?? (() => new Response("{}", { status: 500 })))();
  });
}

beforeEach(() => {
  sent.length = 0;
  vi.resetModules();
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.stubEnv("ANTHROPIC_API_KEY", "");
  vi.stubEnv("AI_GATEWAY_API_KEY", "khoa-gateway");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("/api/chat qua AI Gateway", () => {
  it("AI gọi công cụ, nhận kết quả rồi trả lời", async () => {
    serve(
      () => reply([{ text: "Để mình xem nhé." }, { tool: "explain_result", input: { level: 2, situations: ["pregnant"] } }]),
      () => reply([{ text: "Mức 2 là đường trong nước tiểu ở mức vừa." }]),
    );
    const { events, text } = await chat("Mình mang thai, nước mức 2");

    expect(sent[0].url).toMatch(/^https:\/\/ai-gateway\.vercel\.sh\/v1\/messages/);
    expect(sent[0].body.model).toBe("anthropic/claude-opus-5.5");
    expect(sent[0].body).not.toHaveProperty("fallbacks");
    const messages = sent[1].body.messages as Array<{ role: string; content: Array<{ type: string; content?: string }> }>;
    expect(messages.at(-1)?.content[0]).toMatchObject({ type: "tool_result", content: expect.stringContaining("Đang mang thai") });

    expect(events[0]).toEqual({ type: "mode", mode: "ai" });
    expect(events.some((e) => e.type === "step")).toBe(true);
    expect(events.some((e) => e.type === "actions" && e.actions.some((a) => a.href.endsWith("#me-bau")))).toBe(true);
    expect(text).toBe("Để mình xem nhé.\n\nMức 2 là đường trong nước tiểu ở mức vừa.");
  });

  it("chưa mở tín dụng (403): trả lời tại chỗ và tạm ngưng gọi AI", async () => {
    const denied = () => new Response(JSON.stringify({ error: { message: "add a credit card" } }), { status: 403 });
    serve(denied);
    const first = await chat("Giá bao nhiêu tiền?");
    expect(first.events[0]).toEqual({ type: "mode", mode: "offline" });
    expect(first.text).toContain("80.000đ");

    const { POST } = await import("@/app/api/chat/route");
    await (await POST(new Request("https://gluco.test/api/chat", { method: "POST", body: JSON.stringify({ messages: [{ role: "user", content: "Xin chào" }] }) }))).text();
    expect(sent).toHaveLength(1);
  });

  it("câu hỏi về bệnh: đưa tài liệu cho AI, trả lời xong thì gửi nguồn và câu hỏi tiếp", async () => {
    serve(() => reply([{ text: "Khát nhiều, tiểu nhiều." }]));
    const { events } = await chat("Dấu hiệu của bệnh tiểu đường là gì?");
    const messages = sent[0].body.messages as Array<{ content: Array<{ text: string }> }>;
    expect(messages[0].content[0].text).toMatch(/^<tai_lieu>/);
    expect(messages[0].content[1].text).toBe("Dấu hiệu của bệnh tiểu đường là gì?");
    expect(events.at(-2)?.type).toBe("sources");
    expect(events.at(-1)?.type).toBe("suggest");
  });

  it("không có AI: câu hỏi chung được tra cứu, tra không được thì vẫn trả lời", async () => {
    vi.stubEnv("GLUCOSCENT_AI_MODE", "offline");
    vi.stubGlobal("fetch", async () =>
      Response.json({ query: { pages: [{ title: "Paris", index: 1, fullurl: "https://vi.wikipedia.org/wiki/Paris", extract: "Paris là thủ đô và là thành phố lớn nhất của Pháp, nằm bên dòng sông Seine." }] } }),
    );
    const { events, text } = await chat("Thủ đô của Pháp là gì?");
    expect(text).toContain("Paris là thủ đô");
    expect(events.at(-1)).toMatchObject({ type: "sources", sources: [{ href: "https://vi.wikipedia.org/wiki/Paris" }] });

    vi.stubGlobal("fetch", async () => new Response("", { status: 500 }));
    expect((await chat("Thủ đô của nước Ý là gì?")).text).toMatch(/\S/);
  });
});
