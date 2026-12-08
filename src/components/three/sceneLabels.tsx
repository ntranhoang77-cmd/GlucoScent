"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, type ReactNode, type RefObject } from "react";
import * as THREE from "three";
import { cn } from "@/lib/cn";

/**
 * Nhãn chú thích 3D dựng bằng DOM thường (thay cho drei <Html>, vốn tạo React root riêng
 * cho từng nhãn và gây cảnh báo khi unmount trong StrictMode).
 *
 * - <SceneLabelLayer> nằm NGOÀI <Canvas>, phủ đúng khung canvas.
 * - <LabelProjector> nằm TRONG <Canvas>, chiếu điểm 3D → toạ độ màn hình mỗi khung hình
 *   và ghi thẳng vào style (không re-render React).
 */
export type LabelAnchor = {
  /** Đối tượng 3D làm hệ toạ độ cho `position` (null → toạ độ thế giới). */
  object?: RefObject<THREE.Object3D | null>;
  position: [number, number, number];
  /** Độ mờ mong muốn (0–1), đọc mỗi khung hình. */
  opacity: () => number;
};

export function LabelProjector({
  anchors,
  elements,
}: {
  anchors: LabelAnchor[];
  elements: RefObject<Array<HTMLElement | null>>;
}) {
  const v = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera, size }) => {
    const els = elements.current;
    if (!els) return;
    camera.updateMatrixWorld();
    anchors.forEach((anchor, i) => {
      const el = els[i];
      if (!el) return;
      let opacity = THREE.MathUtils.clamp(anchor.opacity(), 0, 1);
      v.set(anchor.position[0], anchor.position[1], anchor.position[2]);
      const obj = anchor.object?.current;
      if (obj) {
        obj.updateWorldMatrix(true, false);
        v.applyMatrix4(obj.matrixWorld);
      }
      v.project(camera);
      if (v.z > 1 || v.z < -1) opacity = 0; // phía sau camera
      const x = (v.x * 0.5 + 0.5) * size.width;
      const y = (-v.y * 0.5 + 0.5) * size.height;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      el.style.opacity = opacity.toFixed(3);
      el.style.visibility = opacity > 0.02 ? "visible" : "hidden";
    });
  });

  return null;
}

export function SceneLabelLayer({
  elements,
  children,
  className,
}: {
  elements: RefObject<Array<HTMLElement | null>>;
  children: ReactNode[];
  className?: string;
}) {
  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden>
      {children.map((child, i) => (
        <div
          key={i}
          ref={(el) => {
            elements.current[i] = el;
          }}
          className="absolute left-0 top-0 will-change-transform"
          style={{ opacity: 0, visibility: "hidden" }}
        >
          {child}
        </div>
      ))}
    </div>
  );
}
