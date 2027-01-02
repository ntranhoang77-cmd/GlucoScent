import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/Section";
import { Lifecycle } from "./Lifecycle";

/** Hai việc diễn ra trong lòng bồn sau mỗi lần xả; ảnh lấy từ video hướng dẫn. */
const PHASES = [
  {
    src: "/media/long-bon-v1.webp",
    width: 811,
    height: 845,
    title: "Phủ enzym lòng bồn cầu",
    text: "Nước xả mang theo enzym và để lại một lớp mỏng khắp lòng bồn.",
  },
  {
    src: "/media/chuyen-xanh-v1.webp",
    width: 702,
    height: 702,
    title: "Đổi xanh khi có dấu hiệu",
    text: "Gặp đường trong nước tiểu, nước chuyển sang xanh. Màu càng đậm, dấu hiệu càng rõ.",
  },
];

/** Cách viên hoạt động, theo đúng thứ tự: viên tan dần trong két, enzym phủ lòng bồn, nước đổi màu. */
export function HowItWorks() {
  return (
    <section id="co-che" className="wrap section-y">
      <SectionHeading title="Cách viên hoạt động" />
      <div id="vong-doi" className="mt-7 sm:mt-10">
        <Lifecycle>
          {PHASES.map((p) => (
            <Reveal key={p.title} effect="parts" className="bg-white sm:max-lg:grid sm:max-lg:grid-cols-[min(46%,62vh)_minmax(0,1fr)] sm:max-lg:items-center">
              <div className="aspect-square overflow-hidden bg-mist">
                {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh đã tối ưu sẵn */}
                <img src={p.src} width={p.width} height={p.height} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
              </div>
              <div className="p-5 sm:p-7">
                <h3 className="text-group text-navy">{p.title}</h3>
                <p className="mt-2 text-body text-ink-soft">{p.text}</p>
              </div>
            </Reveal>
          ))}
        </Lifecycle>
      </div>
    </section>
  );
}
