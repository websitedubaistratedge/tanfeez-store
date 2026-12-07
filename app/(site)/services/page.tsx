import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { ServicesView } from "@/components/pages/ServicesView";
import { getLang } from "@/lib/lang";
import { servicesSchema } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";

export const generateMetadata = (): Promise<Metadata> =>
  pageMeta({
    path: "/services",
    title: { en: "Fit-out, Furniture Production & Technical Works in Dubai", ar: "تشطيبات وتصنيع أثاث وأعمال فنية في دبي" },
    description: {
      en: "Turnkey interior fit-out, custom furniture production and technical maintenance for shops, restaurants, offices, hotels and villas in Dubai and across the UAE.",
      ar: "تشطيبات داخلية متكاملة وتصنيع أثاث حسب الطلب وصيانة فنية للمحلات والمطاعم والمكاتب والفنادق والفلل في دبي وجميع الإمارات.",
    },
  });

export default async function ServicesPage() {
  const ar = (await getLang()) === "ar";
  return (
    <>
      <JsonLd
        data={servicesSchema(
          [
            {
              name: ar ? "تشطيبات داخلية متكاملة في دبي" : "Turnkey interior fit-out in Dubai",
              description: ar
                ? "تصميم وتنفيذ وتشطيب المحلات والمطاعم والمكاتب والفنادق والفلل في الإمارات، مع النجارة والأثاث من مصنعنا."
                : "Design, build and finishing for shops, restaurants, offices, hotels and villas across the UAE, with joinery and furniture from our own factory.",
              path: "/services",
            },
            {
              name: ar ? "تصنيع أثاث حسب الطلب" : "Custom furniture production",
              description: ar
                ? "كنب وأسرّة وجدران تلفزيون وخزائن وطاولات تُصنع حسب الطلب في مصنعنا بمجمع دبي للاستثمار."
                : "Sofas, beds, TV walls, wardrobes and tables made to order in our factory in Dubai Investment Park.",
              path: "/shop",
            },
            {
              name: ar ? "أعمال فنية وصيانة" : "Technical works and maintenance",
              description: ar
                ? "عقود صيانة سنوية وأعمال كهرباء وسباكة وتكييف ودهانات وبلاط وإصلاحات للمحلات والمكاتب والمنازل في دبي."
                : "Annual maintenance contracts, electrical, plumbing and HVAC works, painting, tiling and repairs for shops, offices and homes in Dubai.",
              path: "/services",
            },
          ],
          ar ? "ar" : "en"
        )}
      />
      <ServicesView />
    </>
  );
}
