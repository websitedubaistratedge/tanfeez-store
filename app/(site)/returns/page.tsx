import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { LegalView } from "@/components/pages/LegalView";

export const generateMetadata = (): Promise<Metadata> =>
  pageMeta({
    path: "/returns",
    title: { en: "Returns & Refunds", ar: "الإرجاع والاسترداد" },
    description: { en: "Return in-stock pieces within 7 days. Made-to-order pieces are repaired, replaced or refunded if faulty. Refunds within 14 days. 5-year warranty on upholstered frames.", ar: "إرجاع القطع الجاهزة خلال 7 أيام. القطع المصنوعة حسب الطلب تُصلح أو تُستبدل أو تُسترد إن كان بها عيب. الاسترداد خلال 14 يوماً. ضمان 5 سنوات على هياكل الأثاث المنجّد." },
  });

export default function ReturnsPage() {
  return <LegalView kind="returns" />;
}
