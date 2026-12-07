"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion, useAnimate } from "framer-motion";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { Check, ChevronDown, Clock, Factory, ImagePlus, Link2, Loader2, Plus, X } from "lucide-react";
import clsx from "clsx";
import { useSite } from "@/components/providers";
import { EASE, Reveal, SplitLines } from "@/components/ui/motion";
import { BackButton } from "@/components/ui/BackButton";
import { ArrowLink, CircleArrow } from "@/components/ui/buttons";
import { WhatsAppIcon } from "@/components/ui/icons";
import { TabbyBadge, TamaraBadge } from "@/components/shop/Configurator";
import { ProductCard } from "@/components/shop/ProductCard";
import { EMIRATES, emirateName } from "@/lib/i18n";
import { submitPhoto } from "@/lib/actions";
import { shrinkImages } from "@/lib/resize-image";
import type { Product } from "@/lib/types";

/**
 * "Upload your image": a customer sends a photo of a piece they love (Pinterest, Instagram,
 * a hotel lobby…) and the team replies with what the factory can make, the size and the price.
 * It is the landing page for the "Saw it on Pinterest? We make it." ads.
 */

const MAX = 5;

const PIECES = [
  ["Sofa", "كنبة"],
  ["Armchair", "كرسي"],
  ["Bed", "سرير"],
  ["TV wall", "جدار تلفاز"],
  ["Wardrobe", "خزانة"],
  ["Table", "طاولة"],
  ["Joinery & doors", "نجارة وأبواب"],
  ["Something else", "شيء آخر"],
] as const;

