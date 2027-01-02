"use client";

import { useEffect, type RefObject } from "react";

/** Đang lơ lửng thì đưa êm về đúng chỗ của mô hình 3D, để lúc đổi sang 3D vật không bị nhảy. */
function settle(box: HTMLElement) {
  for (const animation of box.getAnimations({ subtree: true })) {
    if (!("animationName" in animation) || !String(animation.animationName).endsWith("-bob")) continue;
    const el = (animation.effect as KeyframeEffect).target as HTMLElement;
    const { transform, opacity } = getComputedStyle(el);
    animation.cancel();
    el.animate([{ transform, opacity }, { transform: "none", opacity: 1 }], { duration: 500, easing: "ease-out" });
  }
}

/** `still`: mô hình 3D đang mở, các lớp ảnh chờ dừng lại đúng tư thế ban đầu của mô hình. */
export function useSettle(ref: RefObject<HTMLElement | null>, still: boolean) {
  useEffect(() => {
    if (still && ref.current) settle(ref.current);
  }, [ref, still]);
}
