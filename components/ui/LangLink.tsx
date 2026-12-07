"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";
import { usePageLang } from "@/components/providers";
import { isPagePath, langPath } from "@/lib/lang-path";

/**
 * next/link that keeps the visitor in their language: on an Arabic page every internal link points
 * at the Arabic address (`?lang=ar`), so search engines can crawl the Arabic site page to page.
 */
export default function Link({ href, ...rest }: ComponentProps<typeof NextLink>) {
  const lang = usePageLang();
  const to = lang === "ar" && typeof href === "string" && isPagePath(href) ? langPath(href, "ar") : href;
  return <NextLink href={to} {...rest} />;
}
