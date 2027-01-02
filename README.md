# GlucoScent — Website giới thiệu sản phẩm

Next.js 16 (App Router) + TypeScript + Tailwind CSS v4. Mô hình 3D dựng thủ công bằng Three.js / React Three Fiber (không dùng file .glb). Hoạt ảnh viết bằng CSS thuần (xem mục Hiệu ứng), không dùng thư viện ngoài.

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
| `/` | Trang chủ: Hero kèm hộp và viên nén 3D, video hướng dẫn tự chạy, số liệu có trích nguồn, "4 KHÔNG", câu hỏi gợi ý cho trợ lý (`AskList.tsx`), thành tích và đối tác |
| `/co-che-san-pham` | Sản phẩm 3D kèm thông số kỹ thuật, cách hoạt động (kéo thanh trượt để xem viên tan dần theo lần xả), hướng dẫn 4 bước trên bồn cầu 3D, lưu ý khi dùng và khi đọc kết quả |
| `/hoi-dap-dang-ky` | Trợ lý GlucoScent AI, thẻ quét màu nước từ ảnh (`PhotoCard.tsx`), câu hỏi thường gặp, form đặt trước |
| `/chinh-sach-bao-mat` | Chính sách bảo mật (ngôn ngữ dễ hiểu), liên kết từ ô đồng ý của form và chân trang |
| `/api/chat` | Trợ lý AI: dùng Claude khi có thông tin đăng nhập, không có thì dùng kho kiến thức |
| `/api/register` | Nhận đơn đặt trước |

Liên kết sâu tới một bước hướng dẫn: `/co-che-san-pham?buoc=4#huong-dan` (bước 1–4).

Next.js tự sinh các tệp sau: `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, `apple-icon`. Ảnh chia sẻ mạng xã hội là tệp tĩnh `opengraph-image.jpg` (1200×630, nên dưới 300 KB để Zalo, Messenger hiện được) trong thư mục của từng trang ở `src/app/`, lời mô tả ảnh ở `opengraph-image.alt.txt`. Muốn đổi thì thay tệp cùng tên. Trang chủ có dữ liệu cấu trúc schema.org (Organization + Product + VideoObject), trang hỏi đáp có FAQPage.

## Nội dung: mỗi ý chỉ nói ở một nơi

Để trang không lặp và không loãng, mỗi loại thông tin có một chỗ chính:

| Thông tin | Chỗ chính |
|---|---|
| Giá mỗi viên, giá mỗi lần xả | Thẻ "Không tốn kém" ở trang chủ và form đặt trước |
| Cách dùng | Video ở trang chủ, làm theo từng bước ở `/co-che-san-pham#huong-dan` |
| Lưu ý, dương tính giả, âm tính giả, thai kỳ | `/co-che-san-pham#luu-y`, lấy chữ từ `src/lib/medical.ts` |
| Câu hỏi thường gặp | Chỉ những câu chưa trang nào trả lời (`faq: true` trong `src/lib/knowledge.ts`) |

Trợ lý, hộp quét ảnh và trang lưu ý cùng đọc `src/lib/medical.ts`, nên sửa một chỗ là cả ba nơi khớp nhau.

## Cách trình bày

Hình ảnh lấy từ chính sản phẩm: hộp xanh đêm, viên nén trắng lấm tấm hạt xanh, dải sóng trên logo, nền lụa nước và vòng sáng trong video hướng dẫn. Nội dung theo lối của các trang y tế lớn (NHS, Medicare, Clearblue): chữ to rõ, canh trái, mỗi mục một việc, lưu ý an toàn nằm ngay chỗ cần đọc.

Các chất liệu khai báo trong `src/app/globals.css`, mỗi thứ có chỗ riêng, không rải khắp trang:

