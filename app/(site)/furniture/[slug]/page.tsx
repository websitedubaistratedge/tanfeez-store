import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getHomeProducts, getProjects } from "@/lib/data";
import { getLang } from "@/lib/lang";
import { pageMeta } from "@/lib/seo";
import { breadcrumbs, collectionSchema, faqPage } from "@/lib/schema";
import { CATEGORY_PAGES, categoryPage } from "@/lib/seo-content";
import { JsonLd } from "@/components/seo/JsonLd";
import { CategoryLanding } from "@/components/pages/CategoryLanding";

/**
 * Category landing pages (/furniture/sofas, /furniture/beds…): the pages that should rank for
 * "sofas Dubai", "custom beds UAE" and similar searches. Each one lists the live pieces of its
 * category with a short, factual introduction and its own questions and answers.
 */

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => CATEGORY_PAGES.map((c) => ({ slug: c.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = categoryPage((await params).slug);
  if (!page) return {};
  const products = (await getHomeProducts()).filter((p) => p.category === page.category);
  return pageMeta({ path: `/furniture/${page.slug}`, title: page.title, description: page.description, image: products[0]?.images[0] });
}

export default async function FurniturePage({ params }: Props) {
  const page = categoryPage((await params).slug);
  if (!page) notFound();
  const [all, lang, projects] = await Promise.all([getHomeProducts(), getLang(), getProjects()]);
  const products = all.filter((p) => p.category === page.category).sort((a, b) => Number(b.featured) - Number(a.featured));
  const ar = lang === "ar";
  const path = `/furniture/${page.slug}`;
  // Only link to category pages that have pieces to show.
  const live = new Set(all.map((p) => p.category));
  const others = CATEGORY_PAGES.filter((c) => c.slug !== page.slug && live.has(c.category)).map((c) => ({ slug: c.slug, name: c.name }));
  return (
    <>
      <JsonLd
        data={[
          collectionSchema({ path, lang, name: page.h1[lang], description: page.description[lang], products }),
          breadcrumbs(
            [
              { name: ar ? "الرئيسية" : "Home", path: "/" },
              { name: ar ? "المتجر" : "Shop", path: "/shop" },
              { name: page.name[lang], path },
            ],
            lang
          ),
          faqPage(page.faq, lang, path),
        ]}
      />
      <CategoryLanding
        page={page}
        products={products}
        others={others}
        projects={[...page.projects.map((s) => projects.find((p) => p.slug === s)), ...projects.filter((p) => p.featured)].filter((p, i, l): p is NonNullable<typeof p> => !!p && l.indexOf(p) === i).slice(0, 4).map((p) => ({ slug: p.slug, client: p.client, title: p.title, location: p.location }))}
      />
    </>
  );
}
