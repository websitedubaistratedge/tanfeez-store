import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getActiveProducts, getCategories, getLooks, isBusinessProduct } from "@/lib/data";
import { ProductView } from "@/components/shop/ProductView";
import { roomsFor } from "@/lib/looks";
import { getLang } from "@/lib/lang";
import { readDB } from "@/lib/db";
import { pageMeta } from "@/lib/seo";
import { breadcrumbs, productSchema } from "@/lib/schema";
import { categoryHref, landingFor } from "@/lib/seo-content";
import { JsonLd } from "@/components/seo/JsonLd";

type Props = { params: Promise<{ slug: string }>; searchParams?: Promise<{ colour?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = (await getActiveProducts()).find((x) => x.slug === slug);
  if (!p) return {};
  const landing = landingFor(p.category);
  const kind = landing ? landing.name : { en: "Furniture", ar: "أثاث" };
  return pageMeta({
    path: `/shop/${p.slug}`,
    title: { en: `${p.name.en}, Made in Dubai`, ar: `${p.name.ar || p.name.en} من مصنعنا في دبي` },
    description: {
      en: `${p.description.en} Made to order in our Dubai factory, delivered and installed across the UAE.`,
      ar: `${p.description.ar || p.description.en} تصنيع حسب الطلب في مصنعنا في دبي، مع التوصيل والتركيب في جميع الإمارات.`,
    },
    image: p.images[0],
    type: "website",
  }).then((m) => ({ ...m, keywords: [p.name.en, kind.en, `${kind.en} Dubai`, "custom furniture UAE", "made in Dubai"] }));
}

export default async function ProductPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const colour = (await searchParams)?.colour;
  const [products, categories, lang, looks] = await Promise.all([getActiveProducts(), getCategories(), getLang(), getLooks()]);
  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();
  // Suggestions stay on the same side: home pieces for home customers, retail pieces for business.
  const pool = products.filter((p) => isBusinessProduct(p) === isBusinessProduct(product));
  const related = pool.filter((p) => p.category === product.category && p.id !== product.id).concat(pool.filter((p) => p.featured && p.category !== product.category)).slice(0, 4);
  const category = categories.find((c) => c.slug === product.category);
  const { settings } = await readDB();
  const ar = lang === "ar";
  const name = (ar && product.name.ar) || product.name.en;
  const catName = category ? (ar && category.name.ar) || category.name.en : undefined;
  return (
    <>
      <JsonLd
        data={[
          productSchema(product, {
            lang,
            category: catName,
            showPrices: settings.showPrices === true,
            freeOver: settings.freeDeliveryOver,
            dubaiFee: settings.deliveryFees?.Dubai,
          }),
          breadcrumbs(
            [
              { name: ar ? "الرئيسية" : "Home", path: "/" },
              ...(category && catName ? [{ name: catName, path: categoryHref(category.slug) }] : [{ name: ar ? "المتجر" : "Shop", path: "/shop" }]),
              { name, path: `/shop/${product.slug}` },
            ],
            lang
          ),
        ]}
      />
      <ProductView product={product} related={related} category={category} rooms={roomsFor(product.id, looks, lang)} colour={colour} />
    </>
  );
}