| Chất liệu | Dùng ở |
|---|---|
| `.silk` kèm `<Silk />` (lụa nước) | Đầu mỗi trang, lời mời đặt trước ở cuối trang |
| `.night` (xanh đêm của hộp), `.glass` (thẻ kính) | Dải số liệu, lưu ý trước khi dùng, đầu khung trò chuyện, chân trang |
| `.btn-main`, `.tile`, `.orb`, `.price` (xanh chuyển sắc) | Nút chính, số bước, biểu tượng, ô giá |
| `Ribbon`, `.ribbon-line` (dải sóng của logo) | Dưới dải số liệu, các thanh tiến độ, đường kẻ chân trang |

Hồng tím chỉ có ở dải sóng và vòng sáng quanh sản phẩm. Thang 5 màu nước (`COLOR_SCALE`) là thang đọc kết quả, không dùng để trang trí.

- **Cỡ chữ** lấy từ bộ khai báo ở đầu `src/app/globals.css`: `text-display`, `text-title`, `text-heading`, `text-group`, `text-item`, `text-lead`, `text-body`, `text-ui`, `text-note`, `text-mini`. Không đặt cỡ chữ riêng cho từng chỗ. Khoảng cách dòng đã nới cho dấu tiếng Việt.
- **Góc bo** có ba cỡ: `rounded-inner` (trong thẻ), `rounded-box` (thẻ), `rounded-stage` (khung lớn). **Lề và khoảng cách mục** dùng `wrap`, `section-y`.
- **Tiêu đề** nói thẳng nội dung, canh trái, không có dòng nhãn nhỏ phía trên.
- **Lưu ý** xếp theo mức cần để tâm: xanh nhạt (biết để yên tâm), xanh đậm hơn (theo dõi), vàng nhạt (cần đi khám hoặc không dùng). Không giấu lưu ý quan trọng trong mục phải bấm mở.
- **Hộp và viên nén** ở đầu trang là mô hình 3D (`src/components/three/TabletScene.tsx`, các mặt hộp là ảnh `hop-*-v2` cắt từ file in vỏ hộp 65 × 65 × 40 mm, riêng khối "Thành phần" được bỏ theo quy tắc nội dung). Trong lúc chờ 3D, trang hiện ảnh chụp từ chính cảnh đó (`ProductPicture.tsx`, `TabletPicture.tsx`) và vòng sáng vẽ bằng SVG (`Halo.tsx`). Đổi góc máy, vị trí hay mặt hộp thì phải chụp lại ảnh và tính lại vòng sáng, nếu không hình sẽ giật khi chuyển sang 3D.
- **Bồn cầu 3D** cũng vậy: ảnh chờ `toilet-v3.webp` là giây `TIMELINE.step1.posterAt` của bước 1 (viên lơ lửng trên két), và lần đầu mở, mô hình đi tiếp từ đúng giây đó. Ảnh chụp rộng hơn khung để ba cỡ phóng trong `UsageGuide.tsx` khớp với ba khoảng lùi camera của `CameraRig`.
- **Ảnh** ưu tiên hộp và viên thật. Ảnh nằm ở `public/media`, trình duyệt giữ 7 ngày, nên ảnh mới phải mang tên mới (`…-v2`).

## Video hướng dẫn

Video nằm ở `public/media/`, khai báo trong `src/lib/guideVideo.ts`, trình phát là `src/components/home/GuideVideo.tsx`. Mỗi video có hai bản: `.webm` (AV1, nhẹ hơn, cho máy đọc được) và `.mp4` (H.264, máy nào cũng đọc được), kèm hai ảnh khung hình đầu.

Video tự chạy không tiếng khi cuộn tới và tạm dừng khi khuất. Chỉ bắt đầu tải khi khách đã cuộn trang, để phần đầu trang mở nhanh. Không tự chạy khi máy bật "Giảm chuyển động", bật tiết kiệm dữ liệu, hoặc người xem đã tự bấm dừng.

Thay video mới:

