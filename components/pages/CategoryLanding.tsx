"use client";

import Link from "@/components/ui/LangLink";
import { ArrowRight, BadgeCheck, Factory, ImagePlus, SlidersHorizontal, Truck, Wallet } from "lucide-react";
import { useSite } from "@/components/providers";
import { PageHero } from "@/components/site/PageHero";
import { Reveal, SplitLines } from "@/components/ui/motion";
import { ArrowLink } from "@/components/ui/buttons";
import { ProductCard } from "@/components/shop/ProductCard";
import { FaqList } from "@/components/seo/FaqList";
import type { CategoryPage, Pair } from "@/lib/seo-content";
import type { Product } from "@/lib/types";
import { EMIRATES, emirateName } from "@/lib/i18n";

const COPY = {
  en: {
    shop: "Shop",
    pieces: (n: number) => `${n} ${n === 1 ? "piece" : "pieces"}, made to order`,
    filter: "Filter & sort",
    madeTitle: "Made in our Dubai factory",
    facts: [
      ["Made in Dubai", "In our own factory in Dubai Investment Park 2."],
      ["Delivered & installed", "By our team in all seven emirates."],
      ["Free over AED {n}", "Delivery and installation included."],
      ["Pay in 4 or 3", "Interest-free with Tabby or Tamara."],
    ],
    photoEyebrow: "Saw one you love elsewhere?",
    photoTitle: "Send us the photo. We make it.",
    photoSub: "Upload a picture from Pinterest, Instagram or a hotel lobby. We reply with what we can make, the size and the price, usually within the hour.",
    photoCta: "Upload a photo",
    faqTitle: "Good to know",
    more: "More furniture made in Dubai",
    deliveryTitle: "Delivery and installation by emirate",
    free: "Free over AED {n}",
    projectsTitle: "The same factory, for these brands",
    allProjects: "All projects",
  },
  ar: {
    shop: "المتجر",
    pieces: (n: number) => `${n} ${n === 1 ? "قطعة" : n <= 10 ? "قطع" : "قطعة"} تُصنع حسب الطلب`,
    filter: "الفلترة والترتيب",
    madeTitle: "مصنوع في مصنعنا في دبي",
    facts: [
      ["صُنع في دبي", "في مصنعنا في مجمع دبي للاستثمار 2."],
      ["توصيل وتركيب", "بفريقنا في الإمارات السبع."],
      ["مجاناً فوق {n} درهم", "التوصيل والتركيب مشمولان."],
      ["قسّطها على 4 أو 3", "بدون فوائد مع تابي أو تمارا."],
    ],
    photoEyebrow: "أعجبتك قطعة في مكان آخر؟",
    photoTitle: "أرسل لنا الصورة. ونحن نصنعها.",
    photoSub: "ارفع صورة من بنترست أو إنستغرام أو ردهة فندق. نرد عليك بما يمكننا صنعه والمقاس والسعر، عادةً خلال ساعة.",
    photoCta: "ارفع صورة",
    faqTitle: "معلومات مفيدة",
    more: "المزيد من الأثاث المصنوع في دبي",
    deliveryTitle: "التوصيل والتركيب حسب الإمارة",
    free: "مجاناً فوق {n} درهم",
    projectsTitle: "المصنع نفسه نفّذ لهذه العلامات",
    allProjects: "كل المشاريع",
  },
} as const;

const ICONS = [Factory, Truck, BadgeCheck, Wallet];

type ProjectLink = { slug: string; client: string; title: Pair; location: Pair };

