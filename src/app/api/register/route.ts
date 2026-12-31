import {
  StorageError,
  clientIp,
  createOrderCode,
  findRecentDuplicate,
  isRateLimited,
  rememberSubmission,
  saveRegistration,
  submissionKey,
} from "@/lib/registrations";
import { isPlanSize, normalizePhone, sanitizeRegistration, validateRegistration } from "@/lib/registerSchema";
import { SITE } from "@/lib/site";

/**
 * Nhận đăng ký đặt trước → kiểm tra dữ liệu → lưu (kho Blob, webhook hoặc tệp, xem src/lib/registrations.ts).
 */

type Payload = Record<string, unknown>;

export async function POST(request: Request) {
  if (isRateLimited(clientIp(request))) {
    return Response.json(
      { ok: false, errors: { form: "Bạn đã gửi khá nhiều đăng ký. Vui lòng thử lại sau ít phút." } },
      { status: 429 },
    );
  }

  const body = (await request.json().catch(() => null)) as Payload | null;
  if (!body || typeof body !== "object") {
    return Response.json({ ok: false, errors: { form: "Dữ liệu không hợp lệ." } }, { status: 400 });
  }

  const input = sanitizeRegistration(body);
  const { months } = input;
  const total = (isPlanSize(months) ? months : 1) * SITE.pricePerTablet;

  // Bẫy bot: trường ẩn "website" chỉ bot mới điền → giả vờ thành công, không lưu.
  if (typeof body.website === "string" && body.website.trim()) {
    return Response.json({ ok: true, code: createOrderCode(), total });
  }

  const errors = validateRegistration(input);
  if (Object.keys(errors).length) {
    return Response.json({ ok: false, errors }, { status: 422 });
  }

  const phone = normalizePhone(input.phone);
  const submission = submissionKey({ ...input, phone });
  const duplicate = findRecentDuplicate(submission);
  if (duplicate) {
    return Response.json({ ok: true, code: duplicate.code, total: duplicate.total, duplicate: true });
  }

  const code = createOrderCode();
  try {
    const via = await saveRegistration({
      code,
      createdAt: new Date().toISOString(),
      name: input.name,
      phone,
      email: input.email,
      province: input.province,
      address: input.address,
      note: input.note,
      months,
      total,
      zaloReminder: input.zaloReminder,
      consent: true,
      source: request.headers.get("referer") ?? "",
    });
    rememberSubmission(submission, code, total);
    console.info(`[register] ${code} đã lưu qua ${via} (${months} viên, ${input.province})`);
    return Response.json({ ok: true, code, total });
  } catch (err) {
    console.error("[register] Không lưu được đơn đặt trước:", err instanceof StorageError ? err.message : err);
    return Response.json(
      {
        ok: false,
        errors: {
          form: "Hệ thống chưa ghi nhận được đăng ký của bạn. Vui lòng thử lại sau ít phút hoặc nhắn cho GlucoScent qua Zalo OA.",
        },
      },
      { status: 503 },
    );
  }
}