const COPY = {
  en: {
    eyebrow: "Saw it on Pinterest?",
    title: ["Send us the photo.", "We’ll make it."],
    sub: "A sofa from a hotel lobby, a bed from Instagram, a TV wall from a screenshot. Upload the photo and our Dubai factory tells you what we can make, the size and the price, usually within the hour.",
    promises: [
      ["Reply within the hour", "What we can make, the size and the price"],
      ["Made in Dubai", "In our own factory, no shipping wait"],
      ["Easy payment", ""],
    ],
    yourPhoto: "Your photo",
    madeHere: "Made in our factory",
    city: "Dubai",
    weCan: "We can make this",
    weCanD: "Size and price on WhatsApp",
    s1: "Your photo",
    s1d: "A screenshot, a saved pin or a picture you took.",
    drop: "Drop your photo here",
    dropMobile: "Add your photo",
    dropping: "Let go to add it",
    choose: "Choose photos",
    chooseMobile: "Choose from your phone",
    hint: "Screenshots from Pinterest, Instagram or any website work. Up to 5 photos.",
    paste: "Tip: you can also paste a screenshot here",
    main: "Main photo",
    add: "Add",
    remove: "Remove photo",
    count: "{n} of 5 photos",
    linkLabel: "Or paste a link",
    linkPh: "pinterest.com/pin/…",
    s2: "What is it?",
    s2d: "Optional, it helps us reply faster.",
    notes: "Anything to change?",
    notesPh: "e.g. 3 m wide, in a beige fabric, for our majlis",
    s3: "Where do we reply?",
    s3d: "We answer on WhatsApp.",
    name: "Your name",
    phone: "WhatsApp number",
    email: "Email (optional)",
    emirate: "Deliver to",
    send: "Send my photo",
    sending: "Sending…",
    uploading: "Uploading your photos…",
    fine: "Free, with no obligation. We only use your photo to answer you.",
    errors: {
      photo: "Add a photo or paste a link first.",
      contact: "Add your name and a number we can WhatsApp.",
      upload: "Your photo didn’t upload. Please try again, or send it to us on WhatsApp.",
      generic: "Something went wrong. Please try again.",
    },
    done: "Photo received",
    doneD: "Your reference is {n}. We’ll message you on WhatsApp, usually within the hour, with what we can make, the size and the price.",
    doneWa: "Chat on WhatsApp now",
    waText: "Hi TANFEEZ, I just sent you a photo ({n}).",
    doneShop: "Browse the shop",
    another: "Send another photo",
    howEyebrow: "How it works",
    howTitle: "From a photo to your home",
    steps: [
      ["Send the photo", "A screenshot, a saved pin or a picture you took. Add the size if you know it."],
      ["Get a reply within the hour", "We tell you what we can make, the size, the fabric or wood and the price. Free, with no obligation."],
      ["Made in our Dubai factory", "Built to order in Dubai Investment Park, then delivered and installed by our own team. Free delivery over AED {free}."],
    ],
    oursEyebrow: "Or start from one of ours",
    oursTitle: "Made to order in Dubai",
    shopAll: "Shop all furniture",
    faqTitle: "Good to know",
    faq: [
      ["Can you really make any piece?", "Most sofas, armchairs, beds, TV walls, wardrobes, tables and joinery, yes. If something in your photo can’t be made exactly as shown, we tell you straight away and suggest the closest option."],
      ["How much will it cost?", "It depends on the size and the materials. We reply with a clear price for your piece, and you can pay in 4 with Tabby or in 3 with Tamara, interest-free."],
      ["How long does it take?", "Most sofas, beds and tables are ready in 7–21 days; wardrobes and media walls take 3–5 weeks after we measure. Everything is made here, so there is no shipping from abroad."],
      ["Do I have to order?", "No. The reply and the price are free, with no obligation. We only use your photo to answer you."],
    ],
  },
  ar: {
    eyebrow: "أعجبتك قطعة على Pinterest؟",
    title: ["أرسل لنا الصورة.", "ونحن نصنعها."],
    sub: "كنبة من ردهة فندق، سرير من إنستغرام، جدار تلفاز من لقطة شاشة. ارفع الصورة وسيخبرك مصنعنا في دبي بما يمكننا صنعه والمقاس والسعر، عادةً خلال ساعة.",
    promises: [
      ["رد خلال ساعة", "ما يمكننا صنعه والمقاس والسعر"],
      ["صُنع في دبي", "في مصنعنا، دون انتظار الشحن"],
      ["دفع سهل", ""],
    ],
    yourPhoto: "صورتك",
    madeHere: "صُنعت في مصنعنا",
    city: "دبي",
    weCan: "يمكننا صنعها",
    weCanD: "المقاس والسعر على واتساب",
    s1: "صورتك",
    s1d: "لقطة شاشة أو صورة محفوظة أو صورة التقطتها.",
    drop: "اسحب صورتك وأفلتها هنا",
    dropMobile: "أضف صورتك",
    dropping: "أفلتها لإضافتها",
    choose: "اختر الصور",
    chooseMobile: "اختر من هاتفك",
    hint: "تصلح لقطات الشاشة من Pinterest أو إنستغرام أو أي موقع. حتى 5 صور.",
    paste: "يمكنك أيضاً لصق لقطة شاشة هنا",
    main: "الصورة الرئيسية",
    add: "إضافة",
    remove: "إزالة الصورة",
    count: "{n} من 5 صور",
    linkLabel: "أو الصق رابطاً",
    linkPh: "pinterest.com/pin/…",
    s2: "ما هي القطعة؟",
    s2d: "اختياري، يساعدنا على الرد أسرع.",
    notes: "هل تريد تغيير شيء؟",
    notesPh: "مثلاً: بعرض 3 م، بقماش بيج، لمجلسنا",
    s3: "أين نرد عليك؟",
    s3d: "نرد عليك عبر واتساب.",
    name: "اسمك",
    phone: "رقم واتساب",
    email: "البريد الإلكتروني (اختياري)",
    emirate: "التوصيل إلى",
    send: "أرسل صورتي",
    sending: "جارٍ الإرسال…",
    uploading: "جارٍ رفع صورك…",
    fine: "مجاناً ودون أي التزام. نستخدم صورتك فقط للرد عليك.",
    errors: {
      photo: "أضف صورة أو الصق رابطاً أولاً.",
      contact: "أضف اسمك ورقماً يمكننا مراسلته على واتساب.",
      upload: "لم يتم رفع صورتك. حاول مرة أخرى، أو أرسلها لنا على واتساب.",
      generic: "حدث خطأ ما. حاول مرة أخرى.",
    },
    done: "استلمنا صورتك",
    doneD: "رقم طلبك {n}. سنراسلك على واتساب، عادةً خلال ساعة، بما يمكننا صنعه والمقاس والسعر.",
    doneWa: "تحدث معنا على واتساب الآن",
    waText: "مرحباً تنفيذ، أرسلت لكم صورة للتو ({n}).",
    doneShop: "تصفح المتجر",
    another: "أرسل صورة أخرى",
    howEyebrow: "كيف تعمل",
    howTitle: "من صورة إلى منزلك",
    steps: [
      ["أرسل الصورة", "لقطة شاشة أو صورة محفوظة أو صورة التقطتها. أضف المقاس إن كنت تعرفه."],
      ["احصل على رد خلال ساعة", "نخبرك بما يمكننا صنعه والمقاس والقماش أو الخشب والسعر. مجاناً ودون أي التزام."],
      ["تُصنع في مصنعنا في دبي", "تُصنع حسب الطلب في مجمع دبي للاستثمار، ثم يوصلها ويركّبها فريقنا. التوصيل مجاني فوق {free} درهم."],
    ],
    oursEyebrow: "أو ابدأ من إحدى قطعنا",
    oursTitle: "تُصنع حسب الطلب في دبي",
    shopAll: "تسوّق كل الأثاث",
    faqTitle: "معلومات مفيدة",
    faq: [
      ["هل يمكنكم صنع أي قطعة فعلاً؟", "معظم الكنب والكراسي والأسرّة وجدران التلفاز والخزائن والطاولات وأعمال النجارة، نعم. وإن تعذّر صنع شيء في صورتك كما هو تماماً، نخبرك فوراً ونقترح أقرب خيار."],
      ["كم ستكلف؟", "يعتمد السعر على المقاس والخامات. نرسل لك سعراً واضحاً لقطعتك، ويمكنك الدفع على 4 دفعات مع تابي أو 3 دفعات مع تمارا، بدون فوائد."],
      ["كم تستغرق؟", "معظم الكنب والأسرّة والطاولات جاهزة خلال 7–21 يوماً، والخزائن وجدران التلفاز خلال 3–5 أسابيع بعد أخذ القياسات. كل شيء يُصنع هنا، فلا شحن من الخارج."],
      ["هل يجب أن أطلب؟", "لا. الرد والسعر مجانيان ودون أي التزام. نستخدم صورتك فقط للرد عليك."],
    ],
  },
} as const;

