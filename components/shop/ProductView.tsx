"use client";

import { categoryHref } from "@/lib/seo-content";
import Image from "next/image";
import Link from "@/components/ui/LangLink";
import { AnimatePresence, motion, useInView, useMotionValueEvent, useScroll } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Check, Clock, Heart, ImagePlus, Minus, Plus, Ruler, ShieldCheck, Truck } from "lucide-react";
import clsx from "clsx";
import { useSite } from "@/components/providers";
import { useCart, useHydrated, useUI, useWishlist } from "@/lib/store";
import { money, tx } from "@/lib/i18n";
import type { Category, Product } from "@/lib/types";
import { EASE, Reveal } from "@/components/ui/motion";
import { ArrowLink } from "@/components/ui/buttons";
import { ProductCard } from "./ProductCard";
import { AnimatedPrice, Configurator, Installments, fabricStyle, type Config } from "./Configurator";
import { AskPriceButton, useShowPrices } from "./AskPrice";
import { configPrice, defaultConfig, describeConfig, isUpholstered, materialsFor, photoFor, photographedColours } from "@/lib/configurator";
import { BackButton } from "@/components/ui/BackButton";

export function ProductView({ product: p, related, category, rooms = [], colour }: { product: Product; related: Product[]; category?: Category; rooms?: { image: string; title: string; x: number; y: number }[]; colour?: string }) {
  const { t, lang, settings } = useSite();
  const cat = settings.materials;
  const add = useCart((s) => s.add);
  const showPrices = useShowPrices();
  const setCart = useUI((s) => s.setCart);
  const wish = useWishlist();
  const hydrated = useHydrated();
  const [img, setImg] = useState(0);
  const [cfg, setCfg] = useState<Config>(() => {
    // Arriving from a shop card's colour dot opens the piece in that colour.
    const start = defaultConfig(p, cat);
    const m = colour && materialsFor(p, cat).find((x) => x.colours.some((c) => c.id === colour));
    return m ? { ...start, material: m.id, colour: colour! } : start;
  });
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [open, setOpen] = useState<string | null>("details");
  const buyRef = useRef<HTMLDivElement>(null);
  const buyVisible = useInView(buyRef);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 500));

  const price = configPrice(p, cfg, cat).total;
  const cfgLabel = describeConfig(p, cfg, lang, cat);
  const mat = materialsFor(p, cat).find((m) => m.id === cfg.material);
  const swatch = mat?.colours.find((c) => c.id === cfg.colour);
  // The studio shot follows the chosen colour when we have a photo of it.
  const colourPhoto = photoFor(p, swatch?.id);
  const hero = colourPhoto ?? p.images[0];
  const shownSwatch = !colourPhoto && p.photoColour ? materialsFor(p, cat).flatMap((m) => m.colours).find((c) => c.id === p.photoColour) : undefined;
  // Gallery: studio shot, then the piece in real rooms, then the original workshop photos.
  const gallery = [hero, ...rooms.map((r) => r.image), ...p.images.slice(1)];
  const mobileRail = useRef<HTMLDivElement>(null);
  // Picking a colour brings the studio shot back into view.
  useEffect(() => {
    setImg(0);
    mobileRail.current?.scrollTo({ left: 0, behavior: "smooth" });
  }, [hero]);
  // Fetch the other colour photos in the background so switching is instant.
  useEffect(() => {
    const urls = Object.values(p.colourImages ?? {});
    const t = setTimeout(() => urls.forEach((u) => (new window.Image().src = u)), 1200);
    return () => clearTimeout(t);
  }, [p.colourImages]);
  const roomTitle = (src: string) => rooms.find((r) => r.image === src)?.title;
  // Square crops of wide room photos centre on this piece, not the middle of the room.
  const focus = (src: string) => {
    const r = rooms.find((r) => r.image === src);
    return r ? { objectPosition: `${r.x}% ${r.y}%` } : undefined;
  };
  // Estimated delivery date, computed on the client to avoid hydration drift.
  const [deliverBy, setDeliverBy] = useState<string | null>(null);
  useEffect(() => {
    const d = new Date(Date.now() + (p.leadTimeDays + 2) * 864e5);
    setDeliverBy(d.toLocaleDateString(lang === "ar" ? "ar-AE" : "en-GB", { weekday: "short", day: "numeric", month: "short" }));
  }, [p.leadTimeDays, lang]);
  const liked = hydrated && wish.ids.includes(p.id);
  const lowStock = !p.priceOnRequest && p.stock > 0 && p.stock <= 3;
  const quoteHref = `/quote?service=custom&product=${encodeURIComponent(p.name.en)}`;
  const studio = (src: string) => src.includes("/products-v2/");

  const onAdd = () => {
    add({ productId: p.id, slug: p.slug, name: p.name, image: hero, price, finish: describeConfig(p, cfg, "en", cat), size: p.sizes[cfg.size], material: cfg.material, colour: cfg.colour }, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
    setTimeout(() => setCart(true), 350);
  };

  // Until official prices are set, the button asks on WhatsApp for this exact configuration.
  const askItem = { name: tx(p.name, "en"), options: [describeConfig(p, cfg, "en", cat), p.sizes[cfg.size]].filter(Boolean).join(" · "), slug: p.slug };

  const BuyButton = ({ compact = false }: { compact?: boolean }) =>
    p.priceOnRequest ? (
      <Link href={quoteHref} className={clsx("flex items-center justify-center rounded-full bg-ink font-medium text-white transition hover:bg-ink-2", compact ? "h-11 px-6 text-[0.88rem]" : "h-[52px] w-full text-[0.95rem]")}>
        {t("shop.request")}
      </Link>
    ) : (
      <button onClick={onAdd} className={clsx("flex items-center justify-center gap-2 rounded-full font-medium text-white transition", added ? "bg-ink-2" : "bg-ink hover:bg-ink-2", compact ? "h-11 px-6 text-[0.88rem]" : "h-[52px] w-full text-[0.95rem]")}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={String(added)} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} className="flex items-center gap-2 whitespace-nowrap">
            {added && <Check className="h-4 w-4" />}
            {added ? (
              t("shop.added")
            ) : (
              <>
                {t("shop.add")}
                {!compact && showPrices && <span className="hidden sm:inline"> · {money(price * qty, lang)}</span>}
              </>
            )}
          </motion.span>
        </AnimatePresence>
      </button>
    );

  const specs = [
    { id: "details", title: t("shop.details"), body: tx(p.description, lang) },
    { id: "materials", title: t("shop.materials"), body: tx(p.materials, lang) },
    { id: "dimensions", title: t("shop.dimensions"), body: lang === "ar" ? p.dimensions.replace(/\bcm\b/g, "سم") : p.dimensions },
    { id: "delivery", title: t("shop.delivery"), body: t("shop.deliveryD") },
  ];

  return (
    <>
      <section className="mx-auto max-w-[1440px] px-5 pb-12 pt-0 md:px-10 md:pb-16 md:pt-8">
        <div className="-mx-5 flex h-11 items-center px-5 md:hidden">
          <BackButton fallback={p.category === "commercial" ? "/business#pieces" : "/shop"} />
        </div>
        <nav className="mb-6 hidden items-center gap-2 text-[0.82rem] text-muted md:flex">
          <BackButton fallback={p.category === "commercial" ? "/business#pieces" : "/shop"} className="me-3 border-e border-line pe-4" />
          {p.category === "commercial" ? (
            <Link href="/business#pieces" className="hover:text-ink">{lang === "ar" ? "للأعمال" : "For business"}</Link>
          ) : (
            <Link href="/shop" className="hover:text-ink">{t("nav.shop")}</Link>
          )}
          <span>/</span>
          {category && p.category !== "commercial" && (
            <>
              <Link href={categoryHref(category.slug)} className="hover:text-ink">{tx(category.name, lang)}</Link>
              <span>/</span>
            </>
          )}
          <span className="truncate text-ink">{tx(p.name, lang)}</span>
        </nav>

        <div className="grid gap-6 md:gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Gallery */}
          <div className="min-w-0 lg:col-span-7">
            {/* Phones: full-bleed, swipe between photos */}
            <div className="-mx-5 md:hidden">
              <div
                ref={mobileRail}
                className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
                onScroll={(e) => {
                  const el = e.currentTarget;
                  setImg(Math.round(Math.abs(el.scrollLeft) / el.clientWidth));
                }}
              >
                {gallery.map((src, i) => (
                  <div key={src} className="relative aspect-square w-full shrink-0 snap-center bg-plate">
                    <Image src={src} alt={tx(p.name, lang)} fill priority={i === 0} sizes="100vw" className={studio(src) ? "object-contain" : "object-cover"} style={focus(src)} />
                    {!studio(src) && (
                      <span className="absolute start-4 top-4 bg-white/90 px-2.5 py-1 text-[0.7rem]">
                        {roomTitle(src) ? `${lang === "ar" ? "في الغرفة" : "In the room"} · ${roomTitle(src)}` : lang === "ar" ? "في غرفة" : "In a room"}
                      </span>
                    )}
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between px-5">
                {!p.priceOnRequest && swatch ? (
                  <span className="flex min-w-0 items-center gap-2 text-[0.8rem] text-ink/80">
                    <span className="h-5 w-5 shrink-0 rounded-full ring-1 ring-black/10" style={fabricStyle(swatch.hex, !isUpholstered(p))} />
                    <span className="truncate">
                      {cfgLabel}
                      {shownSwatch && <span className="text-muted"> · {lang === "ar" ? `الصورة: ${shownSwatch.name.ar}` : `photo: ${shownSwatch.name.en}`}</span>}
                    </span>
                  </span>
                ) : (
                  <span />
                )}
                {gallery.length > 1 && (
                  <span className="flex shrink-0 gap-1.5">
                    {gallery.map((_, i) => (
                      <span key={i} className={clsx("h-1 rounded-full transition-all", img === i ? "w-6 bg-ink" : "w-1.5 bg-line")} />
                    ))}
                  </span>
                )}
              </div>
            </div>

            <div className="hidden gap-3 md:flex lg:sticky lg:top-24">
              {gallery.length > 1 && (
                <div className="no-scrollbar hidden max-h-[680px] w-20 shrink-0 flex-col gap-2 overflow-y-auto md:flex">
                  {gallery.map((src, i) => (
                    <button key={src} onClick={() => setImg(i)} className={clsx("relative aspect-square w-20 overflow-hidden bg-plate transition", img === i ? "ring-1 ring-ink" : "opacity-60 hover:opacity-100")}>
                      <Image src={src} alt="" fill sizes="80px" className={studio(src) ? "object-contain" : "object-cover"} style={focus(src)} />
                    </button>
                  ))}
                </div>
              )}
              <div className="relative min-w-0 flex-1">
                <div
                  className="relative aspect-square cursor-zoom-in overflow-hidden bg-plate"
                  onPointerMove={(e) => {
                    if (e.pointerType !== "mouse") return;
                    const r = e.currentTarget.getBoundingClientRect();
                    setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
                  }}
                  onPointerLeave={() => setZoom(null)}
                >
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.div key={gallery[img]} className="absolute inset-0" initial={{ opacity: 0, scale: 1.03 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: EASE }}>
                      <Image
                        src={gallery[img]}
                        alt={tx(p.name, lang)}
                        fill
                        priority
                        sizes="(min-width:1024px) 55vw, 100vw"
                        className={clsx("transition-transform duration-300", studio(gallery[img]) ? "object-contain" : "object-cover")}
                        style={{ ...focus(gallery[img]), ...(zoom ? { transform: "scale(1.9)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : {}) }}
                      />
                    </motion.div>
                  </AnimatePresence>
                  {img > 0 && !studio(gallery[img]) && (
                    <span className="absolute start-4 top-4 bg-white/90 px-2.5 py-1 text-[0.72rem]">
                      {roomTitle(gallery[img]) ? `${lang === "ar" ? "في الغرفة" : "In the room"} · ${roomTitle(gallery[img])}` : lang === "ar" ? "في غرفة" : "In a room"}
                    </span>
                  )}
                  {/* Your chosen finish, as a fabric chip */}
                  {!p.priceOnRequest && swatch && studio(gallery[img]) && (
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={cfgLabel}
                        initial={{ opacity: 0, y: 10, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.45, ease: EASE }}
                        className="pointer-events-none absolute bottom-4 start-4 flex items-center gap-3 bg-white/95 py-2 pe-4 ps-2 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.25)] backdrop-blur"
                      >
                        <span className="h-10 w-10 rounded-full ring-1 ring-black/10" style={fabricStyle(swatch.hex, !isUpholstered(p))} />
                        <span>
                          <span className="block text-[0.68rem] uppercase tracking-[0.14em] text-muted">{lang === "ar" ? "اختيارك" : "Your finish"}</span>
                          <span className="block text-[0.85rem] font-medium">{cfgLabel}</span>
                          {shownSwatch && (
                            <span className="block text-[0.72rem] text-muted">
                              {lang === "ar" ? `الصورة باللون ${shownSwatch.name.ar} · يُصنع بلونك المختار` : `Photo shows ${shownSwatch.name.en} · made in your choice`}
                            </span>
                          )}
                        </span>
                      </motion.div>
                    </AnimatePresence>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Purchase panel */}
          <div className="lg:col-span-5">
            <Reveal>
              <div className="flex flex-wrap gap-2">
                {p.isNew && <span className="border border-ink/15 px-2 py-0.5 text-[0.72rem]">{t("shop.new")}</span>}
                {p.priceOnRequest && <span className="border border-ink/15 px-2 py-0.5 text-[0.72rem]">{t("shop.madeToOrder")}</span>}
              </div>
              <h1 className="mt-1 font-display text-[clamp(1.19rem,2.04vw,1.77rem)] md:mt-3 font-semibold leading-[1.05] tracking-[-0.025em]">{tx(p.name, lang)}</h1>
              <p className="mt-2 text-[0.88rem] text-muted">{tx(p.materials, lang)}</p>
              <div className="mt-5 flex items-baseline gap-3">
                {!showPrices ? (
                  <span className="text-[1.15rem] font-medium">{lang === "ar" ? "السعر عند الطلب" : "Price on request"}</span>
                ) : p.priceOnRequest ? (
                  <span className="text-[1.3rem] font-medium">{t("shop.onRequest")}</span>
                ) : (
                  <>
                    <AnimatedPrice value={price} className="text-[1.39rem] font-semibold" />
                    {p.salePrice && <span className="text-faint line-through">{money(p.price, lang)}</span>}
                    <span className="text-[0.8rem] text-muted">{t("shop.vatIncl")}</span>
                  </>
                )}
              </div>
              {showPrices && !p.priceOnRequest && <Installments price={price} />}
            </Reveal>

            {!p.priceOnRequest && materialsFor(p, cat).length > 0 && <Configurator product={p} cfg={cfg} setCfg={setCfg} />}

            <div ref={buyRef} className="mt-6 space-y-3 md:mt-8">
              <div className="flex gap-3">
                {!p.priceOnRequest && (
                  <div className="flex h-[52px] items-center rounded-full border border-line">
                    <button className="px-4" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="-"><Minus className="h-4 w-4" /></button>
                    <span className="w-5 text-center text-[0.95rem]">{qty}</span>
                    <button className="px-4" onClick={() => setQty((q) => Math.min(20, q + 1))} aria-label="+"><Plus className="h-4 w-4" /></button>
                  </div>
                )}
                <BuyButton />
                <button onClick={() => wish.toggle(p.id)} className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full border border-line transition hover:border-ink" aria-label="Wishlist">
                  <Heart className={clsx("h-5 w-5 stroke-[1.5]", liked && "fill-ink")} />
                </button>
              </div>
              {!showPrices && !p.priceOnRequest && (
                <AskPriceButton
                  items={[askItem]}
                  label={lang === "ar" ? "اسأل عن سعر هذه القطعة عبر واتساب" : "Ask for this piece's price on WhatsApp"}
                  className="h-[52px] w-full rounded-full border border-line text-[0.92rem] font-medium transition hover:border-ink"
                />
              )}
              {!p.priceOnRequest && (
                <Link href={quoteHref} className="flex h-[52px] items-center justify-center gap-2 rounded-full border border-line text-[0.92rem] font-medium transition hover:border-ink">
                  <Ruler className="h-4 w-4 stroke-[1.5]" /> {t("shop.custom")}
                </Link>
              )}
            </div>

            <ul className="mt-8 space-y-3 text-[0.88rem]">
              <li className="flex items-center gap-3">
                <Clock className="h-[18px] w-[18px] stroke-[1.5]" />
                {p.priceOnRequest ? (
                  t("shop.customD")
                ) : (
                  <span>
                    {t("shop.leadTime", { n: p.leadTimeDays })}
                    {deliverBy && (
                      <span className="text-muted">
                        {" · "}
                        {lang === "ar" ? "يصلك بحلول" : "delivered by"} <span className="font-medium text-ink">{deliverBy}</span>
                      </span>
                    )}
                  </span>
                )}
              </li>
              <li className="flex items-center gap-3">
                <span className={clsx("ms-1.5 me-1.5 h-2 w-2 rounded-full", lowStock ? "bg-brand" : "bg-emerald-500")} />
                {lowStock ? t("shop.lowStock", { n: p.stock }) : p.priceOnRequest ? t("shop.madeInUAE") : t("shop.inStock")}
              </li>
              <li className="flex items-center gap-3"><Truck className="h-[18px] w-[18px] stroke-[1.5]" />{t("shop.deliveryD")}</li>
              <li className="flex items-center gap-3"><ShieldCheck className="h-[18px] w-[18px] stroke-[1.5]" />{t("shop.warranty")}</li>
              <li className="flex items-center gap-3">
                <ImagePlus className="h-[18px] w-[18px] stroke-[1.5]" />
                <span>
                  {t("v2.fromPhotoD")}{" "}
                  <Link href="/upload" className="font-medium underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink">{t("nav.upload")}</Link>
                </span>
              </li>
            </ul>

            <div className="mt-8 border-t border-line">
              {specs.map((a) => (
                <div key={a.id} className="border-b border-line">
                  <button onClick={() => setOpen(open === a.id ? null : a.id)} className="flex w-full items-center justify-between py-5 text-start text-[0.95rem] font-medium" aria-expanded={open === a.id}>
                    {a.title}
                    <Plus className={clsx("h-4 w-4 stroke-[1.5] transition-transform duration-500", open === a.id && "rotate-45")} />
                  </button>
                  <AnimatePresence initial={false}>
                    {open === a.id && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease: EASE }} className="overflow-hidden">
                        <p className="pb-5 font-serif text-[1.08rem] leading-relaxed text-ink-2">{a.body}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Editorial spec sheet */}
      <section className="hidden bg-band py-16 md:block md:py-24">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-5 md:px-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <Reveal><p className="font-serif text-[1.3rem] leading-none text-ink-2 md:text-[1.57rem]">{lang === "ar" ? "صُنع ليدوم" : "Made to last"}</p></Reveal>
            <Reveal delay={0.05}>
              <h2 className="mt-2 font-display text-[clamp(1.22rem,2.04vw,1.7rem)] font-semibold leading-[1.08] tracking-[-0.02em]">{tx(p.name, lang)}</h2>
            </Reveal>
            <Reveal delay={0.1}><p className="mt-5 max-w-xl font-serif text-[1.3rem] leading-relaxed text-ink-2">{tx(p.description, lang)}</p></Reveal>
          </div>
          <dl className="grid content-start gap-x-10 sm:grid-cols-2 lg:col-span-6">
            {[
              [t("shop.dimensions"), lang === "ar" ? p.dimensions.replace(/\bcm\b/g, "سم") : p.dimensions],
              [t("shop.materials"), tx(p.materials, lang)],
              [lang === "ar" ? "الألوان المتوفرة" : "Available in", (photographedColours(p, cat).map((c) => tx(c.name, lang)).join(lang === "ar" ? "، " : ", ") || p.finishes.map((f) => tx(f.name, lang)).join(lang === "ar" ? "، " : ", ")) || "—"],
              [t("shop.size"), p.sizes.join(" · ") || "—"],
              [lang === "ar" ? "مدة التجهيز" : "Lead time", p.priceOnRequest ? t("shop.madeToOrder") : t("shop.leadTime", { n: p.leadTimeDays })],
              [lang === "ar" ? "الضمان" : "Warranty", t("shop.warranty")],
              [lang === "ar" ? "بلد الصنع" : "Made in", lang === "ar" ? "مصنعنا، مجمع دبي للاستثمار 2" : "Our factory, Dubai Investment Park 2"],
              ["SKU", p.sku],
            ].map(([k, v], i) => (
              <Reveal key={k} delay={0.04 * i} className="border-t border-ink/10 py-4">
                <dt className="text-[0.72rem] uppercase tracking-[0.16em] text-muted">{k}</dt>
                <dd className="mt-1.5 text-[0.95rem] leading-snug">{v}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-line py-12 md:py-24">
          <div className="mx-auto max-w-[1440px] px-4 md:px-10">
            <div className="mb-6 flex items-end justify-between gap-4 md:mb-10">
              <h2 className="font-display text-[clamp(1.09rem,1.77vw,1.5rem)] font-semibold tracking-[-0.02em]">{t("shop.related")}</h2>
              <ArrowLink href={categoryHref(p.category)}>{t("common.viewAll")}</ArrowLink>
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-7 md:gap-x-2 md:gap-y-10 lg:grid-cols-4">
              {related.map((r, i) => (
                <Reveal key={r.id} delay={i * 0.06}>
                  <ProductCard product={r} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <AnimatePresence>
        {!buyVisible && scrolled && (
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl"
          >
            <div className="mx-auto flex max-w-[1440px] items-center gap-4 px-5 py-3 md:px-10">
              <div className="relative hidden h-12 w-12 shrink-0 overflow-hidden bg-plate sm:block">
                <Image src={hero} alt="" fill sizes="48px" className="object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[0.9rem] font-medium">{tx(p.name, lang)}</p>
                <p className="text-[0.85rem] text-muted">{!showPrices ? (lang === "ar" ? "السعر عند الطلب" : "Price on request") : p.priceOnRequest ? t("shop.onRequest") : money(price, lang)}</p>
              </div>
              <BuyButton compact />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
