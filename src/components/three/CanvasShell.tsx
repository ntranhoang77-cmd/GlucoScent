"use client";

import { Canvas, type CanvasProps } from "@react-three/fiber";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { cn } from "@/lib/cn";

type CanvasShellProps = {
  children: ReactNode;
  className?: string;
  camera: CanvasProps["camera"];
  /** Hiển thị khi trình duyệt không hỗ trợ WebGL. */
  fallback: ReactNode;
  /** Báo cho component cha biết canvas đang hiển thị trên màn hình. */
  onActiveChange?: (active: boolean) => void;
  label: string;
};

class CanvasErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function detectWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Bọc <Canvas>:
 * - chỉ mount khi khung gần vào màn hình, tạm dừng render khi cuộn khỏi (tiết kiệm GPU/pin),
 * - tự khôi phục khi WebGL context bị mất,
 * - có fallback tĩnh nếu thiết bị không hỗ trợ WebGL.
 */
export function CanvasShell({
  children,
  className,
  camera,
  fallback,
  onActiveChange,
  label,
}: CanvasShellProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(false);
  const [supported, setSupported] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [canvasKey, setCanvasKey] = useState(0);

  useEffect(() => {
    setSupported(detectWebGL());
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setMounted(true);
        setActive(entry.isIntersecting);
      },
      { rootMargin: "240px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    onActiveChange?.(active);
  }, [active, onActiveChange]);

  const handleCreated = useCallback<NonNullable<CanvasProps["onCreated"]>>(({ gl }) => {
    gl.toneMapping = THREE.NeutralToneMapping;
    gl.toneMappingExposure = 1.0;
    const canvas = gl.domElement;
    const onLost = (event: Event) => {
      event.preventDefault();
      setContextLost(true);
    };
    const onRestored = () => {
      setContextLost(false);
      setReady(false);
      setCanvasKey((k) => k + 1);
    };
    canvas.addEventListener("webglcontextlost", onLost, false);
    canvas.addEventListener("webglcontextrestored", onRestored, false);
    setReady(true);
  }, []);

  return (
    <div ref={wrapRef} className={cn("relative h-full w-full", className)} aria-label={label} role="img">
      {supported === false ? (
        fallback
      ) : (
        <>
          {mounted && supported && (
            <CanvasErrorBoundary fallback={fallback}>
              <Canvas
                key={canvasKey}
                className="!absolute inset-0"
                dpr={[1, 1.75]}
                frameloop={active && !contextLost ? "always" : "never"}
                camera={camera}
                gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
                onCreated={handleCreated}
              >
                {children}
              </Canvas>
            </CanvasErrorBoundary>
          )}
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-700",
              ready && !contextLost ? "opacity-0" : "opacity-100",
            )}
          >
            <div className="flex flex-col items-center gap-3 text-[13px] font-medium text-slate-500">
              <span className="relative flex h-10 w-10 items-center justify-center">
                <span className="animate-pulse-ring absolute inset-0 rounded-full border border-sky-300" />
                <span className="h-3 w-3 rounded-full bg-sky-300" />
              </span>
              {contextLost ? "Đang khôi phục mô hình 3D…" : "Đang tải mô hình 3D…"}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
