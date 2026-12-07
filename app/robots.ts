import type { MetadataRoute } from "next";
import { SITE } from "@/lib/seo";

/**
 * /robots.txt: open to every search engine and AI assistant (ChatGPT, Perplexity, Claude,
 * Gemini, Copilot…), so they can find and recommend TANFEEZ. Only private areas are closed.
 */

const PRIVATE = ["/admin", "/api/", "/checkout", "/account", "/login", "/reset", "/track", "/*?*q=", "/*?*w=1"];
// Customer uploads are private, but product photos served from /api/uploads must stay visible.
const ALLOW = ["/", "/api/uploads/"];

const AI_BOTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Perplexity-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "Google-Extended",
  "Applebot-Extended",
  "Applebot",
  "Bingbot",
  "DuckAssistBot",
  "Meta-ExternalAgent",
  "MistralAI-User",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: ALLOW, disallow: PRIVATE },
      { userAgent: AI_BOTS, allow: ALLOW, disallow: PRIVATE },
    ],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
