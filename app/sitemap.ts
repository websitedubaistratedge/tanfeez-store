import type { MetadataRoute } from "next";
import { getActiveProducts, getProjects } from "@/lib/data";
import { absolute, langPath } from "@/lib/seo";
import { CATEGORY_PAGES } from "@/lib/seo-content";

/**
 * /sitemap.xml: every page search engines should know about, each in English and in Arabic
 * (`?lang=ar`), with the two linked as alternates and product / project photos listed.
 */

export const dynamic = "force-dynamic";

type Entry = MetadataRoute.Sitemap[number];

function both(path: string, o: { priority: number; changeFrequency: Entry["changeFrequency"]; lastModified?: string; images?: string[] }): Entry[] {
  const languages = { en: absolute(path), ar: absolute(langPath(path, "ar")), "x-default": absolute(path) };
  const base = {
    changeFrequency: o.changeFrequency,
    alternates: { languages },
    ...(o.lastModified ? { lastModified: o.lastModified } : {}),
    ...(o.images?.length ? { images: o.images.slice(0, 10).map(absolute) } : {}),
  };
  return [
    { url: languages.en, priority: o.priority, ...base },
    { url: languages.ar, priority: Math.max(0.1, +(o.priority - 0.1).toFixed(1)), ...base },
  ];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, projects] = await Promise.all([getActiveProducts(), getProjects()]);
  const live = new Set(products.map((p) => p.category));
  const latest = products.map((p) => p.createdAt).sort().at(-1);

  const pages: [string, number, Entry["changeFrequency"]][] = [
    ["/", 1, "weekly"],
    ["/shop", 0.9, "daily"],
    ["/upload", 0.8, "monthly"],
    ["/business", 0.8, "monthly"],
    ["/services", 0.7, "monthly"],
    ["/projects", 0.7, "monthly"],
    ["/inspiration", 0.6, "weekly"],
    ["/quote", 0.6, "yearly"],
    ["/about", 0.6, "yearly"],
    ["/contact", 0.6, "yearly"],
    ["/returns", 0.3, "yearly"],
    ["/terms", 0.2, "yearly"],
    ["/privacy", 0.2, "yearly"],
  ];

  return [
    ...pages.flatMap(([path, priority, changeFrequency]) => both(path, { priority, changeFrequency, lastModified: path === "/shop" || path === "/" ? latest : undefined })),
    ...CATEGORY_PAGES.filter((c) => live.has(c.category)).flatMap((c) => {
      const items = products.filter((p) => p.category === c.category);
      return both(`/furniture/${c.slug}`, {
        priority: 0.9,
        changeFrequency: "weekly",
        lastModified: items.map((p) => p.createdAt).sort().at(-1),
        images: items.map((p) => p.images[0]).filter(Boolean),
      });
    }),
    ...products.flatMap((p) => both(`/shop/${p.slug}`, { priority: 0.7, changeFrequency: "monthly", lastModified: p.createdAt, images: p.images })),
    ...projects.flatMap((p) => both(`/projects/${p.slug}`, { priority: 0.5, changeFrequency: "yearly", images: p.images.map((i) => i.src) })),
  ];
}
