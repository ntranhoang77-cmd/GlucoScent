const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Thanh điều hướng cao 64px: khung ghim ("contain") dừng ngay dưới thanh này. Khớp với motion.css. */
const PIN_TOP = 64;

/**
 * Tiến độ của một khối khi cuộn, cùng định nghĩa với CSS view():
 * - `cover`: từ lúc mép trên chạm đáy màn hình đến lúc mép dưới rời đỉnh màn hình;
 * - `contain`: đoạn khối cao phủ kín màn hình (phần dưới thanh điều hướng), dùng cho khung ghim;
 * - `exit`: đoạn khối rời khỏi phía trên.
 */
export function sceneProgress(kind: string | undefined, top: number, height: number, viewport: number) {
  if (kind === "contain") {
    const room = height - (viewport - PIN_TOP);
    return room > 0 ? clamp01((PIN_TOP - top) / room) : Number(top <= PIN_TOP);
  }
  if (kind === "exit") {
    const start = Math.min(0, viewport - height);
    return clamp01((start - top) / (start + height));
  }
  return clamp01((viewport - top) / (viewport + height));
}

/** Hoạt ảnh .scrub dài 1000 ms, chạy trong đoạn a → b của tiến độ: đang ở mốc nào? */
export function scrubTime(progress: number, a: number, b: number) {
  return b > a ? clamp01((progress - a) / (b - a)) * 1000 : progress >= b ? 1000 : 0;
}

/** Độ gợn của mặt nước (0…1): dâng nhanh theo tốc độ cuộn, lắng chậm dần. `speed` tính bằng px/ms. */
export function nextEnergy(energy: number, speed: number, dt: number) {
  const target = Math.min(1, speed / 2.6);
  return energy + (target - energy) * (1 - Math.exp(-dt / (target > energy ? 80 : 460)));
}

/** Một chu kỳ sóng trong Waterline.tsx: 200 đơn vị, bằng 1/8 bề rộng của lớp sóng. */
const PERIOD = 200;
/** Gợn dưới mức này thì đường kẻ mảnh lúc yên còn hiện, trên mức này chỉ còn sóng. */
const FLAT = 0.16;

/** Hoạt ảnh đứng yên để tua bằng currentTime (0…1000). */
function still(el: Element, from: Keyframe, to: Keyframe) {
  const animation = el.animate([from, to], { duration: 1000, fill: "both" });
  animation.pause();
  return animation;
}

/**
 * Một mặt nước đang gợn. Tua hoạt ảnh thay vì sửa style: trình duyệt dời thẳng lớp hình trên card đồ họa,
 * còn sửa style thì nó phải sắp lại lớp hình của cả trang ở từng khung hình.
 */
function wake(line: HTMLElement) {
  const wave = line.firstElementChild;
  const glint = wave?.lastElementChild;
  const rest = line.lastElementChild;
  if (!wave || !glint || !rest) return null;
  return {
    lift: still(wave, { transform: "scaleY(0)" }, { transform: "scaleY(1)" }),
    drift: still(wave, { translate: "0 0" }, { translate: "-12.5% 0" }),
    glint: still(glint, { opacity: 0 }, { opacity: 1 }),
    rest: still(rest, { opacity: 1 }, { opacity: 0 }),
  };
}

/** Hỏi trình duyệt danh sách hoạt ảnh khá tốn, nên chỉ hỏi lại sau chừng này mili giây (cảnh minh họa có thể tải muộn). */
const REFRESH = 400;

const SCENE_READY = "glucoscent:scene-ready";

/** Báo có cảnh .scrub vừa tải xong, để bộ máy cuộn tua ngay tới đúng chỗ (tải lại trang khi đang ở giữa câu chuyện). */
export function announceScene() {
  window.dispatchEvent(new Event(SCENE_READY));
}

type Scrub = { animation: Animation; a: number; b: number; time: number };

const numberOr = (text: string, fallback: number) => {
  const value = Number.parseFloat(text);
  return Number.isFinite(value) ? value : fallback;
};

/**
 * Bộ máy cuộn: một vòng lặp duy nhất, chỉ chạy khi đang cuộn hoặc mặt nước chưa lắng.
 * - Mặt nước ở mép các phần (.waterline) gợn theo tốc độ cuộn rồi lắng xuống.
 * - Khi có html[data-scroll-js] (Safari, trình duyệt cũ): tua các hoạt ảnh .scrub, thanh điều hướng và thanh tiến độ
 *   theo tay cuộn, thay cho animation-timeline của CSS. Hoạt ảnh nào không đổi thì không đụng tới.
 */
