"use client";

import { ArrowRight, BellRing, CheckCircle2, Circle, Loader2, MessageCircle, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { FIELD_LIMITS, PLAN_SIZES, PROVINCES, validateRegistration } from "@/lib/registerSchema";
import { onPrefill } from "@/lib/orderPrefill";
import { SITE, formatVnd } from "@/lib/site";
import { cn } from "@/lib/cn";
import { scrollToElement } from "@/lib/scroll";

const PLANS = PLAN_SIZES.map((tablets) => ({
  tablets,
  label: `${tablets} viên`,
  // Dấu cách không ngắt dòng: thẻ hẹp thì xuống dòng sau chữ "Lên tới".
  detail: `Lên tới ${(tablets * SITE.flushesPerTablet).toLocaleString("vi-VN")}\u00a0lần\u00a0xả`,
}));

/** Các viên nén gối lên nhau, đúng số viên trong gói. Thẻ hẹp thì chúng tự xếp sát lại. */
function Tablets({ count }: { count: number }) {
  return (
    <span aria-hidden className="flex max-w-full">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className={i < count - 1 ? "w-4 min-w-0 sm:w-6" : "shrink-0"}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh đã tối ưu sẵn */}
          <img src="/media/vien-v1-nho.webp" width={361} height={360} alt="" loading="lazy" decoding="async" className="h-7 w-7 max-w-none sm:h-11 sm:w-11" />
        </span>
      ))}
    </span>
  );
}

