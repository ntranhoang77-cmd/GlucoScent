import {
  StorageError,
  clientIp,
  createOrderCode,
  findRecentDuplicate,
  isRateLimited,
  rememberSubmission,
  saveRegistration,
} from "@/lib/registrations";
import { SITE } from "@/lib/site";

/**
 * Nhận đăng ký đặt trước → kiểm tra dữ liệu → lưu (webhook hoặc tệp, xem src/lib/registrations.ts).
 */

const PHONE_RE = /^(0|\+?84)(3|5|7|8|9)\d{8}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_MONTHS = [1, 3, 6];

type Payload = Record<string, unknown>;

const str = (v: unknown, max = 300) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "");

/** Chuẩn hóa về dạng 0xxxxxxxxx để lưu và chống trùng. */
const normalizePhone = (raw: string) => raw.replace(/^\+?84/, "0");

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

  const months = Number(body.months);
  const total = (ALLOWED_MONTHS.includes(months) ? months : 1) * SITE.pricePerMonth;

  // Bẫy bot: trường ẩn "website" chỉ bot mới điền → giả vờ thành công, không lưu.
  if (str(body.website)) {
    return Response.json({ ok: true, code: createOrderCode(), total });
  }

  const name = str(body.name, 120);
  const rawPhone = str(body.phone, 20).replace(/[\s.()-]/g, "");
  const email = str(body.email, 160);
  const province = str(body.province, 80);
  const address = str(body.address, 300);
  const note = str(body.note, 500);
  const zaloReminder = body.zaloReminder === true;
  const consent = body.consent === true;

  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = "Vui lòng nhập họ tên.";
  if (!PHONE_RE.test(rawPhone)) errors.phone = "Số điện thoại chưa hợp lệ.";
  if (email && !EMAIL_RE.test(email)) errors.email = "Email chưa hợp lệ.";
  if (!province) errors.province = "Vui lòng nhập tỉnh/thành.";
  if (address.length < 5) errors.address = "Vui lòng nhập địa chỉ nhận hàng.";
  if (!ALLOWED_MONTHS.includes(months)) errors.months = "Vui lòng chọn gói.";
  if (!consent) errors.consent = "Vui lòng đồng ý để chúng tôi liên hệ xác nhận.";
  if (Object.keys(errors).length) {
    return Response.json({ ok: false, errors }, { status: 422 });
  }

  const phone = normalizePhone(rawPhone);
  const duplicate = findRecentDuplicate(phone);
  if (duplicate) {
    return Response.json({ ok: true, code: duplicate.code, total: duplicate.total, duplicate: true });
  }

  const code = createOrderCode();
  try {
    const via = await saveRegistration({
      code,
      createdAt: new Date().toISOString(),
      name,
      phone,
      email,
      province,
      address,
      note,
      months,
      total,
      zaloReminder,
      consent: true,
      source: request.headers.get("referer") ?? "",
    });
    rememberSubmission(phone, code, total);
    console.info(`[register] ${code} đã lưu qua ${via} (${months} tháng, ${province})`);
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
