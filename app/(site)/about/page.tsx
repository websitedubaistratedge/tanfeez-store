import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { AboutView } from "@/components/pages/AboutView";
import { getProjects } from "@/lib/data";

export const generateMetadata = (): Promise<Metadata> =>
  pageMeta({
    path: "/about",
    absoluteTitle: true,
    title: { en: "About TANFEEZ | Dubai Furniture Factory & Fit-out Since 2021", ar: "عن تنفيذ | مصنع أثاث وتشطيبات في دبي منذ 2021" },
    description: {
      en: "TANFEEZ Aamal Technical Contracting LLC makes furniture and fit-outs in its own factory in Dubai Investment Park, for homes, shops and hotels across the UAE since 2021.",
      ar: "تنفيذ لأعمال المقاولات الفنية ش.ذ.م.م تصنع الأثاث وتنفّذ التشطيبات في مصنعها بمجمع دبي للاستثمار للمنازل والمحلات والفنادق في الإمارات منذ 2021.",
    },
  });

export default async function AboutPage() {
  return <AboutView projectCount={(await getProjects()).length} />;
}
