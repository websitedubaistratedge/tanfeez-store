import "server-only";
import type { Metadata } from "next";
import { getLang } from "./lang";
import type { Lang } from "./types";

/**
 * Search: one place that writes every page's title, description, canonical address and its
 * English / Arabic alternates, so Google indexes both languages as separate pages.
 *
 * The Arabic version of any page is the same address plus `?lang=ar` (middleware.ts renders it in
 * Arabic without a cookie, which is how search engines crawl).
 */

export const SITE = "https://tanfeez.me";

/** An English / Arabic pair. */
export type Pair = { en: string; ar: string };

/** "/shop?c=sofas" → "/shop?c=sofas&lang=ar" for Arabic; English keeps the plain address. */
export function langPath(path: string, lang: Lang) {
  if (lang === "en") return path;
  return `${path}${path.includes("?") ? "&" : "?"}lang=ar`;
}

export const absolute = (path: string) => (/^https?:/.test(path) ? path : `${SITE}${path.startsWith("/") ? "" : "/"}${path}`);

/** Cut a description at a word boundary so search results don't end mid-word. */
export function clip(s: string, max = 158) {
  const t = s.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), max - 20)).replace(/[,;:.\s]+$/, "")}…`;
}

export const DEFAULT_IMAGE = "/images/lifestyle/hero.jpg";

type PageSeo = {
  /** The page's address without the language, e.g. "/furniture/sofas". */
  path: string;
  title: Pair;
  description: Pair;
  /** Share image (relative or absolute). */
  image?: string;
  /** Use the title as written, without " | TANFEEZ". */
  absoluteTitle?: boolean;
  /** Keep out of search results (still followed). */
  noindex?: boolean;
  type?: "website" | "article";
};

export async function pageMeta({ path, title, description, image, absoluteTitle, noindex, type = "website" }: PageSeo): Promise<Metadata> {
  const lang = await getLang();
  const t = title[lang] || title.en;
  const d = clip(description[lang] || description.en);
  const url = langPath(path, lang);
  const brand = lang === "ar" ? "تنفيذ TANFEEZ" : "TANFEEZ";
  const shareTitle = absoluteTitle ? t : `${t} | ${brand}`;
  const img = image ?? DEFAULT_IMAGE;
  return {
    title: absoluteTitle ? { absolute: t } : t,
    description: d,
    // A page kept out of search gets no canonical or alternates: they would send mixed signals.
    ...(noindex
      ? {}
      : { alternates: { canonical: url, languages: { en: path, ar: langPath(path, "ar"), "x-default": path } } }),
    openGraph: {
      type,
      url,
      title: shareTitle,
      description: d,
      siteName: "TANFEEZ",
      locale: lang === "ar" ? "ar_AE" : "en_AE",
      alternateLocale: lang === "ar" ? ["en_AE"] : ["ar_AE"],
      images: [{ url: img, alt: t }],
    },
    twitter: { card: "summary_large_image", title: shareTitle, description: d, images: [img] },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
