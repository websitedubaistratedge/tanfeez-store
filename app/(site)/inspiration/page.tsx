import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { getActiveProducts, getLooks } from "@/lib/data";
import { resolveLooks } from "@/lib/looks";
import { InspirationView } from "@/components/pages/InspirationView";

export const generateMetadata = (): Promise<Metadata> =>
  pageMeta({
    path: "/inspiration",
    title: { en: "Living Room & Bedroom Ideas: Shop the Look", ar: "أفكار لغرف المعيشة والنوم: تسوّق الإطلالة" },
    description: {
      en: "Real living rooms, bedrooms and majlis styled with TANFEEZ furniture made in Dubai. Tap any piece to view it, or add the whole room to your bag.",
      ar: "غرف معيشة ونوم ومجالس حقيقية بأثاث تنفيذ المصنوع في دبي. اضغط على أي قطعة لعرضها أو أضف الغرفة كاملة إلى السلة.",
    },
  });

export default async function InspirationPage() {
  const [products, looks] = await Promise.all([getActiveProducts(), getLooks()]);
  return <InspirationView looks={resolveLooks(products, looks)} />;
}
