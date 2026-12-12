import type { MetadataRoute } from "next";
import { NAV_LINKS, SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = NAV_LINKS.map((link) => ({
    url: `${SITE.url}${link.href === "/" ? "" : link.href}`,
    changeFrequency: "monthly",
    priority: link.href === "/" ? 1 : 0.8,
  }));
  pages.push({ url: `${SITE.url}/chinh-sach-bao-mat`, changeFrequency: "yearly", priority: 0.3 });
  return pages;
}
