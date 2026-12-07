import "server-only";
import { absolute, langPath, SITE, type Pair } from "./seo";
import type { QA } from "./seo-content";
import type { Lang, Product, Project, Settings } from "./types";
import { EMIRATES } from "./i18n";

/**
 * Structured data (schema.org JSON-LD): tells Google, Bing and AI assistants in plain facts who
 * TANFEEZ is, where it is, what it makes and on what terms. Only true, visible information goes in:
 * no ratings or reviews (the shop has none yet), no prices while they're hidden.
 */

export const ORG_ID = `${SITE}/#organization`;
export const STORE_ID = `${SITE}/#store`;
export const WEBSITE_ID = `${SITE}/#website`;

type Node = Record<string, unknown>;
const pick = (p: Pair | { en: string; ar: string } | undefined, lang: Lang) => (p ? p[lang] || p.en : "");

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const ABBR: Record<string, number> = { mon: 0, tue: 1, wed: 2, thu: 3, fri: 4, sat: 5, sun: 6 };

/** "Sat – Thu · 8:00 – 18:00" → opening hours; nothing when the text has another shape. */
export function openingHours(text: string) {
  const d = text.toLowerCase().match(/\b(mon|tue|wed|thu|fri|sat|sun)[a-z]*\.?\s*[–—-]\s*(mon|tue|wed|thu|fri|sat|sun)/);
  const t = text.match(/(\d{1,2})[:.](\d{2})\s*[–—-]\s*(\d{1,2})[:.](\d{2})/);
  if (!d || !t) return undefined;
  const days: string[] = [];
  for (let i = ABBR[d[1]]; days.length < 7; i = (i + 1) % 7) {
    days.push(DAYS[i]);
    if (i === ABBR[d[2]]) break;
  }
  return [{ "@type": "OpeningHoursSpecification", dayOfWeek: days, opens: `${t[1].padStart(2, "0")}:${t[2]}`, closes: `${t[3].padStart(2, "0")}:${t[4]}` }];
}

/** "Khalifa Al Mazrouei Bldg, Warehouse 2, Dubai Investment Park 2, Dubai, UAE" → street + city. */
function postalAddress(full: string) {
  const parts = full.split(",").map((s) => s.trim()).filter(Boolean);
  const tail = parts.filter((p) => /^(dubai|uae|united arab emirates)$/i.test(p));
  const street = parts.filter((p) => !tail.includes(p)).join(", ");
  return { "@type": "PostalAddress", streetAddress: street || full, addressLocality: "Dubai", addressRegion: "Dubai", addressCountry: "AE" };
}

const tel = (s: string) => s.replace(/[^\d+]/g, "");

/** The business itself, on every page: organisation, the Dubai factory-store and the website. */
export function siteGraph(s: Settings, lang: Lang, pay: { tabby: boolean; tamara: boolean; card: boolean }): Node {
  const address = postalAddress(s.address.en);
  const sameAs = [s.instagram && `https://www.instagram.com/${s.instagram.replace(/^@/, "")}`].filter(Boolean);
  const hours = openingHours(s.hours.en);
  const areaServed = EMIRATES.map((e) => ({ "@type": "City", name: e }));
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORG_ID,
        name: "TANFEEZ",
        alternateName: ["تنفيذ", "TANFEEZ Furniture", "Tanfeez Dubai"],
        legalName: "TANFEEZ Aamal Technical Contracting LLC",
        url: SITE,
        logo: { "@type": "ImageObject", url: absolute("/brand/logo-full.png") },
        image: absolute("/images/lifestyle/hero.jpg"),
        description:
          "Dubai furniture maker and fit-out company. Sofas, beds, TV walls, wardrobes, tables and joinery made to order in its own factory in Dubai Investment Park, plus turnkey fit-out for retail, hospitality and homes across the UAE.",
        foundingDate: "2021",
        foundingLocation: { "@type": "Place", name: "Dubai, United Arab Emirates" },
        address,
        email: s.email,
        telephone: tel(s.phone),
        sameAs,
        areaServed,
        knowsAbout: [
          "Custom furniture",
          "Made-to-order sofas",
          "Upholstered beds",
          "TV walls and media units",
          "Fitted wardrobes",
          "Joinery",
          "Interior fit-out",
          "Retail fit-out",
        ],
        contactPoint: [
          { "@type": "ContactPoint", contactType: "customer service", telephone: tel(s.phone), email: s.email, areaServed: "AE", availableLanguage: ["English", "Arabic"] },
          { "@type": "ContactPoint", contactType: "sales", telephone: tel(s.mobile), areaServed: "AE", availableLanguage: ["English", "Arabic"] },
        ],
      },
      {
        "@type": ["FurnitureStore", "HomeAndConstructionBusiness"],
        "@id": STORE_ID,
        name: lang === "ar" ? "تنفيذ TANFEEZ: مصنع أثاث في دبي" : "TANFEEZ: Furniture Factory & Store, Dubai",
        parentOrganization: { "@id": ORG_ID },
        url: SITE,
        image: [absolute("/images/lifestyle/hero.jpg"), absolute("/images/products-v2/sahara-l-sofa.jpg")],
        logo: absolute("/brand/logo-full.png"),
        telephone: tel(s.phone),
        email: s.email,
        address,
        hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address.en)}`,
        ...(hours ? { openingHoursSpecification: hours } : {}),
        areaServed,
        currenciesAccepted: "AED",
        paymentAccepted: ["Cash", "Bank Transfer", pay.card && "Credit Card", pay.tabby && "Tabby", pay.tamara && "Tamara"].filter(Boolean).join(", "),
        sameAs,
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: SITE,
        name: "TANFEEZ",
        alternateName: "تنفيذ",
        inLanguage: ["en-AE", "ar-AE"],
        publisher: { "@id": ORG_ID },
        potentialAction: {
          "@type": "SearchAction",
          target: { "@type": "EntryPoint", urlTemplate: `${SITE}/shop?q={search_term_string}` },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };
}

/** Home › … › page, with the current language's addresses. */
export function breadcrumbs(items: { name: string; path: string }[], lang: Lang): Node {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absolute(langPath(it.path, lang)) })),
  };
}

export function faqPage(faq: QA[], lang: Lang, path: string): Node {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${absolute(langPath(path, lang))}#faq`,
    inLanguage: lang === "ar" ? "ar-AE" : "en-AE",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: pick(f.q, lang), acceptedAnswer: { "@type": "Answer", text: pick(f.a, lang) } })),
  };
}

