"use client";

import { Droplet, Loader2, Maximize, Pause, Play, RotateCcw, ShieldAlert, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { isFrugal } from "@/lib/frugal";
import { CHAPTERS, GUIDE_VIDEO, chapterAt, chapterProgress } from "@/lib/guideVideo";
import { scrollToElement } from "@/lib/scroll";
import { useReducedMotion } from "@/lib/useReducedMotion";

/** Thấy được chừng này phần khung hình thì tự chạy, còn lại ít hơn mức dưới thì tạm dừng. */
const PLAY_AT = 0.5;
const STOP_AT = 0.2;

const LABEL = "Video hướng dẫn sử dụng GlucoScent, dài 58 giây, chỉ có nhạc nền";

/** waiting: sắp tự chạy (chưa cần nút) · playing: đã ra lệnh chạy, có thể còn đang tải · paused: đợi bấm · failed: không tải được */
type Status = "waiting" | "playing" | "paused" | "failed";

type AppleVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void; webkitDisplayingFullscreen?: boolean };

const isFullscreen = (video: AppleVideo) => document.fullscreenElement === video || Boolean(video.webkitDisplayingFullscreen);

const CONTROL =
  "press inline-flex min-h-11 items-center gap-2 rounded-inner px-3 text-note font-semibold text-ink-soft transition hover:bg-mist/60 hover:text-brand sm:px-4";

/**
 * Video hướng dẫn: tự chạy (tắt tiếng) khi cuộn tới, tạm dừng khi khuất. Mục lục bên cạnh vừa là tiến độ,
 * vừa để bấm nhảy tới từng đoạn, vừa thay cho chữ nhỏ trong video khi xem trên điện thoại.
 * Không tự chạy khi máy bật "giảm chuyển động", mạng tiết kiệm dữ liệu, hoặc người xem đã tự bấm dừng.
 */
