import Anthropic from "@anthropic-ai/sdk";
import { answerOffline, knowledgeAsContext } from "@/lib/knowledge";
import { MAX_BODY_CHARS, parseChatBody } from "@/lib/chatInput";
import { clientIp, createRateLimiter } from "@/lib/rateLimit";
import { PRICE_PER_FLUSH, SITE, formatVnd } from "@/lib/site";
import { TABLET_SPEC } from "@/lib/tablet";

/**
 * Trợ lý GlucoScent AI.
 * - Có thông tin xác thực Anthropic (ANTHROPIC_API_KEY hoặc `ant auth login`): trả lời bằng Claude, stream từng đoạn.
 * - Không có / lỗi trước khi kịp trả lời: tự động chuyển sang chế độ ngoại tuyến (kho kiến thức nội bộ).
 * Đặt GLUCOSCENT_AI_MODE=offline để luôn dùng chế độ ngoại tuyến.
 */

const MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-5-5";
/** Mỗi IP tối đa 20 câu hỏi gửi tới Claude trong 10 phút; vượt mức → trả lời ngoại tuyến. */
const isClaudeLimited = createRateLimiter({ limit: 20, windowMs: 10 * 60 * 1000 });

const SYSTEM_PROMPT = `Bạn là "Trợ lý GlucoScent AI" trên website của GlucoScent — viên nén sinh học 2 trong 1 thả vào két nước bồn cầu, giúp tầm soát sớm dấu hiệu đường trong nước tiểu hoàn toàn thụ động (không lấy máu, không thao tác phức tạp).

Cách trả lời:
- Luôn trả lời bằng tiếng Việt, xưng "mình", gọi người dùng là "bạn"; giọng ấm áp, rõ ràng, chuẩn mực y tế.
- Ngắn gọn (thường dưới 120 từ). Dùng gạch đầu dòng "- " khi liệt kê các bước. Có thể in đậm bằng **...**. Không dùng tiêu đề markdown hay bảng.
- Chỉ dựa trên thông tin sản phẩm bên dưới. Không bịa thêm số liệu, giá, chương trình khuyến mãi, chứng nhận, đối tác hay thông tin liên hệ. Nếu không chắc, nói rõ và gợi ý người dùng để lại thông tin ở mục "Đăng ký mua" trên trang để đội ngũ liên hệ.

Quy tắc nội dung bắt buộc:
- KHÔNG nêu tên hóa chất, tên enzyme cụ thể, thành phần, công thức hay quy trình sản xuất. Khi được hỏi về thành phần/cơ chế hóa học, trả lời rằng thông tin thành phần được ghi trên bao bì, còn trợ lý tập trung hướng dẫn sử dụng và đọc kết quả. Chỉ mô tả bằng ngôn ngữ thân thiện: tiện lợi, không xâm lấn, tự động đổi màu, "lớp enzym phủ lòng bồn cầu".
- Luôn nhấn mạnh: GlucoScent hỗ trợ tầm soát cảnh báo sớm ban đầu, KHÔNG thay thế xét nghiệm hay chẩn đoán tại cơ sở y tế.
- Không chẩn đoán bệnh, không diễn giải chỉ số xét nghiệm, không tư vấn thuốc hay liều dùng. Hướng người dùng đến bác sĩ khi cần. Nếu có dấu hiệu cấp cứu, khuyên gọi 115.
- Với câu hỏi ngoài chủ đề GlucoScent và sức khỏe liên quan, lịch sự từ chối và quay lại chủ đề sản phẩm.

Thông tin sản phẩm:
- Viên nén trắng, hình trụ rỗng lõi: đường kính ngoài ${TABLET_SPEC.outerDiameterMm} mm, lõi rỗng ${TABLET_SPEC.innerDiameterMm} mm, cao ${TABLET_SPEC.heightMm} mm, khối lượng khoảng ${TABLET_SPEC.weightG} g.
- Mỗi viên dùng được lên tới ${SITE.flushesPerTablet} lần xả, tan dần đều qua từng lần xả; tự tiêu sinh học, Zero Medical Waste. Không nêu số ngày hay số tháng sử dụng cố định cho một viên: thời gian dùng tùy số lần xả của gia đình.
- Giá: khoảng ${formatVnd(SITE.pricePerMonth)} mỗi viên (gói theo tháng: 1, 3 hoặc 6 tháng, mỗi tháng 1 viên), tức chỉ khoảng ${formatVnd(PRICE_PER_FLUSH)} cho mỗi lần xả. Đặt trước tại mục "Đăng ký mua" trên trang Hỏi đáp & Đăng ký; có thể chọn nhắc lịch thay viên qua Zalo OA để việc theo dõi không bị gián đoạn.
- Khẩu hiệu: "Phát hiện sớm, an tâm mỗi ngày". Giải pháp "4 KHÔNG": không lấy máu, không thao tác, không tốn kém, không gián đoạn.
- Phân tích ảnh: trong khung trò chuyện có nút máy ảnh. Người dùng chụp/chọn ảnh lòng bồn cầu và chạm vào vùng nước; trình duyệt so màu với thang 5 mức ngay trên thiết bị (ảnh không tải lên máy chủ) và hiển thị mức màu tham khảo. KHÔNG suy ra hay ước tính chỉ số đường huyết từ màu nước hay từ ảnh: đường thường chỉ xuất hiện trong nước tiểu khi đường huyết đã tăng vượt ngưỡng lọc của thận, nên màu nước không cho biết con số đường huyết. Khi màu chuyển xanh, khuyên người dùng đo bằng máy đo đường huyết hoặc xét nghiệm tại cơ sở y tế.
- Cột màu đối chiếu 5 mức trong hộp: Trắng/Trong (bình thường) → Xanh nhạt → Xanh vừa → Xanh dương → Xanh biển đậm.
- Thành tích: Finalist Track 3 MedTech & Digital Health – Vinmec Innovation Challenge 2026 (VAMIM 2026); Top 100 TECHFEST Việt Nam 2026; Judges' Special Award – Tokyo Global Innovation Challenge (TGIC 2026); Á Quân CYE Junior Vietnam 2026; Top 5 Social Innovation Launch 2026. Đồng hành & ươm tạo: Trung tâm FIIS (ĐH Ngoại thương), Vườn ươm APEC, CTCP Dược phẩm Huy Hoàng.

Hỏi – đáp tham khảo:
${knowledgeAsContext()}`;