/** A furniture piece. Offers (price, delivery, returns) only when prices are shown on the site. */
export function productSchema(
  p: Product,
  o: { lang: Lang; category?: string; showPrices: boolean; freeOver: number; dubaiFee?: number }
): Node {
  const url = absolute(langPath(`/shop/${p.slug}`, o.lang));
  const price = p.salePrice || p.price;
  const sellable = o.showPrices && !p.priceOnRequest && price > 0;
  const inStock = p.stock > 0;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: pick(p.name, o.lang),
    description: pick(p.description, o.lang),
    image: p.images.slice(0, 6).map(absolute),
    url,
    sku: p.sku || p.slug,
    brand: { "@type": "Brand", name: "TANFEEZ" },
    manufacturer: { "@id": ORG_ID },
    ...(o.category ? { category: o.category } : {}),
    ...(pick(p.materials, o.lang) ? { material: pick(p.materials, o.lang) } : {}),
    countryOfOrigin: { "@type": "Country", name: "United Arab Emirates" },
    ...(p.dimensions ? { additionalProperty: [{ "@type": "PropertyValue", name: o.lang === "ar" ? "الأبعاد" : "Dimensions", value: p.dimensions }] } : {}),
    ...(sellable
      ? {
          offers: {
            "@type": "Offer",
            url,
            priceCurrency: "AED",
            price: price.toFixed(2),
            availability: inStock ? "https://schema.org/InStock" : "https://schema.org/MadeToOrder",
            itemCondition: "https://schema.org/NewCondition",
            seller: { "@id": ORG_ID },
            shippingDetails: {
              "@type": "OfferShippingDetails",
              shippingDestination: { "@type": "DefinedRegion", addressCountry: "AE" },
              shippingRate: { "@type": "MonetaryAmount", value: price >= o.freeOver ? 0 : (o.dubaiFee ?? 0), currency: "AED" },
              deliveryTime: {
                "@type": "ShippingDeliveryTime",
                handlingTime: { "@type": "QuantitativeValue", minValue: inStock ? 1 : Math.max(1, p.leadTimeDays - 7), maxValue: inStock ? 3 : p.leadTimeDays, unitCode: "DAY" },
                transitTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 2, unitCode: "DAY" },
              },
            },
            hasMerchantReturnPolicy: inStock
              ? {
                  "@type": "MerchantReturnPolicy",
                  applicableCountry: "AE",
                  returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
                  merchantReturnDays: 7,
                  merchantReturnLink: absolute("/returns"),
                }
              : {
                  "@type": "MerchantReturnPolicy",
                  applicableCountry: "AE",
                  returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
                  merchantReturnLink: absolute("/returns"),
                },
          },
        }
      : {}),
  };
}

/** A category landing page: what it is and the pieces it lists. */
export function collectionSchema(o: { path: string; lang: Lang; name: string; description: string; products: Product[] }): Node {
  const url = absolute(langPath(o.path, o.lang));
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#page`,
    url,
    name: o.name,
    description: o.description,
    inLanguage: o.lang === "ar" ? "ar-AE" : "en-AE",
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": STORE_ID },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: o.products.length,
      itemListElement: o.products.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: absolute(langPath(`/shop/${p.slug}`, o.lang)),
        name: pick(p.name, o.lang),
      })),
    },
  };
}

/** What TANFEEZ offers as services (fit-out, furniture production, made from a photo…). */
export function servicesSchema(services: { name: string; description: string; path: string }[], lang: Lang): Node {
  return {
    "@context": "https://schema.org",
    "@graph": services.map((sv) => ({
      "@type": "Service",
      name: sv.name,
      description: sv.description,
      url: absolute(langPath(sv.path, lang)),
      provider: { "@id": ORG_ID },
      areaServed: { "@type": "Country", name: "United Arab Emirates" },
    })),
  };
}

/** A fit-out case study. */
export function projectSchema(p: Project, lang: Lang): Node {
  const url = absolute(langPath(`/projects/${p.slug}`, lang));
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${url}#project`,
    url,
    name: `${p.client}: ${pick(p.title, lang)}`,
    description: pick(p.summary, lang),
    image: p.images.slice(0, 6).map((i) => absolute(i.src)),
    creator: { "@id": ORG_ID },
    locationCreated: { "@type": "Place", name: [pick(p.location, lang), p.emirate].filter(Boolean).join(", ") },
    inLanguage: lang === "ar" ? "ar-AE" : "en-AE",
  };
}
