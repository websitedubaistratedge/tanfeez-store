import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { getHomeProducts } from "@/lib/data";
import { UploadView } from "@/components/pages/UploadView";
import { getLang } from "@/lib/lang";
import { breadcrumbs, faqPage, servicesSchema } from "@/lib/schema";
import { UPLOAD_FAQ } from "@/lib/seo-content";
import { JsonLd } from "@/components/seo/JsonLd";

export const generateMetadata = (): Promise<Metadata> =>
  pageMeta({
    path: "/upload",
    title: { en: "Have It Made from a Photo: Custom Furniture in Dubai", ar: "اصنعها من صورة: أثاث حسب الطلب في دبي" },
    description: {
      en: "Saw a sofa, bed or TV wall you love on Pinterest or Instagram? Upload the photo. We make it to order in our Dubai factory and reply within the hour with the size and price.",
      ar: "أعجبتك كنبة أو سرير أو جدار تلفزيون على بنترست أو إنستغرام؟ ارفع الصورة. نصنعها حسب الطلب في مصنعنا في دبي ونرد خلال ساعة بالمقاس والسعر.",
    },
  });

// The pieces the ads feature first; any other active pieces fill the row.
const FEATURED = ["sahara-l-sofa", "walnut-platform-bed", "walnut-frame-tv-wall", "live-edge-walnut-table"];

export default async function UploadPage() {
  const [all, lang] = await Promise.all([getHomeProducts(), getLang()]);
  const ar = lang === "ar";
  const picks = [...FEATURED.map((slug) => all.find((p) => p.slug === slug)), ...all]
    .filter((p, i, list): p is NonNullable<typeof p> => !!p && list.indexOf(p) === i)
    .slice(0, 4);
  return (
    <>
      <JsonLd
        data={[
          faqPage(UPLOAD_FAQ, lang, "/upload"),
          breadcrumbs([{ name: ar ? "الرئيسية" : "Home", path: "/" }, { name: ar ? "اصنعها من صورة" : "Made from a photo", path: "/upload" }], lang),
          servicesSchema(
            [
              {
                name: ar ? "أثاث حسب الطلب من صورة" : "Custom furniture made from a photo",
                description: ar
                  ? "ارفع صورة لكنبة أو سرير أو جدار تلفزيون أو خزانة، ويصنعها مصنع تنفيذ في دبي حسب الطلب بالمقاس والقماش الذي تختاره."
                  : "Upload a photo of a sofa, bed, TV wall or wardrobe and the TANFEEZ factory in Dubai makes it to order in your size and fabric.",
                path: "/upload",
              },
            ],
            lang
          ),
        ]}
      />
      <UploadView products={picks} />
    </>
  );
}
