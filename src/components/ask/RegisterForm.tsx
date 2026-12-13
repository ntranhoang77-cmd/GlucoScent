"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BellRing, CheckCircle2, Loader2, MessageCircle, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { FIELD_LIMITS, PLAN_MONTHS, validateRegistration } from "@/lib/registerSchema";
import { SITE, formatVnd } from "@/lib/site";
import { cn } from "@/lib/cn";
import { scrollToElement } from "@/lib/scroll";

const PLANS = PLAN_MONTHS.map((months) => ({ months, label: `${months} tháng`, detail: `${months} viên nén` }));

const PROVINCES = [
  "Hà Nội", "TP. Hồ Chí Minh", "Hải Phòng", "Đà Nẵng", "Cần Thơ", "Huế",
  "An Giang", "Bắc Ninh", "Cà Mau", "Cao Bằng", "Đắk Lắk", "Điện Biên", "Đồng Nai", "Đồng Tháp",
  "Gia Lai", "Hà Tĩnh", "Hưng Yên", "Khánh Hòa", "Lai Châu", "Lâm Đồng", "Lạng Sơn", "Lào Cai",
  "Nghệ An", "Ninh Bình", "Phú Thọ", "Quảng Ngãi", "Quảng Ninh", "Quảng Trị", "Sơn La", "Tây Ninh",
  "Thái Nguyên", "Thanh Hóa", "Tuyên Quang", "Vĩnh Long",
];

type FormState = {
  name: string;
  phone: string;
  email: string;
  province: string;
  address: string;
  note: string;
  months: number;
  zaloReminder: boolean;
  consent: boolean;
  /** Bẫy bot — người dùng thật không nhìn thấy trường này. */
  website: string;
};

const INITIAL: FormState = {
  name: "",
  phone: "",
  email: "",
  province: "",
  address: "",
  note: "",
  months: 1,
  zaloReminder: true,
  consent: false,
  website: "",
};

type Errors = Partial<Record<keyof FormState | "form", string>>;

/** Cùng quy tắc với API /api/register (src/lib/registerSchema.ts). */
const validate = (f: FormState): Errors => validateRegistration(f);

