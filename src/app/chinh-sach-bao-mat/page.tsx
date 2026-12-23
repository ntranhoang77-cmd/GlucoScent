import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BellOff, Database, EyeOff, FileText, Lock, MessageCircle, UserCheck } from "lucide-react";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Section";
import { SITE } from "@/lib/site";

const DESCRIPTION =
  "GlucoScent thu thập những thông tin nào khi bạn đăng ký đặt trước hoặc trò chuyện với trợ lý AI, dùng vào việc gì, lưu bao lâu và bạn có những quyền gì.";

export const metadata: Metadata = {
  title: "Chính sách bảo mật",
  description: DESCRIPTION,
  alternates: { canonical: "/chinh-sach-bao-mat" },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: "GlucoScent",
    url: "/chinh-sach-bao-mat",
    title: "Chính sách bảo mật · GlucoScent",
    description: DESCRIPTION,
  },
};

const UPDATED = "12/2026";

const HIGHLIGHTS = [
  { icon: EyeOff, title: "Ảnh không rời máy bạn", text: "Ảnh đọc màu được xử lý ngay trên trình duyệt, không tải lên." },
  { icon: Lock, title: "Không bán dữ liệu", text: "Không chia sẻ cho bên thứ ba để quảng cáo." },
  { icon: UserCheck, title: "Bạn làm chủ thông tin", text: "Xem, sửa hoặc yêu cầu xóa bất kỳ lúc nào." },
];