1. Đặt tên mới, ví dụ `huong-dan-v3`, vì trình duyệt giữ tệp cũ trong bộ nhớ 7 ngày.
2. Nén thành hai bản và lấy khung hình đầu:

   ```bash
   ffmpeg -i goc.mp4 -map_metadata -1 -vf scale=1280:-2 -c:v libx264 -crf 24 -preset slow -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 80k huong-dan-v3.mp4
   ffmpeg -i goc.mp4 -map_metadata -1 -vf scale=1280:-2 -c:v libsvtav1 -crf 40 -preset 5 -pix_fmt yuv420p -c:a libopus -b:a 56k huong-dan-v3.webm
   ffmpeg -i goc.mp4 -frames:v 1 -vf scale=1280:-2 huong-dan-v3.webp
   ffmpeg -i goc.mp4 -frames:v 1 -vf scale=720:-2 huong-dan-v3-nho.webp
   ```

3. Sửa tên tệp, thời lượng và mốc giây của từng đoạn trong `src/lib/guideVideo.ts`.

## Hiệu ứng

Ý tưởng chung là mặt nước: nước rút khi mở web, gợn sóng khi cuộn, nội dung nổi lên như viên nén nổi trên mặt két.

| Tệp | Việc làm |
|---|---|
| `src/app/motion.css` | Cảnh mở web, kiểu xuất hiện của từng khối, hiệu ứng theo tay cuộn, hộp quét ảnh |
| `src/lib/motionBoot.ts` | Đoạn mã nhỏ chạy đầu trang: máy có cho phép chuyển động không, có diễn cảnh mở web không, khối nào đã hiện |
| `src/lib/scrollEngine.ts` | Bộ máy cuộn cho iPhone, iPad, Safari và trình duyệt chưa hỗ trợ `animation-timeline` |
| `src/components/layout/SiteEffects.tsx` | Nối hiệu ứng với từng trang: quay lại đúng chỗ, tạm dừng hoạt ảnh đã cuộn khuất |

Quy tắc khi thêm hiệu ứng: chỉ đổi `transform`/`opacity`; nội dung phải đọc được khi tắt JavaScript, khi in và khi máy bật "Giảm chuyển động"; hoạt ảnh lặp vô hạn phải có `data-loop` để ngủ khi khuất.

Để cuộn mượt trên máy yếu:

- Muốn dời một nét trong hình vẽ thì tách nét đó thành `<svg>` riêng rồi dời cả `<svg>` (xem `FourIcons.tsx`). Dời `<g>`, `<path>` bên trong khiến trình duyệt tính lại bố cục ở từng khung hình.
- Giá trị đổi theo từng khung hình thì tua một hoạt ảnh đang dừng bằng `currentTime` (xem `wake()` trong `scrollEngine.ts`), không ghi `style.transform`.
- Phần nặng như 3D chỉ tải khi người xem đã dừng cuộn (`useDeferred3D.ts`).
- Phần tải riêng bằng `dynamic()` thì nạp qua `patient()` (rớt mạng tự thử lại) và bọc trong `SafePart`, để hỏng một phần không kéo sập cả trang.
- Dải màu mờ dần về đúng màu đó với độ đục 0, không dùng `transparent`: Safari cũ sẽ pha xám.

## Triển khai lên Vercel

1. Đăng nhập https://vercel.com bằng **Continue with GitHub**.
2. **Add New… → Project**, chọn repo `GlucoScent`, bấm **Import**. Nếu không thấy repo, bấm *Adjust GitHub App Permissions* để cho Vercel truy cập repo này.
3. Giữ thiết lập mặc định (Framework: Next.js). Ở **Environment Variables**, thêm các biến cần dùng (xem bảng bên dưới). Quan trọng nhất là nơi lưu đơn: vào **Storage → Create → Blob**, chọn **Private** rồi nối với dự án (Vercel tự thêm `BLOB_READ_WRITE_TOKEN`). Thiếu kho này và cũng không có webhook thì form đặt trước báo lỗi, vì Vercel không cho ghi tệp.
4. Bấm **Deploy**. Sau 1–2 phút website chạy tại địa chỉ dạng `https://glucoscent-….vercel.app`.

