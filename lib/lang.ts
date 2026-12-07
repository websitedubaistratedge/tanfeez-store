import "server-only";
import { cookies, headers } from "next/headers";
import type { Lang } from "./types";

/** `?lang=` in the address wins (set by middleware.ts), then the visitor's saved choice. */
export async function getLang(): Promise<Lang> {
  const forced = (await headers()).get("x-lang");
  if (forced === "ar" || forced === "en") return forced;
  const v = (await cookies()).get("lang")?.value;
  return v === "ar" ? "ar" : "en";
}