export function CategoryLanding({ page, products, others, projects }: { page: CategoryPage; products: Product[]; others: { slug: string; name: Pair }[]; projects: ProjectLink[] }) {
  const { lang, settings } = useSite();
  const c = COPY[lang];
  const free = (settings.freeDeliveryOver || 5000).toLocaleString("en-US");
  return (
    <>
      <PageHero eyebrow={page.name[lang]} title={page.h1[lang].split(/(?<=:)\s+/)} sub={page.description[lang]} back={{ href: "/shop", label: c.shop }} />

      <section className="pb-16 pt-10 md:pb-24 md:pt-14">
        <div className="mx-auto max-w-[1440px] px-5 md:px-10">
          <div className="mb-8 flex items-center justify-between gap-6 border-b border-line pb-5">
            <p className="text-[0.95rem] text-muted">{c.pieces(products.length)}</p>
            <Link
              href={`/shop?c=${page.category}`}
              className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-[0.9rem] font-medium transition-colors hover:border-ink"
            >
              <SlidersHorizontal className="h-4 w-4 stroke-[1.5]" />
              {c.filter}
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">
            {products.map((p, i) => (
              <ProductCard key={p.id} product={p} priority={i < 4} sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw" />
            ))}
          </div>
        </div>
      </section>

      {/* What it is and how it's made: the words search engines and AI assistants quote. */}
      <section className="border-t border-line bg-plate py-14 md:py-24">
        <div className="mx-auto grid max-w-[1100px] gap-10 px-5 md:px-10 lg:grid-cols-[1fr_2fr]">
          <h2 className="font-display text-[clamp(1.4rem,2.5vw,2.1rem)] leading-tight tracking-[-0.025em]">
            <SplitLines lines={[c.madeTitle]} />
          </h2>
          <div>
            <Reveal>
              <p className="font-serif text-[1.2rem] leading-relaxed text-ink-2 md:text-[1.3rem]">{page.intro[lang]}</p>
            </Reveal>
            <ul className="mt-10 grid gap-6 sm:grid-cols-2">
              {c.facts.map(([title, sub], i) => {
                const Icon = ICONS[i];
                return (
                  <li key={title} className="flex gap-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white">
                      <Icon className="h-[18px] w-[18px] stroke-[1.5]" />
                    </span>
                    <span>
                      <span className="block font-medium">{title.replace("{n}", free)}</span>
                      <span className="block text-[0.92rem] text-muted">{sub}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
            {/* Delivery fee for each emirate, as charged at checkout. */}
            <div className="mt-10 border-t border-ink/10 pt-6">
              <h3 className="text-[0.95rem] font-medium">{c.deliveryTitle}</h3>
              <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 text-[0.92rem] text-muted sm:grid-cols-3">
                {EMIRATES.filter((e) => settings.deliveryFees?.[e] != null).map((e) => (
                  <li key={e} className="flex justify-between gap-3">
                    <span>{emirateName(e, lang)}</span>
                    <span className="tabular-nums text-ink">{lang === "ar" ? `${settings.deliveryFees[e]} درهم` : `AED ${settings.deliveryFees[e]}`}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[0.92rem]">{c.free.replace("{n}", free)}</p>
            </div>
          </div>
        </div>
      </section>

      {projects.length > 0 && (
        <section className="pt-14 md:pt-24">
          <div className="mx-auto max-w-[1100px] px-5 md:px-10">
            <div className="flex items-end justify-between gap-6">
              <h2 className="font-display text-[clamp(1.22rem,2.18vw,1.77rem)] tracking-[-0.02em]">{c.projectsTitle}</h2>
              <ArrowLink href="/projects" className="hidden shrink-0 sm:inline-flex">{c.allProjects}</ArrowLink>
            </div>
            <ul className="mt-6 grid border-t border-line sm:grid-cols-2">
              {projects.map((p) => (
                <li key={p.slug} className="border-b border-line">
                  <Link href={`/projects/${p.slug}`} className="group flex items-center justify-between gap-4 py-4 sm:pe-6">
                    <span>
                      <span className="block font-medium">{p.client}</span>
                      <span className="block text-[0.9rem] text-muted">{(lang === "ar" && p.title.ar) || p.title.en} · {(lang === "ar" && p.location.ar) || p.location.en}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 stroke-[1.5] transition-transform duration-500 group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="py-14 md:py-24">
        <div className="mx-auto max-w-[1440px] px-5 md:px-10">
          <Link href="/upload" className="group grid items-center gap-6 rounded-[28px] bg-band px-6 py-10 md:grid-cols-[auto_1fr_auto] md:gap-10 md:px-12 md:py-14">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-white">
              <ImagePlus className="h-6 w-6 stroke-[1.4]" />
            </span>
            <span>
              <span className="block font-serif text-[1.3rem] leading-none text-ink-2">{c.photoEyebrow}</span>
              <span className="mt-2 block font-display text-[clamp(1.3rem,2.3vw,1.9rem)] leading-tight tracking-[-0.025em]">{c.photoTitle}</span>
              <span className="mt-3 block max-w-xl text-[0.98rem] leading-relaxed text-muted">{c.photoSub}</span>
            </span>
            <span className="inline-flex items-center gap-3 justify-self-start rounded-full bg-ink py-2 pe-2 ps-6 text-[0.95rem] font-medium text-white md:justify-self-end">
              {c.photoCta}
              <span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-ink transition-transform duration-500 group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
                <ArrowRight className="h-4 w-4 stroke-[1.8] rtl:-scale-x-100" />
              </span>
            </span>
          </Link>
        </div>
      </section>

      <FaqList title={c.faqTitle} faq={page.faq} lang={lang} />

      {others.length > 0 && (
        <section className="border-t border-line py-12 md:py-20">
          <div className="mx-auto max-w-[1100px] px-5 md:px-10">
            <h2 className="font-display text-[clamp(1.22rem,2.18vw,1.77rem)] tracking-[-0.02em]">{c.more}</h2>
            <ul className="mt-8 flex flex-wrap gap-x-10 gap-y-5">
              {others.map((o) => (
                <li key={o.slug}>
                  <ArrowLink href={`/furniture/${o.slug}`}>{o.name[lang]}</ArrowLink>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
