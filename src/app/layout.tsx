import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AssistantLauncher } from "@/components/layout/AssistantLauncher";
import { Intro } from "@/components/layout/Intro";
import { SiteEffects } from "@/components/layout/SiteEffects";
import { MOTION_BOOT } from "@/lib/motionBoot";
import { SITE } from "@/lib/site";
import "./globals.css";
import "./motion.css";
import "@/components/home/home.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  applicationName: SITE.name,
  title: {
    default: "GlucoScent — Phát hiện sớm, an tâm mỗi ngày",
    template: "%s · GlucoScent",
  },
  description:
    "Viên nén sinh học 2 trong 1 giúp tầm soát sớm dấu hiệu đường trong nước tiểu hoàn toàn thụ động ngay trong sinh hoạt hằng ngày — không lấy máu, không thao tác phức tạp.",
  keywords: ["GlucoScent", "tầm soát tiểu đường", "đường trong nước tiểu", "viên nén bồn cầu", "health-tech Việt Nam"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: SITE.name,
    url: "/",
    title: "GlucoScent — Phát hiện sớm, an tâm mỗi ngày",
    description: SITE.description,
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" data-scroll-behavior="smooth" className={`${jakarta.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_BOOT }} />
      </head>
      <body className="flex min-h-full flex-col">
        <a
          href="#noi-dung"
          className="fixed left-4 top-3 z-[100] -translate-y-24 rounded-full bg-brand print:hidden px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition-transform focus:translate-y-0"
        >
          Bỏ qua tới nội dung chính
        </a>
        <Intro />
        <Navbar />
        <main id="noi-dung" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <Footer />
        <AssistantLauncher />
        <SiteEffects />
      </body>
    </html>
  );
}
