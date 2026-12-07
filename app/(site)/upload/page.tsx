import type { Metadata } from "next";
import { getHomeProducts } from "@/lib/data";
import { UploadView } from "@/components/pages/UploadView";

export const metadata: Metadata = {
  title: "Upload a photo, we make it",
  description:
    "Saw a sofa, bed or TV wall you love on Pinterest or Instagram? Upload the photo. TANFEEZ makes it to order in its Dubai factory and replies within the hour with the size and the price.",
};

// The pieces the ads feature first; any other active pieces fill the row.
const FEATURED = ["sahara-l-sofa", "walnut-platform-bed", "walnut-frame-tv-wall", "live-edge-walnut-table"];

export default async function UploadPage() {
  const all = await getHomeProducts();
  const picks = [...FEATURED.map((slug) => all.find((p) => p.slug === slug)), ...all]
    .filter((p, i, list): p is NonNullable<typeof p> => !!p && list.indexOf(p) === i)
    .slice(0, 4);
  return <UploadView products={picks} />;
}
