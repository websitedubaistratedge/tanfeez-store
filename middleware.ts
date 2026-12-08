import { NextResponse, type NextRequest } from "next/server";

/**
 * One language per address. English pages live at plain addresses; the Arabic version of any page
 * is the same address plus `?lang=ar`. Search engines never send cookies, so they see exactly that.
 *
 * - `?lang=ar` / `?lang=en` renders that language (via the x-lang header, read in lib/lang.ts) and
 *   remembers the choice in the `lang` cookie.
 * - A visitor who chose Arabic and opens a plain address is sent to its Arabic address, so a page
 *   is never served in two languages at one URL (and shared links keep their language).
 */
export function middleware(req: NextRequest) {
  const url = req.nextUrl;
  const lang = url.searchParams.get("lang");
  if (lang === "ar" || lang === "en") {
    const headers = new Headers(req.headers);
    headers.set("x-lang", lang);
    const res = NextResponse.next({ request: { headers } });
    if (req.cookies.get("lang")?.value !== lang) res.cookies.set("lang", lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
    return res;
  }
  // Only full page loads: client navigations (RSC), prefetches and server actions keep working as they are.
  const dest = req.headers.get("sec-fetch-dest");
  const pageLoad =
    req.method === "GET" &&
    !url.searchParams.has("_rsc") &&
    !req.headers.has("rsc") &&
    !req.headers.has("next-action") &&
    (dest ? dest === "document" : (req.headers.get("accept") ?? "").includes("text/html"));
  if (pageLoad && req.cookies.get("lang")?.value === "ar") {
    const to = url.clone();
    to.searchParams.set("lang", "ar");
    const res = NextResponse.redirect(to, 307);
    // Depends on this visitor's cookie: never cache it for anyone else (or for search engines).
    res.headers.set("Cache-Control", "private, no-store");
    res.headers.set("Vary", "Cookie");
    return res;
  }
  return NextResponse.next();
}

export const config = {
  // Pages only: not APIs, the admin, build files, images or files such as sitemap.xml and llms.txt.
  matcher: ["/((?!api|admin|_next|brand|images|files|favicon|.*\\.[a-z0-9]{2,5}$).*)"],
};
