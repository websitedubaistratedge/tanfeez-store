import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BUSINESS_CATEGORIES, getHomeCategories, getHomeProducts } from "@/lib/data";
import { ShopView } from "@/components/shop/ShopView";
import { langPath, pageMeta } from "@/lib/seo";
import { getLang } from "@/lib/lang";
import { landingFor } from "@/lib/seo-content";

type Search = { c?: string; q?: string; w?: string };

export async function generateMetadata({ searchParams }: { searchParams: Promise<Search> }): Promise<Metadata> {
  const { c, q, w } = await searchParams;
  const landing = c ? landingFor(c) : undefined;
  const meta = await pageMeta({
    path: "/shop",
    title: { en: "Shop Furniture in Dubai: Sofas, Beds, TV Walls & More", ar: "تسوّق الأثاث في دبي: كنب وأسرّة وجدران تلفزيون والمزيد" },
    description: {
      en: "Shop sofas, beds, TV walls, wardrobes, tables and armchairs made to order in our Dubai factory. Delivered and installed across the UAE, free over AED 5,000.",
      ar: "تسوّق الكنب والأسرّة وجدران التلفزيون والخزائن والطاولات والكراسي المصنوعة حسب الطلب في مصنعنا في دبي، مع التوصيل والتركيب في الإمارات ومجاناً فوق 5,000 درهم.",
    },
    // Searches and the wishlist are for visitors, not for search results.
    noindex: !!q || w === "1",
  });
  // A filtered shop is the same list as its category page: point search engines there.
  if (landing && !q && w !== "1") {
    const page = await pageMeta({ path: `/furniture/${landing.slug}`, title: landing.title, description: landing.description });
    return { ...meta, title: page.title, description: page.description, alternates: page.alternates, openGraph: page.openGraph, twitter: page.twitter };
  }
  return meta;
}

export default async function ShopPage({ searchParams }: { searchParams: Promise<Search> }) {
  const { c, q, w } = await searchParams;
  // Retail and commercial pieces live under For business.
  if (c && BUSINESS_CATEGORIES.has(c)) redirect(langPath("/business#pieces", await getLang()));
  const [products, categories] = await Promise.all([getHomeProducts(), getHomeCategories()]);
  // Category tiles use the first product's (studio) image of that category when available.
  const cats = categories.map((cat) => ({ ...cat, image: products.find((p) => p.category === cat.slug)?.images[0] ?? cat.image }));
  return (
    <ShopView
      key={`${c ?? "all"}|${q ?? ""}`} // a fresh view when the menu changes the category on the same page
      products={products}
      categories={cats}
      initialCategory={c ?? "all"}
      initialQuery={q ?? ""}
      wishlistOnly={w === "1"}
    />
  );
}
