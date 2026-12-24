"use client";

import { RotateCcw } from "lucide-react";
import { Component, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type SafePartProps = {
  children: ReactNode;
  /** Hiện thay cho phần bị hỏng; bỏ trống thì phần đó chỉ biến mất. */
  fallback?: ReactNode;
  onFail?: () => void;
};

/**
 * Bọc các phần tải riêng (3D, cảnh vẽ, trợ lý, quét ảnh): hỏng thì chỉ phần đó đổi sang nội dung dự phòng,
 * không kéo cả trang vào màn hình báo lỗi.
 */
export class SafePart extends Component<SafePartProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFail?.();
  }

  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children;
  }
}

/** Lời nhắn thay cho một chức năng không tải được. */
export function ReloadNote({ children, onClose, className }: { children: ReactNode; onClose: () => void; className?: string }) {
  return (
    <div role="alert" className={cn("flex h-full flex-col items-center justify-center gap-5 bg-white p-6 text-center", className)}>
      <p className="max-w-xs text-[15px] leading-relaxed text-ink-soft">{children}</p>
      <div className="flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="press inline-flex min-h-11 items-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-white transition hover:bg-brand-deep"
        >
          <RotateCcw className="h-4 w-4" aria-hidden />
          Tải lại trang
        </button>
        <button
          type="button"
          onClick={onClose}
          className="press inline-flex min-h-11 items-center rounded-full border border-slate-200/80 bg-white px-5 text-sm font-semibold text-brand transition hover:border-sky-300"
        >
          Đóng
        </button>
      </div>
    </div>
  );
}