type Copy = (typeof COPY)[keyof typeof COPY];
type Shot = { id: string; file: File; url: string };
type ErrorKey = keyof Copy["errors"];

const isPhoto = (f: File) => (f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name)) && f.size <= 30 * 1024 * 1024;

export function UploadView({ products }: { products: Product[] }) {
  const { lang, settings } = useSite();
  const c = COPY[lang];
  const ar = lang === "ar";

  const [shots, setShots] = useState<Shot[]>([]);
  const [active, setActive] = useState(0);
  const [link, setLink] = useState("");
  const [piece, setPiece] = useState("");
  const [notes, setNotes] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [emirate, setEmirate] = useState("Dubai");
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState<ErrorKey | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [dropScope, animate] = useAnimate<HTMLDivElement>();

  // Latest values for the window-level paste / drop listeners.
  const shotsRef = useRef(shots);
  shotsRef.current = shots;
  const doneRef = useRef(done);
  doneRef.current = done;

  const addFiles = useCallback((list: File[]) => {
    const room = MAX - shotsRef.current.length;
    const fresh = list.filter(isPhoto).slice(0, Math.max(0, room));
    if (!fresh.length) return;
    const next = fresh.map((file) => ({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, file, url: URL.createObjectURL(file) }));
    setError(null);
    setActive(shotsRef.current.length);
    setShots((prev) => [...prev, ...next]);
  }, []);

  const remove = (id: string) => {
    const i = shots.findIndex((s) => s.id === id);
    if (i < 0) return;
    URL.revokeObjectURL(shots[i].url);
    setShots(shots.filter((s) => s.id !== id));
    setActive((a) => Math.max(0, a > i || a === shots.length - 1 ? a - 1 : a));
  };

  // Paste a screenshot anywhere on the page; drop files anywhere (not only on the box).
  useEffect(() => {
    let depth = 0;
    const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer?.types ?? []).includes("Files");
    const onPaste = (e: ClipboardEvent) => {
      if (doneRef.current) return;
      const files = Array.from(e.clipboardData?.files ?? []).filter((f) => f.type.startsWith("image/"));
      if (!files.length) return;
      e.preventDefault();
      addFiles(files);
    };
    const onEnter = (e: DragEvent) => {
      if (!hasFiles(e) || doneRef.current) return;
      depth++;
      setDrag(true);
    };
    const onLeave = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      depth = Math.max(0, depth - 1);
      if (!depth) setDrag(false);
    };
    const onOver = (e: DragEvent) => {
      if (hasFiles(e)) e.preventDefault();
    };
    const onDrop = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth = 0;
      setDrag(false);
      if (!doneRef.current) addFiles(Array.from(e.dataTransfer?.files ?? []));
    };
    window.addEventListener("paste", onPaste);
    window.addEventListener("dragenter", onEnter);
    window.addEventListener("dragleave", onLeave);
    window.addEventListener("dragover", onOver);
    window.addEventListener("drop", onDrop);
    return () => {
      window.removeEventListener("paste", onPaste);
      window.removeEventListener("dragenter", onEnter);
      window.removeEventListener("dragleave", onLeave);
      window.removeEventListener("dragover", onOver);
      window.removeEventListener("drop", onDrop);
    };
  }, [addFiles]);

  // Free the photo previews when leaving the page.
  useEffect(() => () => shotsRef.current.forEach((s) => URL.revokeObjectURL(s.url)), []);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (pending) return;
    if (!shots.length && link.trim().length < 4) {
      setError("photo");
      dropScope.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      animate(dropScope.current, { x: [0, -10, 10, -6, 6, 0] }, { duration: 0.5 });
      return;
    }
    if (!name.trim() || phone.replace(/\D/g, "").length < 8) return setError("contact");
    setError(null);
    const fd = new FormData();
    Object.entries({ name, phone, email, emirate, piece, notes, link, lang }).forEach(([k, v]) => fd.set(k, v));
    start(async () => {
      try {
        (await shrinkImages(shots.map((s) => s.file))).forEach((f) => fd.append("files", f));
        const r = await submitPhoto(fd);
        if (!r.ok) return setError(r.error);
        setDone(r.number);
        requestAnimationFrame(() => cardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
      } catch {
        setError("generic");
      }
    });
  };

  const again = () => {
    shots.forEach((s) => URL.revokeObjectURL(s.url));
    setShots([]);
    setActive(0);
    setLink("");
    setPiece("");
    setNotes("");
    setDone(null);
  };

  const current = shots[Math.min(active, shots.length - 1)];

  return (
    <MotionConfig reducedMotion="user">
      <Hero c={c} />

      <section className="relative px-4 pb-16 md:px-10 md:pb-24">
        <div ref={cardRef} className="relative mx-auto -mt-20 max-w-[1240px] scroll-mt-28 md:-mt-28">
          <AnimatePresence mode="wait" initial={false}>
            {done ? (
              <Done key="done" c={c} number={done} shots={shots} whatsapp={settings.whatsapp} onAgain={again} />
            ) : (
              <motion.form
                key="form"
                onSubmit={send}
                noValidate
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16, transition: { duration: 0.3 } }}
                transition={{ duration: 0.9, ease: EASE, delay: 0.35 }}
                className="grid bg-white shadow-[0_40px_80px_-48px_rgba(26,26,26,0.35)] ring-1 ring-line lg:grid-cols-[1.12fr_1fr]"
              >
                {/* 01 · The photo */}
                <div className="p-5 sm:p-8 md:p-10 lg:border-e lg:border-line">
                  <StepHead n="01" title={c.s1} sub={c.s1d} />
                  <div ref={dropScope}>
                    {!current ? (
                      <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        className={clsx(
                          "group relative flex min-h-[340px] w-full flex-col items-center justify-center overflow-hidden border border-dashed px-6 py-10 text-center transition-colors duration-500 md:min-h-[430px]",
                          drag ? "border-ink bg-plate" : error === "photo" ? "border-red-400 bg-[#FBFAF8]" : "border-ink/20 bg-[#FBFAF8] hover:border-ink/50"
                        )}
                      >
                        <Fan hot={drag} />
                        <span className="mt-9 block font-display text-[1.45rem] leading-tight tracking-[-0.02em] md:text-[1.75rem]">
                          {drag ? c.dropping : (
                            <>
                              <span className="hidden md:inline">{c.drop}</span>
                              <span className="md:hidden">{c.dropMobile}</span>
                            </>
                          )}
                        </span>
                        <span className="mt-5 inline-flex h-12 items-center gap-2.5 rounded-full bg-ink px-7 text-[0.92rem] font-medium text-white transition-colors duration-300 group-hover:bg-ink-2">
                          <ImagePlus className="h-[18px] w-[18px] stroke-[1.6]" />
                          <span className="hidden md:inline">{c.choose}</span>
                          <span className="md:hidden">{c.chooseMobile}</span>
                        </span>
                        <span className="mt-5 block max-w-sm text-[0.85rem] leading-relaxed text-muted">{c.hint}</span>
                        <span className="mt-1.5 hidden text-[0.78rem] text-faint md:block">
                          {c.paste} (<span dir="ltr" className="inline-block">⌘V / Ctrl+V</span>)
                        </span>
                      </button>
                    ) : (
                      <div className={clsx("border p-3 transition-colors duration-500 md:p-4", drag ? "border-ink bg-plate" : "border-line")}>
                        {/* Main preview: the whole picture, never cropped */}
                        <div className="relative aspect-[4/3] overflow-hidden bg-plate">
                          <AnimatePresence initial={false}>
                            <motion.div
                              key={current.id}
                              className="absolute inset-0"
                              initial={{ opacity: 0, scale: 1.04 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.6, ease: EASE }}
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={current.url} alt={c.yourPhoto} className="h-full w-full object-contain" />
                            </motion.div>
                          </AnimatePresence>
                          <span className="absolute start-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[0.74rem] font-medium backdrop-blur">
                            {active === 0 ? c.main : `${Math.min(active, shots.length - 1) + 1} / ${shots.length}`}
                          </span>
                          <button
                            type="button"
                            onClick={() => remove(current.id)}
                            className="absolute end-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition hover:bg-ink hover:text-white"
                            aria-label={c.remove}
                          >
                            <X className="h-4 w-4" />
                          </button>
                          {drag && (
                            <div className="absolute inset-0 flex items-center justify-center bg-white/70 font-display text-[1.4rem] backdrop-blur-sm">{c.dropping}</div>
                          )}
                        </div>
                        {/* Thumbnails */}
                        <ul className="mt-3 flex flex-wrap gap-2">
                          <AnimatePresence initial={false}>
                            {shots.map((s, i) => (
                              <motion.li
                                key={s.id}
                                layout
                                initial={{ opacity: 0, scale: 0.85 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.85 }}
                                transition={{ duration: 0.35, ease: EASE }}
                              >
                                <button
                                  type="button"
                                  onClick={() => setActive(i)}
                                  className={clsx(
                                    "relative block h-16 w-16 overflow-hidden bg-plate ring-offset-2 transition md:h-[72px] md:w-[72px]",
                                    s.id === current.id ? "ring-[1.5px] ring-ink" : "opacity-70 hover:opacity-100"
                                  )}
                                  aria-label={`${c.yourPhoto} ${i + 1}`}
                                >
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img src={s.url} alt="" className="h-full w-full object-cover" />
                                </button>
                              </motion.li>
                            ))}
                            {shots.length < MAX && (
                              <motion.li key="add" layout>
                                <button
                                  type="button"
                                  onClick={() => fileRef.current?.click()}
                                  className="flex h-16 w-16 flex-col items-center justify-center gap-0.5 border border-dashed border-ink/25 text-[0.72rem] text-muted transition hover:border-ink hover:text-ink md:h-[72px] md:w-[72px]"
                                >
                                  <Plus className="h-4 w-4" />
                                  {c.add}
                                </button>
                              </motion.li>
                            )}
                          </AnimatePresence>
                        </ul>
                        <p className="mt-3 text-[0.78rem] text-muted">{c.count.replace("{n}", String(shots.length))}</p>
                      </div>
                    )}
                  </div>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      addFiles(Array.from(e.target.files ?? []));
                      e.target.value = "";
                    }}
                  />
                  <label className="mt-7 block text-[0.95rem]">
                    <span className="flex items-center gap-2 text-[0.82rem] text-muted">
                      <Link2 className="h-4 w-4 stroke-[1.6]" />
                      {c.linkLabel}
                    </span>
                    <input
                      value={link}
                      onChange={(e) => {
                        setLink(e.target.value);
                        if (error === "photo") setError(null);
                      }}
                      inputMode="url"
                      autoComplete="off"
                      spellCheck={false}
                      dir="ltr"
                      placeholder={c.linkPh}
                      className={clsx("field", ar && "text-right")}
                    />
                  </label>
                </div>

                {/* 02 · What it is · 03 · Where we reply */}
                <div className="flex flex-col border-t border-line p-5 sm:p-8 md:p-10 lg:border-t-0">
                  <StepHead n="02" title={c.s2} sub={c.s2d} />
                  <div className="flex flex-wrap gap-2">
                    {PIECES.map(([en, a]) => (
                      <button
                        key={en}
                        type="button"
                        onClick={() => setPiece(piece === en ? "" : en)}
                        aria-pressed={piece === en}
                        className={clsx(
                          "rounded-full border px-4 py-2 text-[0.86rem] transition-colors duration-300",
                          piece === en ? "border-ink bg-ink text-white" : "border-line hover:border-ink/40"
                        )}
                      >
                        {ar ? a : en}
                      </button>
                    ))}
                  </div>
                  <label className="mt-5 block text-[0.95rem]">
                    <Label>{c.notes}</Label>
                    <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder={c.notesPh} className="field resize-none" />
                  </label>

                  <div className="mt-10">
                    <StepHead n="03" title={c.s3} sub={c.s3d} />
                  </div>
                  <div className="grid gap-x-6 gap-y-4 text-[0.95rem] sm:grid-cols-2">
                    <label className="block">
                      <Label>{c.name}</Label>
                      <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        autoComplete="name"
                        className={clsx("field", error === "contact" && !name.trim() && "border-b-red-400!")}
                      />
                    </label>
                    <label className="block">
                      <Label>{c.phone}</Label>
                      <input
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        dir="ltr"
                        placeholder="+971 5x xxx xxxx"
                        className={clsx("field", ar && "text-right", error === "contact" && phone.replace(/\D/g, "").length < 8 && "border-b-red-400!")}
                      />
                    </label>
                    <label className="block">
                      <Label>{c.email}</Label>
                      <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" autoComplete="email" dir="ltr" className={clsx("field", ar && "text-right")} />
                    </label>
                    <label className="block">
                      <Label>{c.emirate}</Label>
                      <span className="relative block">
                        <select value={emirate} onChange={(e) => setEmirate(e.target.value)} className="field cursor-pointer appearance-none pe-6!">
                          {EMIRATES.map((e) => (
                            <option key={e} value={e}>
                              {emirateName(e, lang)}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute end-0 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                      </span>
                    </label>
                  </div>

                  <div className="mt-auto pt-10">
                    <AnimatePresence>
                      {error && (
                        <motion.p
                          role="alert"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden text-[0.88rem] text-red-600"
                        >
                          <span className="block pb-4">{c.errors[error]}</span>
                        </motion.p>
                      )}
                    </AnimatePresence>
                    <button
                      disabled={pending}
                      className="group flex h-14 w-full items-center justify-center gap-3 rounded-full bg-ink ps-7 pe-2 text-[0.98rem] font-medium text-white transition-colors duration-300 hover:bg-ink-2 disabled:cursor-wait"
                    >
                      <span className="flex-1 text-start">{pending ? (shots.length ? c.uploading : c.sending) : c.send}</span>
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-ink transition-transform duration-500 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">
                        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CircleArrowless />}
                      </span>
                    </button>
                    <p className="mt-4 text-center text-[0.8rem] leading-relaxed text-muted">{c.fine}</p>
                  </div>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </section>

      <HowItWorks c={c} free={settings.freeDeliveryOver} />
      {products.length > 0 && <Ours c={c} products={products} />}
      <PhotoFaq c={c} />
    </MotionConfig>
  );
}

