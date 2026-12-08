"use client";

import "./globals.css";

/** Dự phòng khi chính layout gốc gặp lỗi (thay thế toàn bộ <html>). */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="vi">
      <body className="flex min-h-screen items-center justify-center bg-white p-6 font-sans text-ink">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-extrabold tracking-tight">GlucoScent tạm thời gặp sự cố.</h1>
          <p className="mt-3 text-ink-soft">Vui lòng tải lại trang sau ít phút.</p>
          <button
            type="button"
            onClick={() => retry()}
            className="mt-6 inline-flex min-h-12 items-center rounded-full bg-brand px-6 font-semibold text-white"
          >
            Thử lại
          </button>
        </div>
      </body>
    </html>
  );
}
