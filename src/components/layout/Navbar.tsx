"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { NAV_LINKS } from "@/lib/site";
import { cn } from "@/lib/cn";

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Viên nền trượt tới mục đang xem.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const place = () => {
      const item = list.querySelector<HTMLElement>('[aria-current="page"]')?.parentElement;
      setPill(item?.offsetWidth ? { left: item.offsetLeft, width: item.offsetWidth } : null);
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(list);
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <header className="site-header sticky top-0 z-50 border-b bg-white/85 backdrop-blur-xl">
      <nav aria-label="Điều hướng chính" className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        <Link href="/" aria-label="GlucoScent — Trang chủ" className="shrink-0">
          <Logo />
        </Link>

        <ul ref={listRef} className="relative hidden items-center gap-1 rounded-full border border-slate-200/80 bg-white/70 p-1 md:flex">
          {pill && (
            <li
              aria-hidden
              className="absolute inset-y-1 left-0 rounded-full bg-mist transition-[transform,width] duration-500 ease-soft"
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
                    "block rounded-full px-4 py-2 text-sm font-medium transition-colors",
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
            className="btn-sheen hidden items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-deep active:scale-[0.97] sm:inline-flex"
          >
            Đăng ký trải nghiệm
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

      <div id="mobile-menu" className="fold md:hidden" data-open={open} inert={!open}>
        <div className="bg-white/95">
          <ul className="space-y-1 border-t border-slate-200/80 px-5 py-4">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center justify-between rounded-2xl px-4 py-3 text-base font-medium",
                      active ? "bg-mist text-brand" : "text-ink hover:bg-surface",
                    )}
                  >
                    {link.label}
                    <ArrowRight className="h-4 w-4 opacity-50" aria-hidden />
                  </Link>
                </li>
              );
            })}
            <li className="pt-2">
              <Link
                href="/hoi-dap-dang-ky#dang-ky"
                onClick={() => setOpen(false)}
                className="flex items-center justify-center gap-2 rounded-2xl bg-brand px-4 py-3.5 text-base font-semibold text-white"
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
