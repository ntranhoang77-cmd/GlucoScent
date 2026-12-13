# GlucoScent — Website giới thiệu sản phẩm

Next.js 16 (App Router) + TypeScript + Tailwind CSS v4. Mô hình 3D dựng thủ công bằng Three.js / React Three Fiber (không dùng file .glb). Hoạt ảnh dùng Framer Motion.

## Chạy thử

Yêu cầu Node.js 22 trở lên.

```bash
npm install
cp .env.example .env.local   # tuỳ chọn, xem phần Cấu hình
npm run dev                  # http://localhost:3000
# hoặc bản production
npm run build && npm start
```

Các lệnh khác:

| Lệnh | Việc làm |
|---|---|
| `npm run typecheck` | Kiểm tra kiểu TypeScript |
| `npm test` | Chạy unit test (Vitest): kiểm tra dữ liệu đăng ký, trợ lý ngoại tuyến, giới hạn tần suất, webhook, vòng đời viên nén theo lần xả, phân tích màu ảnh, quy tắc nội dung |
| `npm run export:csv` | Xuất `data/registrations.jsonl` ra `data/registrations.csv` (mở bằng Excel/Google Sheets) |

GitHub Actions (`.github/workflows/ci.yml`) tự chạy typecheck → test → build mỗi khi đẩy code hoặc mở pull request.

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `/` | Trang chủ: Hero kèm viên nén 3D, số liệu có trích nguồn, "4 KHÔNG", xem nhanh 4 bước, thành tích và đối tác |
| `/co-che-san-pham` | Sản phẩm 3D kèm thông số kỹ thuật, cách hoạt động, hướng dẫn 4 bước trên bồn cầu 3D, vòng đời viên nén theo lần xả (thanh trượt tương tác), lưu ý quan trọng |
| `/hoi-dap-dang-ky` | Trợ lý GlucoScent AI, câu hỏi thường gặp, form đặt trước |
| `/chinh-sach-bao-mat` | Chính sách bảo mật (ngôn ngữ dễ hiểu), liên kết từ ô đồng ý của form và chân trang |
| `/api/chat` | Trợ lý AI: dùng Claude khi có thông tin đăng nhập, không có thì dùng kho kiến thức |
| `/api/register` | Nhận đơn đặt trước |

Liên kết sâu tới một bước hướng dẫn: `/co-che-san-pham?buoc=4#huong-dan` (bước 1–4).

Next.js tự sinh các tệp sau: ảnh chia sẻ mạng xã hội cho từng trang (`opengraph-image`), `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, `apple-icon`. Trang chủ có dữ liệu cấu trúc schema.org (Organization + Product), trang hỏi đáp có FAQPage.

## Triển khai lên Vercel

1. Đăng nhập https://vercel.com bằng **Continue with GitHub**.
2. **Add New… → Project**, chọn repo `GlucoScent`, bấm **Import**. Nếu không thấy repo, bấm *Adjust GitHub App Permissions* để cho Vercel truy cập repo này.
3. Giữ thiết lập mặc định (Framework: Next.js). Ở **Environment Variables**, thêm các biến cần dùng (xem bảng bên dưới). Quan trọng nhất là `REGISTER_WEBHOOK_URL`: thiếu biến này, form đặt trước sẽ báo lỗi vì Vercel không cho ghi tệp.
4. Bấm **Deploy**. Sau 1–2 phút website chạy tại địa chỉ dạng `https://glucoscent-….vercel.app`.

Tệp `vercel.json` khai báo sẵn framework Next.js, nên Vercel luôn build đúng kiểu dự án kể cả khi Framework Preset trong Project Settings bị đặt khác (lỗi thường gặp: *No Output Directory named "public"*).

Sau đó, mỗi lần đẩy code lên `main`, Vercel tự build và cập nhật website. Khi đổi biến môi trường, vào **Deployments → Redeploy** để áp dụng. Tên miền riêng: **Settings → Domains**, rồi đặt `NEXT_PUBLIC_SITE_URL` bằng tên miền đó. Chưa có tên miền riêng thì không cần đặt biến này: khi build trên Vercel, website tự dùng địa chỉ `….vercel.app` cho SEO và ảnh chia sẻ.

## Cấu hình (`.env.local`)

| Biến | Ý nghĩa |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Tên miền chính thức, dùng cho canonical, sitemap và ảnh chia sẻ. Trên Vercel có thể bỏ trống (tự dùng địa chỉ `….vercel.app`); **bắt buộc** khi dùng tên miền riêng hoặc máy chủ khác. |
| `NEXT_PUBLIC_ZALO_OA_URL` | Link Zalo Official Account |
| `ANTHROPIC_API_KEY` | Bật trả lời bằng Claude. Cũng có thể dùng `ant auth login` khi chạy trên máy. |
| `ANTHROPIC_MODEL` | Đổi model. Mặc định `claude-opus-5-5`. |
| `GLUCOSCENT_AI_MODE=offline` | Luôn trả lời từ kho kiến thức, không gọi API |
| `REGISTER_WEBHOOK_URL` | Nơi nhận đơn đặt trước (xem bên dưới) |
| `REGISTER_WEBHOOK_SECRET` | Tuỳ chọn. Ký HMAC-SHA256 nội dung gửi, đặt trong header `X-GlucoScent-Signature`. |

Biến `NEXT_PUBLIC_*` được gắn vào lúc build, nên sau khi đổi cần chạy lại `npm run build`.

## Trợ lý AI