Tệp `vercel.json` khai báo sẵn framework Next.js, nên Vercel luôn build đúng kiểu dự án kể cả khi Framework Preset trong Project Settings bị đặt khác (lỗi thường gặp: *No Output Directory named "public"*).

Sau đó, mỗi lần đẩy code lên `main`, Vercel tự build và cập nhật website. Khi đổi biến môi trường, vào **Deployments → Redeploy** để áp dụng. Tên miền riêng: **Settings → Domains**, rồi đặt `NEXT_PUBLIC_SITE_URL` bằng tên miền đó. Chưa có tên miền riêng thì không cần đặt biến này: khi build trên Vercel, website tự dùng địa chỉ `….vercel.app` cho SEO và ảnh chia sẻ.

## Cấu hình (`.env.local`)

| Biến | Ý nghĩa |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Tên miền chính thức, dùng cho canonical, sitemap và ảnh chia sẻ. Trên Vercel có thể bỏ trống (tự dùng địa chỉ `….vercel.app`); **bắt buộc** khi dùng tên miền riêng hoặc máy chủ khác. |
| `NEXT_PUBLIC_ZALO_OA_URL` | Link Zalo Official Account |
| `ANTHROPIC_API_KEY` | Gọi thẳng Claude. Khi chạy trên máy, có thể dùng `ant auth login` thay cho khóa. Trên Vercel không bắt buộc: thiếu khóa thì dùng AI Gateway. |
| `AI_GATEWAY_API_KEY` | Tuỳ chọn. Khóa Vercel AI Gateway khi chạy ngoài Vercel. |
| `ANTHROPIC_MODEL` | Đổi model. Mặc định `claude-opus-5-5`; ví dụ `claude-haiku-5-5` rẻ hơn nhiều. |
| `GLUCOSCENT_AI_MODE=offline` | Luôn dùng bộ trả lời tại chỗ, không gọi AI |
| `BLOB_READ_WRITE_TOKEN` | Kho Blob riêng tư lưu đơn đặt trước. Vercel tự thêm khi nối kho. |
| `ORDERS_EXPORT_KEY` | Khóa để mở bảng đơn `/api/orders`. Đặt chuỗi ngẫu nhiên dài; thiếu biến này thì trang bảng đơn bị tắt. |
| `REGISTER_WEBHOOK_URL` | Tuỳ chọn. Gửi thêm mỗi đơn tới hệ thống khác (xem bên dưới) |
| `REGISTER_WEBHOOK_SECRET` | Tuỳ chọn. Ký HMAC-SHA256 nội dung gửi, đặt trong header `X-GlucoScent-Signature`. |

Biến `NEXT_PUBLIC_*` được gắn vào lúc build, nên sau khi đổi cần chạy lại `npm run build`.

## AI Agent

`/api/chat` trả lời bằng AI Agent riêng của website. Mã nguồn chính ở `src/lib/agent.ts`.

- **Công cụ của agent:** `explain_result` (giải thích mức màu theo tình huống), `estimate_usage` (tính thời gian dùng và chi phí), `prefill_order` (điền sẵn form, không tự gửi đơn), `show_links` (nút dẫn tới đúng mục).
- **Nguồn AI, theo thứ tự:** `ANTHROPIC_API_KEY` → Vercel AI Gateway (tự nhận mã OIDC của dự án, không cần tạo khóa) → bộ trả lời tại chỗ `planOffline`, dùng cùng công cụ và cẩm nang. Trên Vercel, muốn bật AI chỉ cần thêm thẻ ở mục **AI Gateway** để mở tín dụng miễn phí hằng tháng. Hết tín dụng thì website tự về bộ trả lời tại chỗ.
- **Luồng trả lời:** mỗi dòng là một JSON (`mode`, `step`, `text`, `actions`, `prefill`).
- **Kiến thức:** hỏi đáp ở `src/lib/knowledge.ts`; hướng dẫn y tế, dương tính giả, âm tính giả ở `src/lib/medical.ts` (dùng chung cho trang Lưu ý, hộp thoại ảnh và agent).
- **Chống lạm dụng:** mỗi IP tối đa 20 câu hỏi gửi tới AI trong 10 phút, vượt mức thì trả lời tại chỗ; thân yêu cầu tối đa 32.000 ký tự, 12 lượt hội thoại gần nhất.
- Hội thoại được giữ trong `sessionStorage` của trình duyệt (mất khi đóng thẻ).

