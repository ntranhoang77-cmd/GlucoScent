# GlucoScent — Website giới thiệu sản phẩm

Next.js 16 (App Router) + TypeScript + Tailwind CSS v4. Mô hình 3D dựng thủ công bằng Three.js / React Three Fiber (không dùng file .glb). Hoạt ảnh dùng Framer Motion.

## Chạy thử

```bash
npm install
cp .env.example .env.local   # tuỳ chọn, xem phần Cấu hình
npm run dev                  # http://localhost:3000
# hoặc bản production
npm run build && npm start
```

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `/` | Trang chủ: Hero kèm viên nén 3D, số liệu có trích nguồn, "4 KHÔNG", xem nhanh 4 bước, thành tích và đối tác |
| `/co-che-san-pham` | Sản phẩm 3D kèm thông số kỹ thuật, cách hoạt động, hướng dẫn 4 bước trên bồn cầu 3D, lưu ý quan trọng |
| `/hoi-dap-dang-ky` | Trợ lý GlucoScent AI, câu hỏi thường gặp, form đặt trước |
| `/api/chat` | Trợ lý AI: dùng Claude khi có thông tin đăng nhập, không có thì dùng kho kiến thức |
| `/api/register` | Nhận đơn đặt trước |

Next.js tự sinh các tệp sau: ảnh chia sẻ mạng xã hội cho từng trang (`opengraph-image`), `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, `apple-icon`. Trang chủ có dữ liệu cấu trúc schema.org (Organization + Product), trang hỏi đáp có FAQPage.

## Cấu hình (`.env.local`)

| Biến | Ý nghĩa |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Tên miền chính thức, dùng cho canonical, sitemap và ảnh chia sẻ. **Bắt buộc khi triển khai.** |
| `NEXT_PUBLIC_ZALO_OA_URL` | Link Zalo Official Account |
| `ANTHROPIC_API_KEY` | Bật trả lời bằng Claude. Cũng có thể dùng `ant auth login` khi chạy trên máy. |
| `ANTHROPIC_MODEL` | Đổi model. Mặc định `claude-opus-5-5`. |
| `GLUCOSCENT_AI_MODE=offline` | Luôn trả lời từ kho kiến thức, không gọi API |
| `REGISTER_WEBHOOK_URL` | Nơi nhận đơn đặt trước (xem bên dưới) |
| `REGISTER_WEBHOOK_SECRET` | Tuỳ chọn. Ký HMAC-SHA256 nội dung gửi, đặt trong header `X-GlucoScent-Signature`. |

Biến `NEXT_PUBLIC_*` được gắn vào lúc build, nên sau khi đổi cần chạy lại `npm run build`.

## Đơn đặt trước

`/api/register` kiểm tra dữ liệu, chống spam rồi lưu đơn:

- **Chống spam:** có trường ẩn bẫy bot và giới hạn 5 lần gửi trong 10 phút cho mỗi IP.
- **Chống trùng:** cùng số điện thoại gửi lại trong 10 phút sẽ nhận lại mã đơn cũ.
- **Có `REGISTER_WEBHOOK_URL`:** mỗi đơn được POST dạng JSON `{ "type": "glucoscent.registration", "data": { code, createdAt, name, phone, email, province, address, note, months, total, zaloReminder, consent, source } }`. Nếu webhook lỗi, khách thấy thông báo thử lại và đơn không bị coi là đã nhận.
- **Không có webhook:** đơn được ghi vào `data/registrations.jsonl` (đã có trong `.gitignore`). Cách này chỉ phù hợp máy chủ tự quản chạy `npm start`. Trên nền tảng serverless (Vercel…) bắt buộc phải dùng webhook.

### Ví dụ: lưu vào Google Sheets

Tạo Google Sheet, chọn **Tiện ích mở rộng → Apps Script**, dán đoạn sau, rồi **Triển khai → Ứng dụng web** (Ai có quyền truy cập: *Bất kỳ ai*). Dán URL nhận được vào `REGISTER_WEBHOOK_URL`.

```js
function doPost(e) {
  const d = JSON.parse(e.postData.contents).data;
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["Mã", "Thời gian", "Họ tên", "SĐT", "Email", "Tỉnh/TP", "Địa chỉ", "Ghi chú", "Số tháng", "Tạm tính", "Nhắc Zalo"]);
  }
  sheet.appendRow([d.code, d.createdAt, d.name, "'" + d.phone, d.email, d.province, d.address, d.note, d.months, d.total, d.zaloReminder]);
  return ContentService.createTextOutput("ok");
}
```

## Số liệu thống kê

Các số liệu ở trang chủ được gắn nguồn trong `src/components/home/StatStrip.tsx` (mảng `STATS` và `SOURCES`). Hiện nguồn là các bài báo dẫn lại số liệu của Bộ Y tế và Bệnh viện Nội tiết Trung ương. Nên thay bằng văn bản gốc nếu có.

## Ghi chú kỹ thuật

- 3D chỉ dựng khi khung hình nằm trong màn hình. Có ảnh dự phòng khi máy không hỗ trợ WebGL. Tự khôi phục khi mất WebGL context.
- Tôn trọng cài đặt *giảm chuyển động* của hệ điều hành: tắt tự xoay và lơ lửng, camera chuyển góc tức thì.
- Phông chữ cho ảnh chia sẻ nằm ở `src/assets/fonts` (Plus Jakarta Sans, giấy phép SIL OFL 1.1).
