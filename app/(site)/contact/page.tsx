import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { ContactView } from "@/components/pages/ContactView";

export const generateMetadata = (): Promise<Metadata> =>
  pageMeta({
    path: "/contact",
    title: { en: "Contact Our Furniture Factory in Dubai Investment Park", ar: "تواصل مع مصنع الأثاث في مجمع دبي للاستثمار" },
    description: {
      en: "Visit the TANFEEZ furniture factory in Dubai Investment Park 2, Saturday to Thursday 8:00 to 18:00. Call +971 4 835 8197 or message us on WhatsApp.",
      ar: "زر مصنع تنفيذ للأثاث في مجمع دبي للاستثمار 2، من السبت إلى الخميس 8:00 حتى 18:00. اتصل على 97148358197+ أو راسلنا على واتساب.",
    },
  });

export default function ContactPage() {
  return <ContactView />;
}