### Đọc màu từ ảnh

Chạy hoàn toàn trên trình duyệt. `src/lib/waterDetect.ts` tự tìm vùng nước và sứ trắng xung quanh; `src/lib/colorAnalysis.ts` cân bằng trắng rồi so với thang 5 mức. Nước xanh đen, xanh tím than là mức cao nhất của thang. Cả lòng bồn ngả xanh vì ánh sáng thì không đoán mà mời chụp lại. Các ảnh trong cùng một lần thử (10 phút) được gộp bằng trung vị để chụp lại vẫn ra cùng một mức. Kết quả là mức đường trong nước tiểu ước lượng, không phải chỉ số đường huyết. Thang màu chưa được hiệu chuẩn bằng mẫu thật; nên chụp mẫu chuẩn ở nhiều điều kiện ánh sáng để kiểm chứng trước khi công bố độ chính xác.

## Đơn đặt trước

`/api/register` kiểm tra dữ liệu, chống spam rồi lưu đơn. Chỉ cần một nơi lưu thành công là đơn được tính là đã nhận.

- **Kho Blob riêng tư** (`BLOB_READ_WRITE_TOKEN`): mỗi đơn là một tệp JSON trong `orders/`. Đây là bản gốc.
- **Webhook** (`REGISTER_WEBHOOK_URL`, tuỳ chọn): gửi thêm mỗi đơn dạng JSON `{ "type": "glucoscent.registration", "data": { code, createdAt, name, phone, email, province, address, note, months, total, zaloReminder, consent, source } }`. `months` là số viên trong gói (tên cũ, giữ để đọc được các đơn đã lưu).
- **Không có cả hai:** ghi vào `data/registrations.jsonl` (đã có trong `.gitignore`), chỉ dùng khi chạy trên máy hoặc máy chủ tự quản. Dùng `npm run export:csv` để xuất ra bảng tính.
- **Kiểm tra dữ liệu:** form và API dùng chung một bộ quy tắc (`src/lib/registerSchema.ts`).
- **Chống spam, chống trùng:** trường ẩn bẫy bot; mỗi IP gửi tối đa 5 lần trong 10 phút; gửi lại y hệt một đơn trong 10 phút thì nhận lại mã cũ (đổi gói hay sửa địa chỉ là đơn mới). Hai giới hạn này nằm trong bộ nhớ của từng tiến trình.

### Bảng đơn: Google Sheets, Excel

`/api/orders?key=<ORDERS_EXPORT_KEY>` trả về mọi đơn dạng CSV, cũ trước mới sau. Trong Google Sheets, đặt vào ô A1:

```
=IMPORTDATA("https://<tên miền>/api/orders?key=<ORDERS_EXPORT_KEY>")
```

Bấm **Cho phép truy cập** một lần, sau đó bảng tự làm mới khoảng mỗi giờ. Cần tệp Excel thì chọn **Tệp → Tải xuống → Microsoft Excel**, hoặc thêm `&tai=1` vào đường dẫn để tải CSV. Thêm `&kiemtra=1` để kiểm tra kho lưu có ghi và đọc được không. Ai có đường dẫn kèm khóa đều xem được đơn, nên không chia sẻ; lộ khóa thì đổi `ORDERS_EXPORT_KEY` rồi triển khai lại.

