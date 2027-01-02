import { AWARDS } from "@/components/home/Achievements";
import { CHAPTERS, GUIDE_VIDEO } from "@/lib/guideVideo";
import { KNOWLEDGE } from "@/lib/knowledge";
import { SITE } from "@/lib/site";

/** Dữ liệu có cấu trúc (schema.org) cho công cụ tìm kiếm — xem hướng dẫn JSON-LD của Next.js. */
function JsonLdScript({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

const hasRealZalo = SITE.zaloOaUrl.replace(/\/$/, "") !== "https://zalo.me";

export function HomeJsonLd() {
  const organization = {
    "@type": "Organization",
    "@id": `${SITE.url}/#organization`,
    name: SITE.name,
    url: SITE.url,
    logo: `${SITE.url}/brand/logo-full.png`,
    award: AWARDS.map((a) => `${a.title} – ${a.event}`),
    ...(hasRealZalo ? { sameAs: [SITE.zaloOaUrl] } : {}),
  };
  const product = {
    "@type": "Product",
    name: "Bộ trải nghiệm GlucoScent",
    description: SITE.description,
    brand: { "@id": `${SITE.url}/#organization` },
    image: `${SITE.url}/media/san-pham-v2.webp`,
    offers: {
      "@type": "Offer",
      price: SITE.pricePerTablet,
      priceCurrency: "VND",
      availability: "https://schema.org/PreOrder",
      url: `${SITE.url}/hoi-dap-dang-ky#dang-ky`,
    },
  };
  const video = {
    "@type": "VideoObject",
    name: "Hướng dẫn sử dụng GlucoScent",
    description: CHAPTERS.map((c) => `${c.title}: ${c.text}`).join(" "),
    thumbnailUrl: `${SITE.url}${GUIDE_VIDEO.poster}`,
    contentUrl: `${SITE.url}${GUIDE_VIDEO.mp4}`,
    uploadDate: GUIDE_VIDEO.published,
    duration: `PT${Math.floor(GUIDE_VIDEO.seconds)}S`,
    publisher: { "@id": `${SITE.url}/#organization` },
  };
  return <JsonLdScript data={{ "@context": "https://schema.org", "@graph": [organization, product, video] }} />;
}

const plain = (md: string) => md.replace(/\*\*/g, "").replace(/^- /gm, "• ");

export function FaqJsonLd() {
  return (
    <JsonLdScript
      data={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: KNOWLEDGE.filter((k) => k.faq).map((k) => ({
          "@type": "Question",
          name: k.question,
          acceptedAnswer: { "@type": "Answer", text: plain(k.answer) },
        })),
      }}
    />
  );
}
