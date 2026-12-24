import { Achievements } from "@/components/home/Achievements";
import { FourNo } from "@/components/home/FourNo";
import { GuidePreview } from "@/components/home/GuidePreview";
import { Hero } from "@/components/home/Hero";
import { QuestionMarquee } from "@/components/home/QuestionMarquee";
import { StatStrip } from "@/components/home/StatStrip";
import { WaterDemo } from "@/components/home/WaterDemo";
import { HomeJsonLd } from "@/components/seo/JsonLd";
import { CtaBand } from "@/components/ui/CtaBand";

export default function HomePage() {
  return (
    <>
      <HomeJsonLd />
      <Hero />
      <StatStrip />
      <FourNo />
      <GuidePreview />
      <WaterDemo />
      <QuestionMarquee />
      <Achievements />
      <CtaBand />
    </>
  );
}