/* ───────────────────────── Hero ───────────────────────── */

function Hero({ c }: { c: Copy }) {
  const icons = [Clock, Factory, null];
  return (
    <section className="overflow-hidden bg-band pb-28 md:pb-40">
      <div className="mx-auto max-w-[1440px] px-5 pt-8 md:px-10 md:pt-10">
        <BackButton fallback="/shop" />
        <div className="mt-8 grid items-center gap-12 md:mt-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.8, ease: EASE }}
              className="font-serif text-[1.4rem] leading-none text-ink-2 md:text-[1.6rem]"
            >
              {c.eyebrow}
            </motion.p>
            <h1 className="mt-3 font-display text-[clamp(2.05rem,5vw,4.1rem)] leading-[1] tracking-[-0.035em]">
              <SplitLines immediate delay={0.2} lines={[...c.title]} />
            </h1>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.8, ease: EASE }}
              className="mt-6 max-w-[34rem] font-serif text-[1.12rem] leading-relaxed text-ink-2 md:text-[1.25rem]"
            >
              {c.sub}
            </motion.p>
            <ul className="mt-9 grid max-w-xl grid-cols-3 gap-3 border-t border-ink/10 pt-6 sm:gap-6">
              {c.promises.map(([title, d], i) => {
                const Icon = icons[i];
                return (
                  <motion.li
                    key={title}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 + i * 0.08, duration: 0.8, ease: EASE }}
                  >
                    {Icon ? (
                      <Icon className="h-[18px] w-[18px] stroke-[1.5]" />
                    ) : (
                      <span className="flex h-[18px] items-center gap-1" dir="ltr">
                        <TabbyBadge />
                        <TamaraBadge />
                      </span>
                    )}
                    <p className="mt-3 text-[0.86rem] font-medium leading-snug sm:text-[0.92rem]">{title}</p>
                    <p className="mt-1 hidden text-[0.8rem] leading-snug text-muted sm:block">{d || <PayLine />}</p>
                  </motion.li>
                );
              })}
            </ul>
          </div>
          <div className="hidden md:block">
            <PhotoToPiece c={c} />
          </div>
        </div>
      </div>
    </section>
  );
}