Cả bảng do một công thức đổ ra nên không xóa riêng từng đơn hay gõ xen vào được. Bảng của GlucoScent đặt công thức này ở tab ẩn `Dữ liệu gốc`; tab `Đơn đăng ký` có mỗi ô một công thức trỏ cố định (`$A$2`) sang tab đó, thêm cột **Trạng thái** dạng thả, nên xóa hàng và sắp xếp thoải mái. Không xóa hàng hay sắp xếp trong tab `Dữ liệu gốc`, vì đơn sẽ lệch khỏi trạng thái.

### Muốn đơn hiện ngay trong Google Sheets (webhook)

Tạo Google Sheet, chọn **Tiện ích mở rộng → Apps Script**, dán đoạn sau, rồi **Triển khai → Ứng dụng web** (Ai có quyền truy cập: *Bất kỳ ai*). Dán URL nhận được vào `REGISTER_WEBHOOK_URL`.

```js
function doPost(e) {
  const d = JSON.parse(e.postData.contents).data;
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["Mã", "Thời gian", "Họ tên", "SĐT", "Email", "Tỉnh/TP", "Địa chỉ", "Ghi chú", "Số viên", "Tạm tính", "Nhắc Zalo"]);
  }
  // Dấu ' ở đầu giữ nội dung khách nhập ở dạng chữ: số 0 đầu SĐT không bị mất,
  // và nội dung bắt đầu bằng "=" không bị Google Sheets chạy như công thức.
  const text = (v) => (v ? "'" + v : "");
  sheet.appendRow([d.code, d.createdAt, text(d.name), text(d.phone), text(d.email), text(d.province), text(d.address), text(d.note), d.months, d.total, d.zaloReminder]);
  return ContentService.createTextOutput("ok");
}
```

## Chính sách bảo mật

Trang `/chinh-sach-bao-mat` mô tả đúng cách website đang xử lý dữ liệu (không lưu ảnh và kết quả màu, không cookie quảng cáo, IP chỉ dùng tạm để chống spam, hội thoại AI chỉ lưu trên trình duyệt). **Trước khi ra mắt cần:** bổ sung tên pháp nhân, địa chỉ và kênh liên hệ chính thức, và nhờ người có chuyên môn pháp lý rà soát theo quy định hiện hành của Việt Nam về bảo vệ dữ liệu cá nhân. Nếu thêm công cụ đo lường (analytics) hay đổi nơi lưu đơn, nhớ cập nhật trang này.

## Bảo mật

`next.config.ts` gửi kèm các header: `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`. Bản production có thêm Content-Security-Policy (chỉ cho phép tài nguyên cùng tên miền); khi `NEXT_PUBLIC_SITE_URL` là `https://…` thì bật thêm HSTS và `upgrade-insecure-requests`. Nếu sau này nhúng dịch vụ bên ngoài (analytics, bản đồ, video…), cần thêm tên miền đó vào CSP.

## Số liệu thống kê

Các số liệu ở trang chủ được gắn nguồn trong `src/components/home/StatStrip.tsx` (mảng `STATS` và `SOURCES`). Hiện nguồn là các bài báo dẫn lại số liệu của Bộ Y tế và Bệnh viện Nội tiết Trung ương. Nên thay bằng văn bản gốc nếu có.

## Ghi chú kỹ thuật

- 3D chỉ dựng khi khung hình nằm trong màn hình. Có ảnh dự phòng khi máy không hỗ trợ WebGL. Tự khôi phục khi mất WebGL context.
- Tôn trọng cài đặt *giảm chuyển động* của hệ điều hành: tắt tự xoay và lơ lửng, camera chuyển góc tức thì.
- Phông chữ Plus Jakarta Sans (giấy phép SIL OFL 1.1) do `next/font` tải lúc build và phục vụ từ chính website.
