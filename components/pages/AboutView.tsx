"use client";

import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { useSite } from "@/components/providers";
import { PageHero } from "@/components/site/PageHero";
import { EASE, Reveal, SplitLines } from "@/components/ui/motion";
import { HelpCTA, Heritage } from "@/components/home/Home";
import { emirateName } from "@/lib/i18n";

const PLACES = [
  { e: "Ras Al Khaimah", x: 79, y: 14 },
  { e: "Umm Al Quwain", x: 70, y: 24 },
  { e: "Ajman", x: 66, y: 30 },
  { e: "Sharjah", x: 63, y: 35 },
  { e: "Fujairah", x: 90, y: 34 },
  { e: "Dubai", x: 55, y: 42, hq: true },
  { e: "Abu Dhabi", x: 28, y: 66 },
];

export function AboutView({ projectCount }: { projectCount: number }) {
  const { t, lang, settings } = useSite();
  const hq = PLACES.find((p) => p.hq)!;
  const pillars = ["mission", "vision", "goal", "objectives"] as const;

  return (
    <>
      <PageHero eyebrow={t("about.meaning")} title={[t("about.title")]} sub={t("about.sub")} />

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-[1440px] px-5 md:grid-cols-2 md:px-10">
          {pillars.map((k, i) => (
            <Reveal key={k} delay={(i % 2) * 0.08} className="border-b border-line py-10 md:py-14 md:odd:border-e md:odd:pe-12 md:even:ps-12">
              <p className="font-serif text-[1.39rem] leading-none text-ink-2">{t(`about.${k}`)}</p>
              <p className="mt-4 max-w-lg font-display text-[1.3rem] font-medium leading-snug tracking-tight md:text-[1.3rem]">{t(`about.${k}D`)}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-5 md:px-10 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-[clamp(1.22rem,2.18vw,1.77rem)] font-semibold tracking-[-0.02em]">
              <SplitLines lines={[t("about.coverage")]} />
            </h2>
            <Reveal delay={0.1}><p className="mt-4 max-w-md font-serif text-[1.2rem] leading-relaxed text-ink-2">{t("about.coverageD")}</p></Reveal>
            <Reveal delay={0.2} className="mt-8 flex items-start gap-3 border-t border-line pt-6">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 stroke-[1.5]" />
              <div>
                <p className="font-medium">{t("about.hq")}</p>
                <p className="text-muted">{settings.address}</p>
              </div>
            </Reveal>
          </div>
          <Reveal>
            <div className="relative aspect-square overflow-hidden bg-band">
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
                {PLACES.filter((p) => !p.hq).map((p, i) => (
                  <motion.path
                    key={p.e}
                    d={`M${hq.x} ${hq.y} Q${(p.x + hq.x) / 2} ${Math.min(p.y, hq.y) - 12} ${p.x} ${p.y}`}
                    fill="none"
                    stroke="#1a1a1a"
                    strokeOpacity={0.35}
                    strokeWidth={0.25}
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.4, delay: 0.3 + i * 0.12, ease: EASE }}
                  />
                ))}
              </svg>
              {PLACES.map((p, i) => (
                <motion.div key={p.e} className="absolute" style={{ left: `${p.x}%`, top: `${p.y}%` }} initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.1, type: "spring" }}>
                  <span className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full ${p.hq ? "h-3.5 w-3.5 bg-brand ring-4 ring-brand/25" : "h-2 w-2 bg-ink"}`} />
                  <span className={`absolute whitespace-nowrap text-[11px] md:text-xs ${p.hq ? "font-semibold" : "text-ink/70"} ${p.x > 75 ? "right-3" : "left-3"} -translate-y-1/2`}>{emirateName(p.e, lang)}</span>
                </motion.div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <AtAGlance />
      <Heritage projectCount={projectCount} />
      <HelpCTA />
    </>
  );
}

/** Plain facts in one place: what people (and AI assistants) look for when they compare makers. */
const FACTS = {
  en: {
    title: "TANFEEZ at a glance",
    rows: [
      ["Company", "TANFEEZ Aamal Technical Contracting LLC, founded in Dubai in 2021"],
      ["What we make", "Sofas, armchairs, beds, TV and media walls, fitted wardrobes, kitchens, tables, vanities, stairs, doors and joinery, plus turnkey fit-out for shops, restaurants, hotels and offices"],
      ["Where", "Our own factory in Dubai Investment Park 2, Dubai"],
      ["Lead time", "Shown on every piece. Most sofas, beds and tables take 7–21 days; wardrobes and TV walls built to your measurements take 3–5 weeks after measuring"],
      ["Delivery", "Delivered and installed by our own team in all seven emirates, free over AED {free}"],
      ["Payment", "Cash on delivery, bank transfer, or interest-free with Tabby (4 payments) or Tamara (3)"],
      ["Warranty", "5 years on upholstered frames, 12 months on other manufacturing defects"],
      ["Clients", "Galeries Lafayette, VOX Cinemas, Harvey Nichols, Corneliani and more"],
    ],
  },
  ar: {
    title: "تنفيذ في سطور",
    rows: [
      ["الشركة", "تنفيذ أعمال للمقاولات الفنية ذ.م.م، تأسست في دبي عام 2021"],
      ["ما نصنعه", "الكنب والكراسي والأسرّة وجدران التلفزيون والخزائن المدمجة والمطابخ والطاولات والتسريحات والسلالم والأبواب والنجارة، إلى جانب التشطيبات المتكاملة للمحلات والمطاعم والفنادق والمكاتب"],
      ["أين", "في مصنعنا في مجمع دبي للاستثمار 2، دبي"],
      ["مدة التنفيذ", "تظهر في صفحة كل قطعة. معظم الكنب والأسرّة والطاولات خلال 7–21 يوماً، والخزائن وجدران التلفزيون المصنوعة بمقاساتك خلال 3–5 أسابيع بعد القياس"],
      ["التوصيل", "يوصله فريقنا ويركّبه في الإمارات السبع، ومجاناً فوق {free} درهم"],
      ["الدفع", "نقداً عند الاستلام أو تحويل بنكي أو بدون فوائد مع تابي (4 دفعات) أو تمارا (3 دفعات)"],
      ["الضمان", "5 سنوات على هياكل الأثاث المنجّد و12 شهراً على عيوب التصنيع الأخرى"],
      ["العملاء", "غاليري لافاييت وفوكس سينما وهارفي نيكولز وكورنلياني وغيرهم"],
    ],
  },
} as const;

function AtAGlance() {
  const { lang, settings } = useSite();
  const f = FACTS[lang];
  const free = (settings.freeDeliveryOver || 5000).toLocaleString("en-US");
  return (
    <section className="border-t border-line py-14 md:py-24">
      <div className="mx-auto grid max-w-[1100px] gap-10 px-5 md:px-10 lg:grid-cols-[1fr_2fr]">
        <h2 className="font-display text-[clamp(1.22rem,2.18vw,1.77rem)] tracking-[-0.02em]">
          <SplitLines lines={[f.title]} />
        </h2>
        <dl className="border-t border-line">
          {f.rows.map(([k, v]) => (
            <div key={k} className="grid gap-1 border-b border-line py-4 sm:grid-cols-[10rem_1fr] sm:gap-6">
              <dt className="text-[0.9rem] text-muted">{k}</dt>
              <dd className="text-[1rem] leading-relaxed">{v.replace("{free}", free)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