function PayLine() {
  const { lang } = useSite();
  return <>{lang === "ar" ? "4 دفعات مع تابي أو 3 مع تمارا" : "Pay in 4 with Tabby or 3 with Tamara"}</>;
}

/** A saved photo turns into the finished piece: the whole promise in one picture. */
function PhotoToPiece({ c }: { c: Copy }) {
  return (
    <div className="relative mx-auto aspect-[6/5] w-full max-w-[600px]" aria-hidden>
      <motion.div
        className="absolute start-0 top-[3%] w-[66%]"
        initial={{ opacity: 0, y: 36, rotate: -10 }}
        animate={{ opacity: 1, y: 0, rotate: -4 }}
        transition={{ duration: 1.1, ease: EASE, delay: 0.3 }}
      >
        <Float delay={0}>
          <div className="bg-white p-2.5 pb-3 shadow-[0_30px_60px_-28px_rgba(26,26,26,0.4)]">
            <div className="relative aspect-[16/10] overflow-hidden bg-plate">
              <Image src="/images/lifestyle/look-riviera.jpg" alt="" fill priority sizes="(min-width: 1024px) 26vw, 50vw" className="object-cover" />
            </div>
            <div className="mt-2.5 flex items-center justify-between px-0.5 text-[0.74rem] text-muted">
              <span className="flex items-center gap-1.5">
                <ImagePlus className="h-3.5 w-3.5 stroke-[1.6]" />
                {c.yourPhoto}
              </span>
              <span dir="ltr">screenshot.jpg</span>
            </div>
          </div>
        </Float>
      </motion.div>

      <motion.div
        className="absolute bottom-0 end-0 w-[50%]"
        initial={{ opacity: 0, y: 48, rotate: 9 }}
        animate={{ opacity: 1, y: 0, rotate: 3 }}
        transition={{ duration: 1.1, ease: EASE, delay: 0.55 }}
      >
        <Float delay={1.2}>
          <div className="bg-white p-2.5 pb-3 shadow-[0_30px_60px_-28px_rgba(26,26,26,0.45)]">
            <div className="relative aspect-square overflow-hidden bg-plate">
              <Image src="/images/products-v2/riviera-channel-sofa.jpg" alt="" fill sizes="(min-width: 1024px) 22vw, 40vw" className="object-cover" />
            </div>
            <div className="mt-2.5 flex items-center justify-between px-0.5 text-[0.74rem]">
              <span className="flex items-center gap-1.5 font-medium">
                <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                {c.madeHere}
              </span>
              <span className="text-muted">{c.city}</span>
            </div>
          </div>
        </Float>
      </motion.div>

      {/* Drawn arrow from the photo to the piece, through the empty corner above it */}
      <svg viewBox="0 0 120 90" fill="none" className="absolute start-[68%] top-[7%] w-[21%] text-ink rtl:-scale-x-100">
        <motion.path
          d="M4 16 C 46 0, 96 10, 104 76"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 1.05, duration: 0.9, ease: EASE }}
        />
        <motion.path
          d="M95 67 L104 78 L113 67"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.85, duration: 0.3 }}
        />
      </svg>

      {/* The reply */}
      <motion.div
        className="absolute bottom-[13%] start-[3%] flex items-center gap-3 rounded-full bg-white py-2 pe-5 ps-2 shadow-[0_18px_40px_-18px_rgba(26,26,26,0.45)]"
        initial={{ opacity: 0, scale: 0.8, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 1.9, type: "spring", stiffness: 260, damping: 18 }}
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand">
          <Check className="h-4 w-4 stroke-[2.2]" />
        </span>
        <span className="leading-tight">
          <span className="block text-[0.86rem] font-medium">{c.weCan}</span>
          <span className="block text-[0.74rem] text-muted">{c.weCanD}</span>
        </span>
      </motion.div>
    </div>
  );
}