export function startScrollEngine() {
  const root = document.documentElement;
  if (!root.hasAttribute("data-motion")) return { scan() {}, stop() {} };

  const manual = root.hasAttribute("data-scroll-js");
  const near = new Set<HTMLElement>();
  const awake = new Map<HTMLElement, ReturnType<typeof wake>>();
  const known = new WeakMap<Animation, Scrub | null>();
  let lists = new WeakMap<Element, { at: number; scrubs: Scrub[] }>();
  let raf = 0;
  let last = 0;
  let lastY = window.scrollY;
  let energy = 0;
  let drift = 0;

  /** Lắng hẳn (hoặc ra khỏi màn hình) thì bỏ hoạt ảnh, trả lại lớp hình; CSS lo phần đứng yên. */
  const calm = (line: HTMLElement) => {
    const water = awake.get(line);
    if (water) Object.values(water).forEach((animation) => animation.cancel());
    awake.delete(line);
  };

  const ripple = (line: HTMLElement) => {
    if (energy === 0) return calm(line);
    if (!awake.has(line)) awake.set(line, wake(line));
    const water = awake.get(line);
    if (!water) return;
    water.lift.currentTime = energy * 1000;
    water.glint.currentTime = energy * 1000;
    water.rest.currentTime = Math.min(1, energy / FLAT) * 1000;
    water.drift.currentTime = ((((drift % PERIOD) + PERIOD) % PERIOD) / PERIOD) * 1000;
  };

  /** Các hoạt ảnh chạy theo tay cuộn của một khối, kèm đoạn --a → --b của từng cái. */
  const scrubsOf = (el: Element, subtree: boolean) => {
    const list = lists.get(el);
    if (list && last - list.at < REFRESH) return list.scrubs;
    const scrubs: Scrub[] = [];
    for (const animation of el.getAnimations({ subtree })) {
      let scrub = known.get(animation);
      if (scrub === undefined) {
        const target = (animation.effect as KeyframeEffect | null)?.target;
        const style = target && (!subtree || target.classList.contains("scrub")) ? getComputedStyle(target) : null;
        scrub = style && {
          animation,
          a: numberOr(style.getPropertyValue("--a"), 0),
          b: numberOr(style.getPropertyValue("--b"), 1),
          time: -1,
        };
        known.set(animation, scrub);
      }
      if (scrub) scrubs.push(scrub);
    }
    lists.set(el, { at: last, scrubs });
    return scrubs;
  };

  /** Tua các hoạt ảnh của một khối tới tiến độ `progress`; cái nào không đổi thì không đụng tới. */
  const seek = (el: Element | null, progress: number, subtree = false) => {
    if (!el) return;
    for (const scrub of scrubsOf(el, subtree)) {
      const time = scrubTime(progress, scrub.a, scrub.b);
      if (time === scrub.time) continue;
      scrub.time = time;
      scrub.animation.currentTime = time;
    }
  };

  const draw = () => {
    const viewport = window.innerHeight;
    // Đo hết rồi mới vẽ, để trình duyệt không phải tính bố cục nhiều lần trong một khung hình.
    const scenes = manual
      ? [...near].filter((el) => el.dataset.scroll).map((el) => ({ el, box: el.getBoundingClientRect() }))
      : [];
    const room = manual ? root.scrollHeight - viewport : 0;
    for (const el of near) if (!el.dataset.scroll) ripple(el);
    if (!manual) return;
    for (const { el, box } of scenes) seek(el, sceneProgress(el.dataset.scroll, box.top, box.height, viewport), true);
    seek(document.querySelector(".site-header"), clamp01(lastY / 64));
    seek(document.querySelector(".scroll-progress"), room > 0 ? clamp01(lastY / room) : 0);
  };

  const frame = (now: number) => {
    const dt = Math.min(64, Math.max(1, now - last));
    const y = window.scrollY;
    const moved = y - lastY;
    last = now;
    lastY = y;
    energy = nextEnergy(energy, Math.abs(moved) / dt, dt);
    drift += moved * 0.35 + dt * 0.05;
    if (energy < 0.004 && moved === 0) energy = 0;
    draw();
    raf = energy > 0 || moved !== 0 ? requestAnimationFrame(frame) : 0;
  };

  const kick = () => {
    if (raf) return;
    last = performance.now() - 16;
    raf = requestAnimationFrame(frame);
  };

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) near.add(entry.target as HTMLElement);
        else {
          near.delete(entry.target as HTMLElement);
          calm(entry.target as HTMLElement);
        }
      }
      kick();
    },
    { rootMargin: "20% 0px" },
  );

  // Cảnh mới tải xong, xoay máy hoặc đổi cỡ cửa sổ: hoạt ảnh có thể là cái mới nên phải hỏi lại.
  const refresh = () => {
    lists = new WeakMap();
    kick();
  };

  window.addEventListener("scroll", kick, { passive: true });
  window.addEventListener("resize", refresh);
  window.addEventListener(SCENE_READY, refresh);

  return {
    /** Tìm các cảnh, mặt nước của trang vừa mở (gọi lại mỗi khi chuyển trang). */
    scan() {
      document.querySelectorAll<HTMLElement>(manual ? ".waterline, [data-scroll]" : ".waterline").forEach((el) => io.observe(el));
      kick();
    },
    stop() {
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", refresh);
      window.removeEventListener(SCENE_READY, refresh);
      cancelAnimationFrame(raf);
      io.disconnect();
      [...awake.keys()].forEach(calm);
    },
  };
}
