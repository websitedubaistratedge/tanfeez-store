import { NextResponse, type NextRequest } from "next/server";

/**
 * Language in the address: `?lang=ar` (or `?lang=en`) renders that language and remembers it.
 *
 * The site keeps the visitor's language in a cookie, which search engines never send, so on its
 * own Google only ever sees English. Each page's Arabic version lives at the same address plus
 * `?lang=ar`; the sitemap and the hreflang tags point Google at it (see lib/seo.ts).
 */
export function middleware(req: NextRequest) {
  const lang = req.nextUrl.searchParams.get("lang");
  if (lang !== "ar" && lang !== "en") return NextResponse.next();
  const headers = new Headers(req.headers);
  headers.set("x-lang", lang);
  const res = NextResponse.next({ request: { headers } });
  res.cookies.set("lang", lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  return res;
}

export const config = {
  matcher: [{ source: "/((?!api|_next|admin|brand|images|favicon).*)", has: [{ type: "query", key: "lang" }] }],
};