function Block({ id, title, icon: Icon, children }: { id: string; title: string; icon: typeof FileText; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mist text-brand">
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        <h2 id={`${id}-title`} className="text-xl font-bold tracking-tight text-ink">
          {title}
        </h2>
      </div>
      <div className="mt-4 space-y-3 text-[15px] leading-relaxed text-ink-soft [&_li]:pl-1 [&_strong]:font-semibold [&_strong]:text-ink [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-slate-200/80">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -left-40 -top-48 h-[520px] w-[520px] rounded-full bg-mist/70 blur-3xl" />
          <div className="bg-clinical-grid absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_90%)]" />
        </div>
        <div className="relative mx-auto max-w-4xl px-5 pb-12 pt-12 sm:px-8 sm:pt-16">
          <Badge>Quyền riêng tư</Badge>
          <h1 className="text-balance mt-5 text-[2.3rem] font-extrabold leading-[1.06] tracking-tight text-ink sm:text-[3.1rem]">
            Chính sách bảo mật
          </h1>
          <p className="text-pretty mt-5 max-w-2xl text-[17px] leading-relaxed text-ink-soft">
            Chúng tôi chỉ hỏi những thông tin cần thiết để liên hệ xác nhận đơn đặt trước và hỗ trợ bạn sử dụng GlucoScent.
            Trang này giải thích bằng ngôn ngữ dễ hiểu: thu thập gì, dùng vào việc gì, lưu bao lâu và bạn có quyền gì.
          </p>
          <p className="mt-4 text-sm text-slate-500">Cập nhật lần cuối: {UPDATED}</p>

          <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm">
                <Icon className="h-5 w-5 text-brand" aria-hidden />
                <p className="mt-2 text-[15px] font-bold text-ink">{title}</p>
                <p className="mt-0.5 text-sm text-ink-soft">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="bg-surface">
        <div className="mx-auto max-w-4xl space-y-5 px-5 py-14 sm:px-8 sm:py-20">
          <Block id="thu-thap" title="1. Thông tin chúng tôi thu thập" icon={FileText}>
            <p>
              <strong>Khi bạn đăng ký đặt trước:</strong> họ tên, số điện thoại (Zalo), email (nếu bạn điền), tỉnh/thành phố,
              địa chỉ nhận hàng, ghi chú, số tháng sử dụng và lựa chọn nhận nhắc lịch qua Zalo OA.
            </p>
            <p>
              <strong>Khi bạn trò chuyện với trợ lý AI:</strong> nội dung câu hỏi được gửi tới máy chủ để tạo câu trả lời.
              Khi trợ lý dùng dịch vụ AI của bên thứ ba (Claude của Anthropic, có thể kết nối qua Vercel AI Gateway), câu hỏi
              được chuyển tới các nhà cung cấp này chỉ để tạo câu trả lời. Với một số câu hỏi chung ngoài chủ đề sức khỏe và
              sản phẩm, máy chủ có thể tra cứu trên Wikipedia và Wikidata: chỉ vài từ khóa của câu hỏi được gửi đi, không kèm thông tin
              về bạn. Website không lưu lịch sử trò chuyện trên máy chủ; hội thoại chỉ được giữ tạm trên trình duyệt của bạn
              và tự xóa khi bạn đóng thẻ hoặc bấm “Hỏi mới”.
            </p>
            <p>
              Khi bạn bấm “Nghe”, câu trả lời được đọc bằng giọng tiếng Việt có sẵn trong máy của bạn.
            </p>
            <p>
              <strong>Khi bạn dùng tính năng đọc màu từ ảnh:</strong> ảnh được xử lý ngay trên trình duyệt của bạn để so màu
              với thang màu. Ảnh không được tải lên máy chủ của GlucoScent, không gửi cho bên thứ ba và không được lưu lại;
              khi bạn đóng khung đọc màu, ảnh được xóa khỏi bộ nhớ của trang. Mức màu và tình huống bạn chọn (ví dụ đang mang
              thai) chỉ nằm trên máy của bạn. Hai thông tin này chỉ được gửi tới trợ lý khi bạn tự bấm “Hỏi Trợ lý về kết quả
              này”; ảnh thì không bao giờ được gửi.
            </p>
            <p>
              <strong>Thông tin kỹ thuật:</strong> địa chỉ IP được dùng tạm thời trong bộ nhớ máy chủ để chống gửi tự động
              (spam) và không được lưu cùng đơn đăng ký.
            </p>
            <p>
              Khi hỏi về một chỉ số (ví dụ HbA1c, đường huyết), bạn chỉ cần nhập con số và tình huống chung; trợ lý dùng để trả
              lời ngay lúc đó và máy chủ không lưu lại. Vui lòng <strong>không nhập bệnh án, họ tên hay giấy tờ cá nhân</strong>{" "}
              vào khung trò chuyện, và không ghi thông tin sức khỏe vào ô ghi chú khi đặt hàng.
            </p>
          </Block>

          <Block id="khong-thu-thap" title="2. Những gì chúng tôi không thu thập" icon={EyeOff}>
            <ul>
              <li>
                Kết quả quan sát màu nước tại nhà và ảnh bạn dùng để đọc màu: website không yêu cầu và không lưu lại trên máy
                chủ.
              </li>
              <li>Cookie quảng cáo hay công cụ theo dõi hành vi của bên thứ ba.</li>
              <li>Thông tin thanh toán: website hiện chỉ nhận đăng ký đặt trước, không thu tiền trực tuyến.</li>
            </ul>
          </Block>

          <Block id="muc-dich" title="3. Chúng tôi dùng thông tin để làm gì" icon={UserCheck}>
            <ul>
              <li>Liên hệ xác nhận đơn đặt trước và sắp xếp giao hàng.</li>
              <li>Nhắc lịch thay viên mới qua Zalo OA — chỉ khi bạn chọn nhận nhắc lịch.</li>
              <li>Hỗ trợ, giải đáp thắc mắc trong quá trình sử dụng sản phẩm.</li>
            </ul>
            <p>
              Chúng tôi <strong>không bán</strong> và không chia sẻ thông tin của bạn cho bên thứ ba vì mục đích quảng cáo. Thông
              tin chỉ được chia sẻ với đơn vị cung cấp dịch vụ cần thiết (ví dụ: lưu trữ dữ liệu, vận chuyển) trong phạm vi
              phục vụ đơn hàng, hoặc khi pháp luật yêu cầu.
            </p>
          </Block>

          <Block id="luu-tru" title="4. Lưu trữ và bảo vệ" icon={Database}>
            <p>
              Thông tin đăng ký được lưu trong kho dữ liệu riêng tư của website (dịch vụ Vercel, máy chủ đặt tại Hoa Kỳ) và
              bảng quản lý đơn hàng trên Google Sheets; chỉ người phụ trách của GlucoScent mới được truy cập. Dữ liệu được
              truyền qua kết nối mã hóa (HTTPS).
            </p>
            <p>
              Chúng tôi chỉ lưu thông tin trong thời gian cần thiết cho các mục đích nêu trên hoặc theo yêu cầu của pháp luật.
              Khi bạn yêu cầu xóa, chúng tôi sẽ xóa thông tin, trừ phần pháp luật bắt buộc phải lưu giữ.
            </p>
          </Block>

          <Block id="quyen" title="5. Quyền của bạn" icon={BellOff}>
            <ul>
              <li>Xem lại và yêu cầu chỉnh sửa thông tin đã cung cấp.</li>
              <li>Yêu cầu xóa thông tin hoặc hủy đơn đặt trước.</li>
              <li>Rút lại đồng ý nhận nhắc lịch bất kỳ lúc nào, ví dụ bỏ quan tâm Zalo OA của GlucoScent.</li>
            </ul>
            <p>
              Chính sách này được xây dựng theo tinh thần các quy định hiện hành của Việt Nam về bảo vệ dữ liệu cá nhân. Khi
              chính sách thay đổi, chúng tôi sẽ cập nhật tại trang này kèm ngày cập nhật.
            </p>
          </Block>

          <Block id="lien-he" title="6. Liên hệ" icon={MessageCircle}>
            <p>
              Để thực hiện các quyền trên hoặc hỏi thêm về quyền riêng tư, hãy nhắn cho GlucoScent qua Zalo OA và cho biết mã
              đặt trước (dạng GS-XXXXXX) nếu có.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={SITE.zaloOaUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-deep"
              >
                <MessageCircle className="h-4 w-4" aria-hidden />
                Nhắn Zalo OA
              </a>
              <Link
                href="/hoi-dap-dang-ky#dang-ky"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-slate-200/80 bg-white px-5 text-sm font-semibold text-brand shadow-sm transition hover:border-sky-300"
              >
                Về trang đăng ký
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </Block>
        </div>
      </div>
    </>
  );
}
