"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const StoryScene = dynamic(() => import("./StoryScene").then((m) => m.StoryScene), { ssr: false });

/**
 * Chỗ đặt cảnh minh họa 4 bước. Cảnh chỉ hiện khi có hiệu ứng (home.css), nên tải sau khi trang đã mở xong
 * để không làm nặng lần mở đầu tiên; khung đã giữ sẵn chỗ nên trang không xê dịch.
 */
export function StoryStage() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!document.documentElement.hasAttribute("data-motion")) return;
    let timer = 0;
    const load = () => {
      timer = window.setTimeout(() => setReady(true), 400);
    };
    if (document.readyState === "complete") load();
    else window.addEventListener("load", load, { once: true });
    return () => {
      window.removeEventListener("load", load);
      clearTimeout(timer);
    };
  }, []);

  return <div className="story-stage">{ready && <StoryScene />}</div>;
}
