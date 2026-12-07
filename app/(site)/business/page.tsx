import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { getBusinessProducts, getProjects } from "@/lib/data";
import { BusinessView } from "@/components/pages/BusinessView";
import { getLang } from "@/lib/lang";
import { servicesSchema } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";

export const generateMetadata = (): Promise<Metadata> =>
  pageMeta({
    path: "/business",
    title: { en: "Commercial Fit-out & Contract Furniture in Dubai", ar: "تشطيبات تجارية وأثاث مشاريع في دبي" },
    description: {
      en: "Turnkey fit-out, joinery and contract furniture for retail, F&B, hotels and offices in Dubai and the UAE, made in our own factory. Clients include VOX Cinemas and Galeries Lafayette.",
      ar: "تشطيبات متكاملة ونجارة وأثاث مشاريع للمحلات والمطاعم والفنادق والمكاتب في دبي والإمارات من مصنعنا. من عملائنا فوكس سينما وغاليري لافاييت.",
    },
  });

export default async function BusinessPage() {
  const [projects, pieces, lang] = await Promise.all([getProjects(), getBusinessProducts(), getLang()]);
  const ar = lang === "ar";
  return (
    <>
      <JsonLd
        data={servicesSchema(
          [
            {
              name: ar ? "تشطيب المحلات التجارية في دبي" : "Retail fit-out in Dubai",
              description: ar
                ? "تشطيب متكامل للمحلات والأكشاك والمعارض في المراكز التجارية، من الرسومات حتى التسليم."
                : "Turnkey fit-out of shops, kiosks and showrooms in malls, from drawings to handover.",
              path: "/business",
            },
            {
              name: ar ? "أثاث المشاريع والنجارة" : "Contract furniture and joinery",
              description: ar
                ? "أثاث ونجارة ووحدات عرض للمطاعم والفنادق والمكاتب تُصنع في مصنعنا في دبي."
                : "Furniture, joinery and display fixtures for restaurants, hotels and offices, made in our Dubai factory.",
              path: "/business",
            },
          ],
          lang
        )}
      />
      <BusinessView projects={projects} pieces={pieces} />
    </>
  );
}