- Trả lời bằng Claude khi có thông tin xác thực; nếu không (hoặc lỗi mạng) tự chuyển sang kho kiến thức trong `src/lib/knowledge.ts`.
- Câu hỏi về bệnh, thuốc, chỉ số xét nghiệm luôn được hướng tới bác sĩ.
- Dưới mỗi câu trả lời có nút gợi ý dẫn tới phần liên quan của website (khai báo trong trường `actions` của từng mục kiến thức).
- Hội thoại được giữ trong `sessionStorage` của trình duyệt (mất khi đóng thẻ); nút **Cuộc trò chuyện mới** để xoá.
- Chống lạm dụng: mỗi IP tối đa 20 câu hỏi gửi tới Claude trong 10 phút, vượt mức thì trả lời từ kho kiến thức; thân yêu cầu tối đa 32.000 ký tự, 12 lượt hội thoại gần nhất.

## Đơn đặt trước

`/api/register` kiểm tra dữ liệu, chống spam rồi lưu đơn:

- **Kiểm tra dữ liệu:** form và API dùng chung một bộ quy tắc (`src/lib/registerSchema.ts`), nên luôn chấp nhận / từ chối cùng một dữ liệu.
- **Chống spam:** có trường ẩn bẫy bot và giới hạn 5 lần gửi trong 10 phút cho mỗi IP.
- **Chống trùng:** cùng số điện thoại gửi lại trong 10 phút sẽ nhận lại mã đơn cũ.
- **Có `REGISTER_WEBHOOK_URL`:** mỗi đơn được POST dạng JSON `{ "type": "glucoscent.registration", "data": { code, createdAt, name, phone, email, province, address, note, months, total, zaloReminder, consent, source } }`. Nếu webhook lỗi, khách thấy thông báo thử lại và đơn không bị coi là đã nhận.
- **Không có webhook:** đơn được ghi vào `data/registrations.jsonl` (đã có trong `.gitignore`). Cách này chỉ phù hợp máy chủ tự quản chạy `npm start`. Trên nền tảng serverless (Vercel…) bắt buộc phải dùng webhook. Dùng `npm run export:csv` để xuất ra bảng tính.
- Giới hạn tần suất và chống trùng lưu trong bộ nhớ của một tiến trình Node. Nếu chạy nhiều máy chủ, nên chuyển sang Redis/KV.

### Ví dụ: lưu vào Google Sheets

Tạo Google Sheet, chọn **Tiện ích mở rộng → Apps Script**, dán đoạn sau, rồi **Triển khai → Ứng dụng web** (Ai có quyền truy cập: *Bất kỳ ai*). Dán URL nhận được vào `REGISTER_WEBHOOK_URL`.

```js
function doPost(e) {
  const d = JSON.parse(e.postData.contents).data;
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["Mã", "Thời gian", "Họ tên", "SĐT", "Email", "Tỉnh/TP", "Địa chỉ", "Ghi chú", "Số tháng", "Tạm tính", "Nhắc Zalo"]);
  }
  // Dấu ' ở đầu giữ nội dung khách nhập ở dạng chữ: số 0 đầu SĐT không bị mất,
  // và nội dung bắt đầu bằng "=" không bị Google Sheets chạy như công thức.
  const text = (v) => (v ? "'" + v : "");
  sheet.appendRow([d.code, d.createdAt, text(d.name), text(d.phone), text(d.email), text(d.province), text(d.address), text(d.note), d.months, d.total, d.zaloReminder]);
  return ContentService.createTextOutput("ok");
}
```

## Chính sách bảo mật

Trang `/chinh-sach-bao-mat` mô tả đúng cách website đang xử lý dữ liệu (không lưu kết quả màu, không cookie quảng cáo, IP chỉ dùng tạm để chống spam, hội thoại AI chỉ lưu trên trình duyệt). **Trước khi ra mắt cần:** bổ sung tên pháp nhân, địa chỉ và kênh liên hệ chính thức, và nhờ người có chuyên môn pháp lý rà soát theo quy định hiện hành của Việt Nam về bảo vệ dữ liệu cá nhân. Nếu thêm công cụ đo lường (analytics) hay đổi nơi lưu đơn, nhớ cập nhật trang này.

## Bảo mật

`next.config.ts` gửi kèm các header: `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`. Bản production có thêm Content-Security-Policy (chỉ cho phép tài nguyên cùng tên miền); khi `NEXT_PUBLIC_SITE_URL` là `https://…` thì bật thêm HSTS và `upgrade-insecure-requests`. Nếu sau này nhúng dịch vụ bên ngoài (analytics, bản đồ, video…), cần thêm tên miền đó vào CSP.

## Số liệu thống kê

Các số liệu ở trang chủ được gắn nguồn trong `src/components/home/StatStrip.tsx` (mảng `STATS` và `SOURCES`). Hiện nguồn là các bài báo dẫn lại số liệu của Bộ Y tế và Bệnh viện Nội tiết Trung ương. Nên thay bằng văn bản gốc nếu có.

## Ghi chú kỹ thuật

- 3D chỉ dựng khi khung hình nằm trong màn hình. Có ảnh dự phòng khi máy không hỗ trợ WebGL. Tự khôi phục khi mất WebGL context.
- Tôn trọng cài đặt *giảm chuyển động* của hệ điều hành: tắt tự xoay và lơ lửng, camera chuyển góc tức thì.
- Phông chữ cho ảnh chia sẻ nằm ở `src/assets/fonts` (Plus Jakarta Sans, giấy phép SIL OFL 1.1).