/** Slow, gentle drift so the hero feels alive (off for reduced motion). */
function Float({ children, delay }: { children: React.ReactNode; delay: number }) {
  return (
    <motion.div animate={{ y: [0, -7, 0] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 2 + delay }}>
      {children}
    </motion.div>
  );
}

/* ───────────────────────── Upload pieces ───────────────────────── */

/** Three fanned room photos: they spread out when a file is dragged over the page. */
function Fan({ hot }: { hot: boolean }) {
  const tiles = ["/images/lifestyle/look-emerald.jpg", "/images/lifestyle/look-sahara.jpg", "/images/lifestyle/look-oak.jpg"];
  const pose = [
    { r: -11, x: -62, y: 10 },
    { r: 0, x: 0, y: -4 },
    { r: 11, x: 62, y: 10 },
  ];
  return (
    <span className="relative block h-[128px] w-[240px]" aria-hidden>
      {tiles.map((src, i) => (
        <motion.span
          key={src}
          className={clsx(
            "absolute left-1/2 top-0 -ml-[46px] block h-[120px] w-[92px] bg-white p-[5px] shadow-[0_16px_30px_-16px_rgba(26,26,26,0.5)] transition-[translate] duration-700 ease-[cubic-bezier(.22,1,.36,1)]",
            i === 1 ? "z-[2] group-hover:-translate-y-1.5" : i === 0 ? "group-hover:-translate-x-2" : "group-hover:translate-x-2"
          )}
          initial={{ opacity: 0, y: 24 }}
          animate={{
            opacity: 1,
            rotate: pose[i].r * (hot ? 1.6 : 1),
            x: pose[i].x * (hot ? 1.3 : 1),
            y: pose[i].y + (hot ? -12 : 0),
          }}
          transition={{ duration: 0.8, ease: EASE, delay: hot ? 0 : 0.08 * i }}
        >
          <span className="relative block h-full w-full overflow-hidden bg-plate">
            <Image src={src} alt="" fill sizes="92px" className="object-cover" />
          </span>
        </motion.span>
      ))}
      <motion.span
        className="absolute -bottom-3 left-1/2 z-[3] -ml-5 flex h-10 w-10 items-center justify-center rounded-full bg-brand text-ink shadow-[0_8px_20px_-8px_rgba(26,26,26,0.5)]"
        animate={{ scale: hot ? 1.18 : 1, rotate: hot ? 90 : 0 }}
        transition={{ duration: 0.5, ease: EASE }}
      >
        <Plus className="h-5 w-5 stroke-[1.8]" />
      </motion.span>
    </span>
  );
}