type FormState = {
  name: string;
  phone: string;
  email: string;
  province: string;
  address: string;
  note: string;
  /** Số viên trong gói. */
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
      <label htmlFor={id} className="flex items-baseline justify-between text-ui font-semibold text-ink">
        {label}
        {optional && <span className="text-mini font-normal text-slate-500">Không bắt buộc</span>}
      </label>
      <div className="mt-1.5">{children}</div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-note text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

const inputClass = (invalid?: boolean) =>
  cn(
    "block min-h-13 w-full rounded-inner border bg-white px-4 py-3 text-base text-ink outline-none transition placeholder:text-slate-400 focus:ring-4",
    invalid ? "border-red-600 focus:ring-red-100" : "border-slate-300 focus:border-accent focus:ring-sky-100",
  );

type Success = { code: string; total: number; months: number; zalo: boolean };

export function RegisterForm() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [prefilled, setPrefilled] = useState(false);
  const [success, setSuccess] = useState<Success | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  // Form thu gọn thành thẻ xác nhận → đưa thẻ vào tầm nhìn nếu đang nằm phía trên màn hình.
  useEffect(() => {
    const el = rootRef.current;
    if (success && el && el.getBoundingClientRect().top < 72) scrollToElement(el);
  }, [success]);

  // Trợ lý AI điền sẵn những gì khách đã nhắn; khách tự xem lại, tích đồng ý và bấm gửi.
  useEffect(
    () =>
      onPrefill((order) => {
        setSuccess(null);
        setErrors({});
        setForm((f) => ({ ...f, ...order }));
        setPrefilled(true);
      }),
    [],
  );

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const total = form.months * SITE.pricePerTablet;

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
        setSuccess({ code: data.code, total: data.total, months: form.months, zalo: form.zaloReminder });
        setPrefilled(false);
      } else if (data && !data.ok) {
        setErrors(data.errors);
      } else {
        throw new Error("Phản hồi không hợp lệ");
      }
    } catch {
      setErrors({ form: "Chưa gửi được đơn do lỗi kết nối. Thông tin bạn nhập vẫn còn, hãy kiểm tra mạng rồi bấm gửi lại." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div ref={rootRef} className="rounded-stage border border-slate-200/80 bg-white p-5 shadow-sm sm:p-8">
      {success ? (
        <div className="rise-fast py-6 text-center" role="status">
          <span className="done-mark mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" aria-hidden />
          </span>
          <h3 className="mt-5 text-balance text-heading text-navy">Đăng ký đặt trước thành công</h3>
          <p className="mx-auto mt-3 max-w-md text-body text-ink-soft">
            Cảm ơn bạn đã tin chọn GlucoScent. Đội ngũ GlucoScent sẽ liên hệ qua số điện thoại/Zalo bạn cung cấp để xác
            nhận đơn đặt trước.
          </p>
          <dl className="mx-auto mt-6 grid max-w-sm grid-cols-2 gap-px overflow-hidden rounded-box border border-slate-200/80 bg-slate-200/80 text-left">
            <div className="bg-surface px-4 py-3">
              <dt className="text-mini text-slate-500">Mã đăng ký</dt>
              <dd className="mt-0.5 text-item tabular-nums text-ink">{success.code}</dd>
            </div>
            <div className="bg-surface px-4 py-3">
              <dt className="text-mini text-slate-500">Tạm tính cho {success.months} viên</dt>
              <dd className="mt-0.5 whitespace-nowrap text-item text-ink">{formatVnd(success.total)}</dd>
            </div>
          </dl>
          {success.zalo && (
            <p className="mx-auto mt-4 flex w-fit max-w-sm gap-2 text-left text-note text-ink-soft">
              <BellRing className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
              Bạn đã chọn nhận nhắc lịch thay viên qua Zalo OA.
            </p>
          )}
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href={SITE.zaloOaUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-main press min-h-12 px-6 text-ui"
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
              className="btn btn-plain press min-h-12 px-6 text-ui"
            >
              <RotateCcw className="h-4 w-4" aria-hidden />
              Đăng ký thêm
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-6">
          {prefilled && (
            <p role="status" className="rounded-inner border border-sky-200 bg-mist/60 px-4 py-3 text-note text-brand-deep">
              Trợ lý AI đã điền sẵn thông tin bạn nhắn. Hãy xem lại, bổ sung phần còn thiếu rồi bấm gửi.
            </p>
          )}
          <fieldset>
            <legend className="text-group text-navy">Chọn gói trải nghiệm</legend>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-3 sm:gap-3">
              {PLANS.map((p) => {
                const active = form.months === p.tablets;
                return (
                  <label
                    key={p.tablets}
                    className={cn(
                      "relative flex cursor-pointer items-center gap-3 rounded-box border px-4 py-3 transition sm:grid sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-2 sm:p-4",
                      active ? "border-brand bg-mist/50 ring-1 ring-brand" : "border-slate-300 hover:border-accent",
                    )}
                  >
                    <input
                      type="radio"
                      name="months"
                      value={p.tablets}
                      checked={active}
                      onChange={() => set("months", p.tablets)}
                      className="sr-only"
                    />
                    <span aria-hidden className="shrink-0 sm:order-3 sm:mt-0.5 sm:self-start">
                      {active ? <CheckCircle2 className="pick h-5 w-5 text-brand" /> : <Circle className="h-5 w-5 text-slate-400" />}
                    </span>
                    <span className="flex-1 sm:order-2">
                      <span className="block text-item text-navy">{p.label}</span>
                      <span className="block text-mini text-ink-soft">{p.detail}</span>
                    </span>
                    <span className="flex flex-col items-end gap-1 sm:contents">
                      <span className="whitespace-nowrap text-lg font-bold text-brand sm:order-4 sm:col-span-2">{formatVnd(p.tablets * SITE.pricePerTablet)}</span>
                      <span className="sm:order-1 sm:col-span-2">
                        <Tablets count={p.tablets} />
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="grid gap-5 border-t border-slate-200/80 pt-6 sm:grid-cols-2">
            <legend className="float-left w-full text-group text-navy sm:col-span-2">Thông tin nhận hàng</legend>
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
            <div className="sm:col-span-2">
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
            </div>
          </fieldset>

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

          <label className="flex cursor-pointer items-start justify-between gap-4 rounded-box border border-slate-200/80 bg-surface p-4">
            <span className="flex gap-3">
              <BellRing className={cn("mt-0.5 h-5 w-5 shrink-0 transition-colors", form.zaloReminder ? "shake text-accent" : "text-slate-400")} aria-hidden />
              <span>
                <span className="block text-body font-semibold text-ink">Nhắc lịch thay viên qua Zalo OA</span>
                <span className="mt-0.5 block text-note text-ink-soft">Nhắc thay viên kịp thời để việc theo dõi không bị gián đoạn.</span>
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
                className="mt-0.5 h-5 w-5 shrink-0 rounded border-slate-300 accent-brand"
              />
              <span className="text-note text-ink-soft">
                Tôi đồng ý để GlucoScent liên hệ qua số điện thoại/Zalo để xác nhận đặt trước. Tôi hiểu sản phẩm hỗ trợ
                tầm soát sớm, không thay thế chẩn đoán y khoa. Xem{" "}
                <a
                  href="/chinh-sach-bao-mat"
                  target="_blank"
                  rel="noopener"
                  className="whitespace-nowrap font-semibold text-brand underline decoration-sky-300 underline-offset-2 hover:decoration-brand"
                >
                  Chính sách bảo mật
                </a>
                .
              </span>
            </label>
            {errors.consent && <p className="mt-1.5 text-note text-red-700">{errors.consent}</p>}
          </div>

          <div className="flex flex-col gap-4 border-t border-slate-200/80 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-note text-ink-soft">Tạm tính cho {form.months} viên</p>
              <p key={total} className="tick text-heading text-navy">
                {formatVnd(total)}
              </p>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="btn btn-main btn-sheen press min-h-13 px-7 text-body"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
              Gửi đăng ký đặt trước
              {!submitting && <ArrowRight className="h-4 w-4" aria-hidden />}
            </button>
          </div>
          {errors.form && (
            <p role="alert" className="rounded-inner border border-red-200 bg-red-50 px-4 py-3 text-note text-red-800">
              {errors.form}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