function Field({
  id,
  label,
  optional,
  error,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="flex items-baseline justify-between text-sm font-semibold text-ink">
        {label}
        {optional && <span className="text-xs font-normal text-slate-500">Không bắt buộc</span>}
      </label>
      <div className="mt-1.5">{children}</div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-[13px] text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}

const inputClass = (invalid?: boolean) =>
  cn(
    "block min-h-12 w-full rounded-xl border bg-white px-4 py-3 text-base text-ink outline-none transition placeholder:text-slate-400 focus:ring-4",
    invalid ? "border-rose-300 focus:ring-rose-100" : "border-slate-200 focus:border-sky-300 focus:ring-sky-100",
  );

type Success = { code: string; total: number; preview: boolean; months: number; zalo: boolean };

export function RegisterForm() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<Success | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  // Form thu gọn thành thẻ xác nhận → đưa thẻ vào tầm nhìn nếu đang nằm phía trên màn hình.
  useEffect(() => {
    const el = rootRef.current;
    if (success && el && el.getBoundingClientRect().top < 72) scrollToElement(el);
  }, [success]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const total = form.months * SITE.pricePerMonth;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      const first = Object.keys(found)[0];
      document.getElementById(`reg-${first}`)?.focus();
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json().catch(() => null)) as
        | { ok: true; code: string; total: number }
        | { ok: false; errors: Errors }
        | null;
      if (data && data.ok) {
        setSuccess({ code: data.code, total: data.total, preview: false, months: form.months, zalo: form.zaloReminder });
      } else if (data && !data.ok) {
        setErrors(data.errors);
      } else {
        throw new Error("no-api");
      }
    } catch {
      // Không có máy chủ (bản xem trước tĩnh): hiển thị kết quả mô phỏng, nói rõ dữ liệu chưa được gửi.
      setSuccess({
        code: `GS-${Date.now().toString(36).toUpperCase().slice(-6)}`,
        total,
        preview: true,
        months: form.months,
        zalo: form.zaloReminder,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div ref={rootRef} className="rounded-[28px] border border-slate-200/80 bg-white p-5 shadow-sm sm:p-8">
      <AnimatePresence mode="wait" initial={false}>
        {success ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="py-6 text-center"
            role="status"
          >
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" aria-hidden />
            </span>
            <h3 className="mt-5 text-2xl font-bold text-ink">Đăng ký đặt trước thành công!</h3>
            <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-ink-soft">
              Cảm ơn bạn đã tin chọn GlucoScent. Đội ngũ GlucoScent sẽ liên hệ qua số điện thoại/Zalo bạn cung cấp để xác
              nhận đơn đặt trước.
            </p>
            <dl className="mx-auto mt-6 grid max-w-sm grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-200/80 text-left">
              <div className="bg-surface px-4 py-3">
                <dt className="text-xs text-slate-500">Mã đăng ký</dt>
                <dd className="mt-0.5 font-mono text-[15px] font-semibold text-ink">{success.code}</dd>
              </div>
              <div className="bg-surface px-4 py-3">
                <dt className="text-xs text-slate-500">Tạm tính ({success.months} tháng)</dt>
                <dd className="mt-0.5 whitespace-nowrap text-[15px] font-semibold text-ink">{formatVnd(success.total)}</dd>
              </div>
            </dl>
            {success.zalo && (
              <p className="mx-auto mt-4 flex max-w-sm items-center justify-center gap-2 text-sm text-ink-soft">
                <BellRing className="h-4 w-4 text-accent" aria-hidden />
                Bạn đã chọn nhận nhắc lịch thay viên qua Zalo OA.
              </p>
            )}
            {success.preview && (
              <p className="mx-auto mt-4 max-w-sm rounded-xl bg-amber-50 px-4 py-2.5 text-[13px] text-amber-800">
                Bản xem trước: chưa có máy chủ nên dữ liệu chưa được gửi đi.
              </p>
            )}
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <a
                href={SITE.zaloOaUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-brand px-6 text-[15px] font-semibold text-white transition hover:bg-brand-deep"
              >
                <MessageCircle className="h-4 w-4" aria-hidden />
                Quan tâm Zalo OA
              </a>
              <button
                type="button"
                onClick={() => {
                  setSuccess(null);
                  setForm(INITIAL);
                }}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-slate-200/80 px-6 text-[15px] font-semibold text-ink-soft transition hover:text-brand"
              >
                <RotateCcw className="h-4 w-4" aria-hidden />
                Đăng ký thêm
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={onSubmit}
            noValidate
            className="space-y-5"
          >
            <fieldset>
              <legend className="text-sm font-semibold text-ink">Chọn gói trải nghiệm</legend>
              <div className="mt-2 grid grid-cols-3 gap-2 sm:gap-3">
                {PLANS.map((p) => {
                  const active = form.months === p.months;
                  return (
                    <label
                      key={p.months}
                      className={cn(
                        "relative flex cursor-pointer flex-col rounded-2xl border p-3 transition sm:p-4",
                        active ? "border-brand bg-mist/50 ring-4 ring-sky-100" : "border-slate-200 hover:border-sky-300",
                      )}
                    >
                      <input
                        type="radio"
                        name="months"
                        value={p.months}
                        checked={active}
                        onChange={() => set("months", p.months)}
                        className="sr-only"
                      />
                      <span className="text-[15px] font-bold text-ink">{p.label}</span>
                      <span className="mt-0.5 text-xs text-ink-soft">{p.detail}</span>
                      <span className="mt-2 whitespace-nowrap text-sm font-semibold text-brand">
                        {formatVnd(p.months * SITE.pricePerMonth)}
                      </span>
                      {active && <CheckCircle2 className="absolute right-2.5 top-2.5 h-4 w-4 text-brand" aria-hidden />}
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="reg-name" label="Họ và tên" error={errors.name}>
                <input
                  id="reg-name"
                  autoComplete="name"
                  value={form.name}
                  maxLength={FIELD_LIMITS.name}
                  onChange={(e) => set("name", e.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "reg-name-error" : undefined}
                  className={inputClass(Boolean(errors.name))}
                  placeholder="Nguyễn Văn An"
                />
              </Field>
              <Field id="reg-phone" label="Số điện thoại (Zalo)" error={errors.phone}>
                <input
                  id="reg-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={form.phone}
                  maxLength={FIELD_LIMITS.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? "reg-phone-error" : undefined}
                  className={inputClass(Boolean(errors.phone))}
                  placeholder="0912 345 678"
                />
              </Field>
              <Field id="reg-email" label="Email" optional error={errors.email}>
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  maxLength={FIELD_LIMITS.email}
                  onChange={(e) => set("email", e.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "reg-email-error" : undefined}
                  className={inputClass(Boolean(errors.email))}
                  placeholder="ban@email.com"
                />
              </Field>
              <Field id="reg-province" label="Tỉnh / Thành phố" error={errors.province}>
                <input
                  id="reg-province"
                  list="province-list"
                  autoComplete="address-level1"
                  value={form.province}
                  maxLength={FIELD_LIMITS.province}
                  onChange={(e) => set("province", e.target.value)}
                  aria-invalid={Boolean(errors.province)}
                  aria-describedby={errors.province ? "reg-province-error" : undefined}
                  className={inputClass(Boolean(errors.province))}
                  placeholder="Chọn hoặc nhập tỉnh/thành"
                />
                <datalist id="province-list">
                  {PROVINCES.map((p) => (
                    <option key={p} value={p} />
                  ))}
                </datalist>
              </Field>
            </div>

            <Field id="reg-address" label="Địa chỉ nhận hàng" error={errors.address}>
              <input
                id="reg-address"
                autoComplete="street-address"
                value={form.address}
                maxLength={FIELD_LIMITS.address}
                onChange={(e) => set("address", e.target.value)}
                aria-invalid={Boolean(errors.address)}
                aria-describedby={errors.address ? "reg-address-error" : undefined}
                className={inputClass(Boolean(errors.address))}
                placeholder="Số nhà, đường, phường/xã"
              />
            </Field>

            <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
              <label htmlFor="reg-website">Website</label>
              <input
                id="reg-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(e) => set("website", e.target.value)}
              />
            </div>

            <Field id="reg-note" label="Ghi chú" optional>
              <textarea
                id="reg-note"
                rows={2}
                value={form.note}
                maxLength={FIELD_LIMITS.note}
                onChange={(e) => set("note", e.target.value)}
                className={cn(inputClass(), "resize-none")}
                placeholder="Thời gian thuận tiện để liên hệ…"
              />
            </Field>

            <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-slate-200/80 bg-surface p-4">
              <span className="flex gap-3">
                <BellRing className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden />
                <span>
                  <span className="block text-[15px] font-semibold text-ink">Nhắc lịch thay viên qua Zalo OA</span>
                  <span className="mt-0.5 block text-[13px] text-ink-soft">Nhắc thay viên kịp thời để việc theo dõi không bị gián đoạn.</span>
                </span>
              </span>
              <input
                type="checkbox"
                role="switch"
                checked={form.zaloReminder}
                onChange={(e) => set("zaloReminder", e.target.checked)}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className="relative mt-0.5 h-7 w-12 shrink-0 rounded-full bg-slate-300 transition peer-checked:bg-brand peer-focus-visible:ring-4 peer-focus-visible:ring-sky-200 after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-5"
              />
            </label>

            <div>
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  id="reg-consent"
                  type="checkbox"
                  checked={form.consent}
                  onChange={(e) => set("consent", e.target.checked)}
                  aria-invalid={Boolean(errors.consent)}
                  className="mt-0.5 h-5 w-5 shrink-0 rounded border-slate-300 accent-[#0B4F8A]"
                />
                <span className="text-sm leading-relaxed text-ink-soft">
                  Tôi đồng ý để GlucoScent liên hệ qua số điện thoại/Zalo để xác nhận đặt trước. Tôi hiểu sản phẩm hỗ trợ
                  tầm soát sớm, không thay thế chẩn đoán y khoa. Xem{" "}
                  <a
                    href="/chinh-sach-bao-mat"
                    target="_blank"
                    rel="noopener"
                    className="font-semibold text-brand underline decoration-sky-300 underline-offset-2 hover:decoration-brand"
                  >
                    Chính sách bảo mật
                  </a>
                  .
                </span>
              </label>
              {errors.consent && <p className="mt-1.5 text-[13px] text-rose-600">{errors.consent}</p>}
            </div>

            <div className="flex flex-col gap-4 border-t border-slate-200/80 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs text-slate-500">Tạm tính · {form.months} tháng</p>
                <p className="text-2xl font-extrabold tracking-tight text-ink">{formatVnd(total)}</p>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-brand px-7 text-[15px] font-semibold text-white shadow-sm transition hover:bg-brand-deep disabled:opacity-70"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
                Gửi đăng ký đặt trước
                {!submitting && <ArrowRight className="h-4 w-4" aria-hidden />}
              </button>
            </div>
            {errors.form && <p className="text-[13px] text-rose-600">{errors.form}</p>}
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
