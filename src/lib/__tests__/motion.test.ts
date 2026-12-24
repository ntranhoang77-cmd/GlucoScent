import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { MOTION_BOOT } from "../motionBoot";
import { nextEnergy, sceneProgress, scrubTime } from "../scrollEngine";

describe("sceneProgress", () => {
  it("cover: chạy từ lúc khối ló ra ở đáy màn hình tới lúc khuất hẳn phía trên", () => {
    expect(sceneProgress("cover", 800, 400, 800)).toBe(0);
    expect(sceneProgress("cover", 200, 400, 800)).toBe(0.5);
    expect(sceneProgress("cover", -400, 400, 800)).toBe(1);
  });

  it("contain: bằng 0 lúc khung ghim vừa dừng dưới thanh điều hướng, bằng 1 lúc khung sắp trôi đi", () => {
    const height = 2880;
    const viewport = 800;
    expect(sceneProgress("contain", 64, height, viewport)).toBe(0);
    expect(sceneProgress("contain", viewport - height, height, viewport)).toBe(1);
    expect(sceneProgress("contain", 64 - (height - 736) / 2, height, viewport)).toBeCloseTo(0.5);
  });

  it("contain: khối thấp hơn màn hình thì chỉ có hai trạng thái, không chia cho 0", () => {
    expect(sceneProgress("contain", 300, 400, 800)).toBe(0);
    expect(sceneProgress("contain", 0, 400, 800)).toBe(1);
    expect(sceneProgress("contain", 65, 736, 800)).toBe(0);
  });

  it("exit: chỉ chạy khi khối bắt đầu rời khỏi phía trên", () => {
    expect(sceneProgress("exit", 64, 600, 800)).toBe(0);
    expect(sceneProgress("exit", -300, 600, 800)).toBe(0.5);
    expect(sceneProgress("exit", -900, 600, 800)).toBe(1);
    // Khối cao hơn màn hình: bắt đầu khi mép dưới vừa lộ ra
    expect(sceneProgress("exit", -200, 1000, 800)).toBe(0);
  });

  it("luôn nằm trong 0…1", () => {
    for (const kind of ["cover", "contain", "exit", undefined]) {
      for (let top = -9000; top <= 9000; top += 450) {
        const p = sceneProgress(kind, top, 1200, 800);
        expect(p).toBeGreaterThanOrEqual(0);
        expect(p).toBeLessThanOrEqual(1);
      }
    }
  });
});

describe("scrubTime", () => {
  it("đứng yên ngoài đoạn a → b, chạy đều bên trong", () => {
    expect(scrubTime(0.1, 0.25, 0.5)).toBe(0);
    expect(scrubTime(0.375, 0.25, 0.5)).toBe(500);
    expect(scrubTime(0.9, 0.25, 0.5)).toBe(1000);
  });

  it("đoạn rỗng thì nhảy thẳng, không chia cho 0", () => {
    expect(scrubTime(0.2, 0.5, 0.5)).toBe(0);
    expect(scrubTime(0.5, 0.5, 0.5)).toBe(1000);
  });
});

describe("nextEnergy", () => {
  it("dâng khi cuộn, không vượt quá 1, rồi lắng về 0", () => {
    let energy = 0;
    for (let i = 0; i < 60; i++) {
      const next = nextEnergy(energy, 9, 16);
      expect(next).toBeGreaterThan(energy - 1e-9);
      energy = next;
    }
    expect(energy).toBeGreaterThan(0.95);
    expect(energy).toBeLessThanOrEqual(1);
    for (let i = 0; i < 240; i++) energy = nextEnergy(energy, 0, 16);
    expect(energy).toBeLessThan(0.004);
  });

  it("gợn lên nhanh hơn lắng xuống", () => {
    expect(nextEnergy(0, 9, 16)).toBeGreaterThan(1 - nextEnergy(1, 0, 16));
  });
});

