"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, type CanvasProps } from "@react-three/fiber";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { cn } from "@/lib/cn";

type CanvasShellProps = {
  children: ReactNode;
  className?: string;
  camera: CanvasProps["camera"];
  /** Hiển thị khi trình duyệt không hỗ trợ WebGL. */
  fallback: ReactNode;
  /** Gọi một lần khi khung hình 3D đầu tiên đã vẽ xong (để ảnh chờ tan đi). */
  onReady?: () => void;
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

/** Đợi vài khung hình đầu (dựng vật liệu, ánh sáng) rồi mới báo sẵn sàng. */
function FirstFrames({ onDone }: { onDone: () => void }) {
  const frames = useRef(0);
  useFrame(() => {
    if (++frames.current === 3) onDone();
  });
  return null;
}

/** Màn hình càng nét càng tốn GPU: máy yếu tự hạ bớt để chuyển động vẫn mượt. */
const SHARP = 1.75;
const LIGHT = 1;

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
  onReady,
  label,
}: CanvasShellProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(false);
  const [supported, setSupported] = useState<boolean | null>(null);
  const [maxDpr, setMaxDpr] = useState(SHARP);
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

  const done = useCallback(() => onReady?.(), [onReady]);

  // Không có WebGL: hình dự phòng hiện ngay, không cần ảnh chờ nữa.
  useEffect(() => {
    if (supported === false) done();
  }, [supported, done]);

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
      setCanvasKey((k) => k + 1);
    };
    canvas.addEventListener("webglcontextlost", onLost, false);
    canvas.addEventListener("webglcontextrestored", onRestored, false);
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
                dpr={[1, maxDpr]}
                frameloop={active && !contextLost ? "always" : "never"}
                camera={camera}
                gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
                onCreated={handleCreated}
              >
                <FirstFrames onDone={done} />
                <PerformanceMonitor onDecline={() => setMaxDpr(LIGHT)} />
                {children}
              </Canvas>
            </CanvasErrorBoundary>
          )}
          {contextLost && (
            <p aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center text-[13px] font-medium text-slate-500">
              Đang khôi phục mô hình 3D…
            </p>
          )}
        </>
      )}
    </div>
  );
}