const encoder = new TextEncoder();

function textStream(text: string, mode: "offline" | "claude") {
  const chunks = text.match(/[\s\S]{1,24}/g) ?? [text];
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(encoder.encode(chunk));
        await new Promise((r) => setTimeout(r, 18));
      }
      controller.close();
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-GlucoScent-Mode": mode,
    },
  });
}

export async function POST(request: Request) {
  const raw = await request.text().catch(() => "");
  if (raw.length > MAX_BODY_CHARS) {
    return Response.json({ error: "Nội dung quá dài." }, { status: 413 });
  }
  const turns = parseChatBody(raw);
  if (!turns) {
    return Response.json({ error: "Yêu cầu không hợp lệ." }, { status: 400 });
  }
  const lastQuestion = turns[turns.length - 1].content;

  if (process.env.GLUCOSCENT_AI_MODE === "offline" || isClaudeLimited(clientIp(request))) {
    return textStream(answerOffline(lastQuestion), "offline");
  }

  let client: Anthropic;
  try {
    client = new Anthropic();
  } catch {
    return textStream(answerOffline(lastQuestion), "offline");
  }

  const messages: Anthropic.Beta.BetaMessageParam[] = turns.map((t) => ({ role: t.role, content: t.content }));
  const claudeStream = client.beta.messages.stream(
    {
      model: MODEL,
      max_tokens: 4096,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low" },
      cache_control: { type: "ephemeral" },
      system: SYSTEM_PROMPT,
      messages,
    },
    { signal: request.signal },
  );

  // Chờ đoạn văn bản đầu tiên: nếu lỗi trước đó (thiếu khóa, mạng…) thì trả lời ngoại tuyến.
  const iterator = claudeStream[Symbol.asyncIterator]();
  let firstText = "";
  try {
    while (!firstText) {
      const { value, done } = await iterator.next();
      if (done) break;
      if (value.type === "content_block_delta" && value.delta.type === "text_delta") {
        firstText = value.delta.text;
      }
    }
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) {
      console.warn("[chat] Thiếu hoặc sai thông tin xác thực Anthropic — dùng chế độ ngoại tuyến.");
    } else if (error instanceof Anthropic.RateLimitError) {
      console.warn("[chat] Bị giới hạn tốc độ — dùng chế độ ngoại tuyến.");
    } else if (error instanceof Anthropic.APIError) {
      console.warn(`[chat] Lỗi API ${error.status} — dùng chế độ ngoại tuyến.`);
    } else {
      console.warn("[chat] Không kết nối được Claude — dùng chế độ ngoại tuyến.");
    }
    return textStream(answerOffline(lastQuestion), "offline");
  }

  if (!firstText) {
    // Mô hình kết thúc mà không có văn bản (ví dụ bị từ chối) → câu trả lời an toàn.
    return textStream(answerOffline(lastQuestion), "offline");
  }

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      controller.enqueue(encoder.encode(firstText));
      try {
        while (true) {
          const { value, done } = await iterator.next();
          if (done) break;
          if (value.type === "content_block_delta" && value.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(value.delta.text));
          }
        }
        const final = await claudeStream.finalMessage();
        if (final.stop_reason === "max_tokens") {
          controller.enqueue(encoder.encode("…"));
        } else if (final.stop_reason === "refusal") {
          controller.enqueue(
            encoder.encode("\n\nMình không thể hỗ trợ thêm nội dung này. Bạn có thể hỏi về cách dùng hoặc cách đọc màu nhé."),
          );
        }
      } catch {
        controller.enqueue(encoder.encode("\n\n(Kết nối bị gián đoạn — bạn vui lòng hỏi lại nhé.)"));
      } finally {
        controller.close();
      }
    },
    cancel() {
      claudeStream.abort();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-GlucoScent-Mode": "claude",
    },
  });
}
