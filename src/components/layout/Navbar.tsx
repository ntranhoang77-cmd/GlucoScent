"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { useActivePill } from "@/components/ui/useActivePill";
import { NAV_LINKS } from "@/lib/site";
import { cn } from "@/lib/cn";

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const pill = useActivePill(listRef, pathname);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Menu điện thoại nằm đè lên trang: chạm ra ngoài hoặc bấm Esc thì đóng.
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header ref={headerRef} className="site-header sticky top-0 z-50 border-b bg-white/85 backdrop-blur-xl">
      <nav aria-label="Điều hướng chính" className="wrap flex h-16 items-center justify-between gap-3 lg:gap-6">
        <Link href="/" aria-label="GlucoScent — Trang chủ" className="flex h-11 shrink-0 items-center">
          <Logo />
        </Link>

        <ul ref={listRef} className="relative hidden items-center gap-1 md:flex">
          {pill && (
            <li
              aria-hidden
              className="absolute inset-y-0 left-0 rounded-full bg-mist transition-[transform,width] duration-500 ease-soft"
              style={{ transform: `translateX(${pill.left}px)`, width: pill.width }}
            />
          )}
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <li key={link.href} className="relative">
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "block whitespace-nowrap rounded-full px-3 py-2.5 text-note font-semibold transition-colors lg:px-4.5 lg:text-ui",
                    active ? "text-brand" : "text-ink-soft hover:text-ink",
                    active && !pill && "bg-mist",
                  )}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <Link
            href="/hoi-dap-dang-ky#dang-ky"
            className="btn-sheen press hidden items-center gap-2 whitespace-nowrap rounded-full bg-brand px-5 py-2.5 text-ui font-semibold text-white shadow-sm transition hover:bg-brand-deep active:scale-[0.97] sm:inline-flex"
          >
            <span>
              Đăng ký<span className="md:hidden lg:inline"> trải nghiệm</span>
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200/80 bg-white text-ink transition active:scale-95 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Đóng menu" : "Mở menu"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Không để menu đẩy trang xuống: lúc menu thu lại, trang sẽ trượt quá chỗ khách vừa chọn. */}
      <div id="mobile-menu" className="fold absolute inset-x-0 top-full md:hidden" data-open={open} inert={!open}>
        <div className="bg-white shadow-md">
          <ul className="fold-list max-h-[calc(100dvh-4rem)] space-y-1 overflow-y-auto overscroll-contain px-5 py-4">
            {NAV_LINKS.map((link, i) => {
              const active = pathname === link.href;
              return (
                <li key={link.href} style={{ "--n": i } as CSSProperties}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center justify-between rounded-inner px-4 py-3.5 text-item",
                      active ? "bg-mist text-brand" : "text-ink hover:bg-surface",
                    )}
                  >
                    {link.label}
                    <ArrowRight className="h-4 w-4 opacity-50" aria-hidden />
                  </Link>
                </li>
              );
            })}
            <li style={{ "--n": NAV_LINKS.length } as CSSProperties} className="pt-2">
              <Link
                href="/hoi-dap-dang-ky#dang-ky"
                onClick={() => setOpen(false)}
                className="flex items-center justify-center gap-2 rounded-full bg-brand px-4 py-3.5 text-body font-semibold text-white"
              >
                Đăng ký trải nghiệm
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Thanh tiến độ đọc trang: đậm dần theo đúng thang màu của sản phẩm */}
      <span aria-hidden className="scroll-progress" />
    </header>
  );
}
