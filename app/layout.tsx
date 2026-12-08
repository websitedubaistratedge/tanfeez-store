import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic, Instrument_Serif, Inter, Inter_Tight, Montserrat } from "next/font/google";
import { getLang } from "@/lib/lang";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const interTight = Inter_Tight({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-inter-tight", display: "swap" });
const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-instrument", display: "swap" });
// Not preloaded: English pages (most visits) never use it; Arabic pages fetch it as they render.
const plexAr = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["300", "400", "500", "600", "700"], variable: "--font-plex-ar", display: "swap", preload: false });
// Montserrat is kept only for the TANFEEZ wordmark, to match the logo lettering.
const montserrat = Montserrat({ subsets: ["latin"], weight: ["800", "900"], variable: "--font-montserrat", display: "swap", preload: false });

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const ar = lang === "ar";
  const google = process.env.GOOGLE_SITE_VERIFICATION;
  const bing = process.env.BING_SITE_VERIFICATION;
  return {
    metadataBase: new URL("https://tanfeez.me"),
    applicationName: "TANFEEZ",
    title: {
      default: ar ? "مصنع أثاث في دبي: تفصيل كنب وغرف نوم وخزائن | تنفيذ" : "Furniture Factory in Dubai: Custom Sofas, Beds & TV Walls | TANFEEZ",
      template: ar ? "%s | تنفيذ TANFEEZ" : "%s | TANFEEZ",
    },
    description: ar
      ? "كنب وأسرّة وجدران تلفزيون وخزائن وطاولات تُصنع حسب الطلب في مصنعنا في دبي. توصيل وتركيب مجاني في الإمارات للطلبات فوق 5,000 درهم."
      : "Sofas, beds, TV walls, wardrobes and tables made to order in our Dubai factory, plus turnkey fit-out across the UAE. Free delivery and installation over AED 5,000.",
    icons: { icon: "/brand/favicon.svg", apple: "/brand/logo-full.png" },
    openGraph: {
      type: "website",
      siteName: "TANFEEZ",
      locale: ar ? "ar_AE" : "en_AE",
      images: [{ url: "/images/lifestyle/hero.jpg", alt: ar ? "أثاث تنفيذ المصنوع في دبي" : "TANFEEZ furniture, made in Dubai" }],
    },
    twitter: { card: "summary_large_image" },
    formatDetection: { telephone: false },
    other: { "geo.region": "AE-DU", "geo.placename": "Dubai" },
    ...(google || bing ? { verification: { ...(google ? { google } : {}), ...(bing ? { other: { "msvalidate.01": bing } } : {}) } } : {}),
  };
}

export const viewport: Viewport = { themeColor: "#ffffff" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html
      lang={lang}
      dir={lang === "ar" ? "rtl" : "ltr"}
      className={`${inter.variable} ${interTight.variable} ${instrument.variable} ${plexAr.variable} ${montserrat.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
