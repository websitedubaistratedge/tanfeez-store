import type { Lang } from "./types";

/**
 * The Arabic version of any page is the same address plus `?lang=ar` (see middleware.ts).
 * "/shop?c=sofas#top" → "/shop?c=sofas&lang=ar#top" in Arabic; English keeps the plain address.
 * Shared by server and browser code.
 */
export function langPath(path: string, lang: Lang) {
  if (lang === "en") return path;
  const hash = path.indexOf("#");
  const base = hash < 0 ? path : path.slice(0, hash);
  const tail = hash < 0 ? "" : path.slice(hash);
  if (/[?&]lang=/.test(base)) return path;
  return `${base}${base.includes("?") ? "&" : "?"}lang=ar${tail}`;
}

/** Internal page addresses that have an Arabic version (not files, APIs, admin or anchors). */
export const isPagePath = (href: string) => /^\/(?!\/)/.test(href) && !/^\/(api|admin|_next|images|brand|files)(\/|$)/.test(href) && !/\.[a-z0-9]{2,5}($|[?#])/i.test(href);
