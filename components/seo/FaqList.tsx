"use client";

import { useId, useState } from "react";
import clsx from "clsx";
import { Plus } from "lucide-react";
import type { QA } from "@/lib/seo-content";
import type { Lang } from "@/lib/types";

/**
 * Questions and answers as an accordion. Closed answers stay in the page (collapsed, not removed),
 * so search engines and AI assistants read every answer, matching the page's FAQ structured data.
 */
export function FaqList({ title, faq, lang, className }: { title: string; faq: QA[]; lang: Lang; className?: string }) {
  const [open, setOpen] = useState<number | null>(0);
  const id = useId();
  return (
    <section className={clsx("border-t border-line py-12 md:py-24", className)}>
      <div className="mx-auto grid max-w-[1100px] gap-10 px-5 md:px-10 lg:grid-cols-[1fr_2fr]">
        <h2 className="font-display text-[clamp(1.22rem,2.18vw,1.77rem)] tracking-[-0.02em]">{title}</h2>
        <ul className="border-t border-line">
          {faq.map((f, i) => {
            const on = open === i;
            return (
              <li key={f.q.en} className="border-b border-line">
                <h3>
                  <button
                    type="button"
                    id={`${id}-q${i}`}
                    onClick={() => setOpen(on ? null : i)}
                    className="flex w-full items-center justify-between gap-6 py-5 text-start text-[1.02rem] font-medium"
                    aria-expanded={on}
                    aria-controls={`${id}-a${i}`}
                  >
                    {f.q[lang]}
                    <Plus className={clsx("h-5 w-5 shrink-0 stroke-[1.5] transition-transform duration-500", on && "rotate-45")} />
                  </button>
                </h3>
                <div
                  id={`${id}-a${i}`}
                  role="region"
                  aria-labelledby={`${id}-q${i}`}
                  className={clsx(
                    "grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                    on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  )}
                  inert={!on}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-2xl pb-6 font-serif text-[1.1rem] leading-relaxed text-ink-2">{f.a[lang]}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
