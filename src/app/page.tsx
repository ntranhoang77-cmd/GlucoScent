import { Achievements } from "@/components/home/Achievements";
import { FourNo } from "@/components/home/FourNo";
import { Hero } from "@/components/home/Hero";
import { HowToVideo } from "@/components/home/HowToVideo";
import { QuestionMarquee } from "@/components/home/QuestionMarquee";
import { StatStrip } from "@/components/home/StatStrip";
import { HomeJsonLd } from "@/components/seo/JsonLd";
import { CtaBand } from "@/components/ui/CtaBand";

/** Mỗi ý chỉ nói một lần: cách dùng ở video, giá ở "4 KHÔNG", chi tiết ở trang Cơ chế sản phẩm. */
export default function HomePage() {
  return (
    <>
      <HomeJsonLd />
      <Hero />
      <HowToVideo />
      <StatStrip />
      <FourNo />
      <QuestionMarquee />
      <Achievements />
      <CtaBand />
    </>
  );
}