export function GuideVideo() {
  const boxRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<AppleVideo>(null);
  const bars = useRef<Array<HTMLSpanElement | null>>([]);
  /** Đang chờ người xem bấm: không tự chạy lại khi cuộn qua. */
  const held = useRef(false);
  /** Vừa tự dừng vì cuộn khuất, không phải do người xem. */
  const leaving = useRef(false);
  const reduced = useReducedMotion();
  const [status, setStatus] = useState<Status>("waiting");
  const [buffering, setBuffering] = useState(false);
  const [muted, setMuted] = useState(true);
  const [shown, setShown] = useState(false);
  const [chapter, setChapter] = useState(-1);
  /** Máy nhận bản nhẹ nhưng giải mã hỏng: chuyển hẳn sang bản MP4. */
  const [mp4Only, setMp4Only] = useState(false);
  const playing = status === "playing";

  const fail = () => {
    held.current = true;
    setStatus("failed");
  };

  const play = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      await video.play();
    } catch (error) {
      const name = error instanceof DOMException ? error.name : "";
      if (name === "AbortError") return; // vừa bấm chạy đã cuộn đi
      if (name === "NotAllowedError" && !video.muted) {
        video.muted = true;
        void video.play().catch(() => setStatus("paused"));
        return;
      }
      held.current = true;
      setStatus(name === "NotSupportedError" ? "failed" : "paused");
    }
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    const box = boxRef.current;
    if (!video || !box) return;
    // React không ghi thuộc tính `muted` vào HTML, thiếu nó thì điện thoại không cho tự chạy.
    video.muted = true;
    video.defaultMuted = true;
    if (reduced || isFrugal()) {
      held.current = true;
      setStatus("paused");
    }

    let seen = false;
    // Đã cuộn và sắp tới nơi mới tải: không giành mạng với phần đầu trang, khách chỉ ghé qua không tốn dung lượng.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || held.current) return;
        near.disconnect();
        video.preload = "auto";
        // Nhảy thẳng tới video thì lệnh phát có thể đến trước: gọi load() lúc đó sẽ làm video dừng hẳn.
        if (video.paused && video.readyState === 0) video.load();
      },
      { rootMargin: "25% 0px" },
    );
    const view = new IntersectionObserver(
      ([entry]) => {
        const ratio = entry.intersectionRatio;
        if (!seen && ratio >= PLAY_AT - 0.01) {
          seen = true;
          if (!held.current) void play();
        } else if (seen && ratio < STOP_AT && !isFullscreen(video)) {
          seen = false;
          if (video.paused || held.current) return; // đã dừng, hoặc đang báo lỗi tải
          leaving.current = true;
          video.pause();
        }
      },
      { threshold: [0, STOP_AT, PLAY_AT] },
    );
    const onFullscreen = () => {
      video.controls = document.fullscreenElement === video;
    };
    const arm = () => near.observe(box);
    const watch = () => {
      view.observe(box);
      // Trên máy tính, video nằm ngay dưới phần đầu trang nên phải đợi khách bắt đầu cuộn.
      if (window.scrollY > 0) arm();
      else window.addEventListener("scroll", arm, { once: true, passive: true });
    };
    if (document.readyState === "complete") watch();
    else window.addEventListener("load", watch, { once: true });
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => {
      window.removeEventListener("load", watch);
      window.removeEventListener("scroll", arm);
      document.removeEventListener("fullscreenchange", onFullscreen);
      near.disconnect();
      view.disconnect();
    };
  }, [play, reduced]);

  useEffect(() => {
    if (!mp4Only) return;
    videoRef.current?.load();
    if (!held.current) void play();
  }, [mp4Only, play]);

  const start = () => {
    held.current = false;
    if (status === "failed") videoRef.current?.load();
    void play();
  };

  const toggle = () => {
    if (playing) videoRef.current?.pause();
    else start();
  };

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    if (!video.muted && video.paused) start();
  };

  const enlarge = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.requestFullscreen) void video.requestFullscreen().catch(() => {});
    else {
      try {
        video.webkitEnterFullscreen?.();
      } catch {
        // iPhone chưa tải xong phần đầu video thì chưa phóng to được: cứ cho chạy trước.
      }
    }
    if (video.paused) start();
  };

  const jump = (index: number) => {
    const video = videoRef.current;
    const box = boxRef.current;
    if (!video || !box) return;
    const seek = () => {
      video.currentTime = CHAPTERS[index].at;
    };
    if (video.readyState > 0) seek();
    else video.addEventListener("loadedmetadata", seek, { once: true });
    setChapter(index);
    start();
    const { top, bottom } = box.getBoundingClientRect();
    if (top < 64 || bottom > window.innerHeight) scrollToElement(box, 84);
  };

  const onTime = () => {
    const time = videoRef.current?.currentTime ?? 0;
    setChapter(chapterAt(time));
    bars.current.forEach((bar, i) => bar && (bar.style.transform = `scaleX(${chapterProgress(i, time)})`));
  };

  return (
    <div className="overflow-hidden border-y border-slate-200/80 bg-white shadow-sm max-sm:-mx-5 sm:rounded-stage sm:border lg:grid lg:grid-cols-[minmax(0,2.35fr)_minmax(0,1fr)]">
      <div className="flex flex-col">
        <div ref={boxRef} className="relative aspect-video overflow-hidden bg-mist">
          {/* eslint-disable-next-line @next/next/no-img-element -- khung hình đầu của video, đã tối ưu sẵn */}
          <img
            src={GUIDE_VIDEO.poster}
            srcSet={`${GUIDE_VIDEO.posterSmall} 720w, ${GUIDE_VIDEO.poster} 1280w`}
            sizes="(min-width: 1024px) 860px, 100vw"
            width={1280}
            height={720}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full"
          />
          <video
            ref={videoRef}
            muted
            loop
            playsInline
            preload="none"
            aria-label={LABEL}
            onClick={toggle}
            onPlay={(e) => {
              setStatus("playing");
              setBuffering(e.currentTarget.readyState < HTMLMediaElement.HAVE_FUTURE_DATA);
            }}
            onPlaying={() => {
              setBuffering(false);
              setShown(true);
            }}
            onWaiting={() => setBuffering(true)}
            onPause={() => {
              setBuffering(false);
              if (leaving.current) setStatus("waiting");
              else {
                held.current = true;
                setStatus("paused");
              }
              leaving.current = false;
            }}
            onTimeUpdate={onTime}
            onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
            onError={(e) => {
              if (e.currentTarget.currentSrc.endsWith(".webm") && e.currentTarget.error?.code !== MediaError.MEDIA_ERR_NETWORK) setMp4Only(true);
              else fail();
            }}
            className={cn("absolute inset-0 h-full w-full cursor-pointer", !shown && "opacity-0")}
          >
            {!mp4Only && <source src={GUIDE_VIDEO.webm} type='video/webm; codecs="av01.0.05M.08, opus"' />}
            {/* Nguồn cuối cùng cũng không tải được: trình duyệt chỉ báo lỗi ở đây, không báo ở <video> */}
            <source src={GUIDE_VIDEO.mp4} type="video/mp4" onError={fail} />
          </video>
          <noscript>
            <video controls playsInline preload="none" poster={GUIDE_VIDEO.poster} aria-label={LABEL} className="absolute inset-0 h-full w-full">
              <source src={GUIDE_VIDEO.mp4} type="video/mp4" />
            </video>
          </noscript>

          {(status === "paused" || status === "failed") && (
            <button
              type="button"
              onClick={toggle}
              className="rise-fast group absolute inset-0 flex items-center justify-center bg-brand-deep/15"
            >
              <span className="inline-flex min-h-14 items-center gap-2.5 rounded-full bg-brand px-6 text-body font-semibold text-white shadow-lg transition group-hover:bg-brand-deep group-active:scale-[0.97]">
                {status === "failed" ? <RotateCcw className="h-5 w-5" aria-hidden /> : <Play className="h-5 w-5" aria-hidden />}
                {status === "failed" ? "Chưa tải được, bấm để thử lại" : shown ? "Xem tiếp" : "Xem video"}
              </span>
            </button>
          )}
          {buffering && playing && (
            <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-white/90 p-2 text-brand shadow-sm">
              <Loader2 className="h-4 w-4 animate-spin" aria-label="Đang tải video" />
            </span>
          )}
        </div>

        <div className="flex flex-1 items-center gap-1 border-t border-slate-200/80 p-1.5 sm:p-2">
          <button type="button" onClick={toggle} className={CONTROL}>
            {playing ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
            {playing ? "Tạm dừng" : "Phát"}
          </button>
          <button type="button" onClick={toggleSound} className={cn(CONTROL, "ml-auto")}>
            {muted ? <VolumeX className="h-4 w-4" aria-hidden /> : <Volume2 className="h-4 w-4" aria-hidden />}
            {muted ? "Bật nhạc" : "Tắt nhạc"}
          </button>
          <button type="button" onClick={enlarge} className={CONTROL}>
            <Maximize className="h-4 w-4" aria-hidden />
            Phóng to
          </button>
        </div>
      </div>

      <ol
        aria-label="Các đoạn trong video"
        className="grid border-t border-slate-200/80 max-lg:divide-y max-lg:divide-slate-200/80 sm:max-lg:grid-cols-2 lg:divide-y lg:divide-slate-200/80 lg:border-l lg:border-t-0"
      >
        {CHAPTERS.map((c, i) => {
          const active = i === chapter;
          return (
            <li key={c.title} className="relative flex">
              <button
                type="button"
                onClick={() => jump(i)}
                aria-current={active ? "step" : undefined}
                className={cn("flex min-h-16 w-full items-center gap-3.5 px-5 py-3 text-left transition-colors duration-300", active ? "bg-mist/50" : "hover:bg-surface")}
              >
                <span
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-note font-semibold transition-colors duration-300",
                    active ? "bg-brand text-white" : "bg-mist text-brand",
                  )}
                >
                  {c.step ?? (i === 4 ? <Droplet className="h-4 w-4" aria-hidden /> : <ShieldAlert className="h-4 w-4" aria-hidden />)}
                </span>
                <span className="min-w-0">
                  <span className="block text-body font-semibold text-ink">{c.title}</span>
                  <span className="block text-note text-ink-soft">{c.text}</span>
                </span>
              </button>
              <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] overflow-hidden">
                <span
                  ref={(el) => {
                    bars.current[i] = el;
                  }}
                  className="block h-full origin-left bg-accent transition-transform duration-300 ease-linear"
                  style={{ transform: "scaleX(0)" }}
                />
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