/** Chạy kịch bản trong <head> với một trình duyệt giả, trả về các thuộc tính đặt trên <html>. */
function boot({ reduced = false, timeline = true, webkit = false, hash = "", saveData = false, now = 100, type = "navigate" } = {}) {
  const attributes = new Map<string, string>();
  const root = {
    setAttribute: (k: string, v: string) => void attributes.set(k, v),
    removeAttribute: (k: string) => void attributes.delete(k),
  };
  class Observer {
    observe() {}
    unobserve() {}
  }
  const listeners = new Map<string, () => void>();
  const window = {
    IntersectionObserver: Observer,
    CSS: { supports: (x: string) => (x.startsWith("font") ? webkit : timeline) },
  };
  const run = new Function(
    "window", "document", "navigator", "performance", "location", "matchMedia", "CSS", "IntersectionObserver", "MutationObserver", "setTimeout", "addEventListener", "removeEventListener",
    MOTION_BOOT,
  );
  run(
    window,
    { documentElement: root, visibilityState: "visible", addEventListener() {} },
    { connection: { saveData, effectiveType: "4g" } },
    { getEntriesByType: () => [{ type }], now: () => now },
    { hash },
    () => ({ matches: reduced }),
    window.CSS,
    Observer,
    Observer,
    vi.fn(),
    (event: string, fn: () => void) => listeners.set(event, fn),
    (event: string) => listeners.delete(event),
  );
  return { attributes, listeners };
}

describe("MOTION_BOOT", () => {
  it("bật chuyển động và cảnh mở web ở lần mở bình thường", () => {
    const { attributes } = boot();
    expect(Object.fromEntries(attributes)).toEqual({ "data-motion": "", "data-intro": "run" });
  });

  it("không bật gì khi người dùng yêu cầu giảm chuyển động", () => {
    expect(boot({ reduced: true }).attributes.size).toBe(0);
  });

  it("dùng bộ máy cuộn riêng cho Safari và trình duyệt chưa hỗ trợ", () => {
    expect(boot({ webkit: true }).attributes.has("data-scroll-js")).toBe(true);
    expect(boot({ timeline: false }).attributes.has("data-scroll-js")).toBe(true);
    expect(boot().attributes.has("data-scroll-js")).toBe(false);
  });

  it("bỏ qua cảnh mở web khi có đích đến, mạng chậm, tiết kiệm dữ liệu hoặc quay lại trang cũ", () => {
    for (const visit of [{ hash: "#dang-ky" }, { saveData: true }, { now: 4000 }, { type: "back_forward" }]) {
      const { attributes } = boot(visit);
      expect(attributes.has("data-motion")).toBe(true);
      expect(attributes.has("data-intro")).toBe(false);
    }
  });

  it("mở thẳng một mục thì nhảy ngay tới đó, không trượt dài cả trang", () => {
    const { attributes, listeners } = boot({ hash: "#dang-ky" });
    expect(attributes.has("data-instant")).toBe(true);
    expect([...listeners.keys()]).toEqual(["load"]);
    expect(boot().attributes.has("data-instant")).toBe(false);
  });

  it("chạm, cuộn hoặc gõ phím thì cho cảnh mở web tan ngay", () => {
    const { attributes, listeners } = boot();
    expect([...listeners.keys()].sort()).toEqual(["keydown", "pointerdown", "touchmove", "wheel"]);
    listeners.get("wheel")?.();
    expect(attributes.get("data-intro")).toBe("skip");
    expect(listeners.size).toBe(0);
  });
});

describe("motion.css", () => {
  const css = readFileSync(join(process.cwd(), "src/app/motion.css"), "utf8");

  it("chỉ ẩn nội dung khi được phép chuyển động", () => {
    // Mọi quy tắc cho phần tử chưa hiện phải nằm trong html[data-motion], nếu không trang sẽ trống khi tắt JavaScript.
    const before = css.slice(0, css.indexOf("[data-reveal]:not([data-shown])"));
    expect(before.lastIndexOf("html[data-motion] {")).toBeGreaterThan(before.lastIndexOf("\n}\n"));
  });

  it("độ cao thanh điều hướng khớp với bộ máy cuộn", () => {
    expect(css).toContain("view-timeline-inset: 64px 0px");
  });
});