function StepHead({ n, title, sub }: { n: string; title: string; sub?: string }) {
  return (
    <div className="mb-5 flex items-baseline gap-3">
      <span className="font-display text-[0.8rem] tabular-nums text-muted">{n}</span>
      <div>
        <h2 className="font-display text-[1.3rem] leading-tight tracking-[-0.02em] md:text-[1.45rem]">{title}</h2>
        {sub && <p className="mt-1 text-[0.84rem] text-muted">{sub}</p>}
      </div>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <span className="block text-[0.8rem] text-muted">{children}</span>;
}

/** The arrow inside the yellow circle of the send button. */
function CircleArrowless() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-[18px] w-[18px] rtl:-scale-x-100" aria-hidden>
      <path d="M4.5 10h10M11 6l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ───────────────────────── Done ───────────────────────── */

function Done({ c, number, shots, whatsapp, onAgain }: { c: Copy; number: string; shots: Shot[]; whatsapp: string; onAgain: () => void }) {
  const [before, after] = c.doneD.split("{n}");
  const wa = `https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(c.waText.replace("{n}", number))}`;
  const fan = shots.slice(0, 3);
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: EASE }}
      className="bg-white px-6 py-14 text-center shadow-[0_40px_80px_-48px_rgba(26,26,26,0.35)] ring-1 ring-line md:px-10 md:py-20"
    >
      <svg viewBox="-10 -10 257 184" className="mx-auto h-20 w-auto overflow-visible md:h-24" aria-hidden>
        <path d="M103 0 160 57 133 84 103 54 26 131 0 105 31 74 31 32 56 32 56 47Z" fill="#231F20" />
        <motion.path
          d="M210 34 237 61 134 164 76 106 103 79 134 110Z"
          fill="#FFCB06"
          initial={{ scale: 2, opacity: 0, x: 40, y: -40 }}
          animate={{ scale: 1, opacity: 1, x: 0, y: 0 }}
          transition={{ type: "spring", stiffness: 220, damping: 14, delay: 0.2 }}
          style={{ transformOrigin: "150px 110px" }}
        />
      </svg>
      <h2 className="mt-8 font-display text-[clamp(1.9rem,3.4vw,2.7rem)] leading-tight tracking-[-0.03em]">{c.done}</h2>
      <p className="mx-auto mt-3 max-w-md font-serif text-[1.15rem] leading-relaxed text-ink-2">
        {before}
        <span className="font-sans font-medium text-ink" dir="ltr">{number}</span>
        {after}
      </p>

      {fan.length > 0 && (
        <div className="relative mx-auto mt-10 h-[104px] w-[220px]" aria-hidden>
          {fan.map((s, i) => {
            const mid = (fan.length - 1) / 2;
            return (
              <motion.span
                key={s.id}
                className="absolute left-1/2 top-0 -ml-[38px] block h-[100px] w-[76px] bg-white p-1 shadow-[0_14px_28px_-14px_rgba(26,26,26,0.5)]"
                initial={{ opacity: 0, y: 20, rotate: 0 }}
                animate={{ opacity: 1, y: Math.abs(i - mid) * 6, rotate: (i - mid) * 9, x: (i - mid) * 50 }}
                transition={{ duration: 0.8, ease: EASE, delay: 0.5 + i * 0.08 }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.url} alt="" className="h-full w-full bg-plate object-cover" />
              </motion.span>
            );
          })}
        </div>
      )}

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <a
          href={wa}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-12 items-center gap-2.5 rounded-full bg-ink px-7 text-[0.92rem] font-medium text-white transition-colors duration-300 hover:bg-ink-2"
        >
          <WhatsAppIcon className="h-[18px] w-[18px]" />
          {c.doneWa}
        </a>
        <Link
          href="/shop"
          className="group inline-flex h-12 items-center gap-3 rounded-full border border-ink/25 px-6 text-[0.92rem] font-medium transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-white"
        >
          {c.doneShop}
          <CircleArrow className="transition-transform duration-500 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
        </Link>
      </div>
      <button type="button" onClick={onAgain} className="link-u mt-7 pb-0.5 text-[0.9rem] text-muted transition hover:text-ink">
        {c.another}
      </button>
    </motion.div>
  );
}

/* ───────────────────────── Below the form ───────────────────────── */

function HowItWorks({ c, free }: { c: Copy; free: number }) {
  return (
    <section className="border-t border-line py-16 md:py-28">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 md:px-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <div>
          <Reveal>
            <p className="font-serif text-[1.3rem] leading-none text-ink-2 md:text-[1.57rem]">{c.howEyebrow}</p>
          </Reveal>
          <h2 className="mt-1 font-display text-[clamp(1.4rem,2.5vw,2.1rem)] leading-tight tracking-[-0.025em]">
            <SplitLines lines={[c.howTitle]} />
          </h2>
        </div>
        <ol className="grid gap-10 sm:grid-cols-3 sm:gap-8">
          {c.steps.map(([title, d], i) => (
            <Reveal as="li" key={title} delay={i * 0.1} className="border-t border-ink pt-5">
              <span className="font-display text-[0.82rem] tabular-nums text-muted">0{i + 1}</span>
              <h3 className="mt-8 font-display text-[1.25rem] leading-snug tracking-[-0.015em]">{title}</h3>
              <p className="mt-3 text-[0.92rem] leading-relaxed text-muted">{d.replace("{free}", free.toLocaleString("en-US"))}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Ours({ c, products }: { c: Copy; products: Product[] }) {
  return (
    <section className="pb-16 md:pb-28">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="mb-8 flex items-end justify-between gap-6 md:mb-10">
          <div>
            <Reveal>
              <p className="font-serif text-[1.3rem] leading-none text-ink-2 md:text-[1.57rem]">{c.oursEyebrow}</p>
            </Reveal>
            <h2 className="mt-1 font-display text-[clamp(1.4rem,2.5vw,2.1rem)] leading-tight tracking-[-0.025em]">
              <SplitLines lines={[c.oursTitle]} />
            </h2>
          </div>
          <div className="hidden shrink-0 sm:block">
            <ArrowLink href="/shop">{c.shopAll}</ArrowLink>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-4 md:gap-x-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} sizes="(min-width: 768px) 25vw, 50vw" />
          ))}
        </div>
        <div className="mt-10 sm:hidden">
          <ArrowLink href="/shop">{c.shopAll}</ArrowLink>
        </div>
      </div>
    </section>
  );
}

function PhotoFaq({ c }: { c: Copy }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="border-t border-line py-12 md:py-24">
      <div className="mx-auto grid max-w-[1100px] gap-10 px-5 md:px-10 lg:grid-cols-[1fr_2fr]">
        <h2 className="font-display text-[clamp(1.22rem,2.18vw,1.77rem)] tracking-[-0.02em]">{c.faqTitle}</h2>
        <ul className="border-t border-line">
          {c.faq.map(([q, a], i) => (
            <li key={q} className="border-b border-line">
              <button type="button" onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-6 py-5 text-start text-[1.02rem] font-medium" aria-expanded={open === i}>
                {q}
                <Plus className={clsx("h-5 w-5 shrink-0 stroke-[1.5] transition-transform duration-500", open === i && "rotate-45")} />
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.45, ease: EASE }}
                    className="overflow-hidden"
                  >
                    <p className="max-w-2xl pb-6 font-serif text-[1.1rem] leading-relaxed text-ink-2">{a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
