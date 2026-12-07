import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { getProjects } from "@/lib/data";
import { ProjectsView } from "@/components/projects/ProjectsView";

export const generateMetadata = (): Promise<Metadata> =>
  pageMeta({
    path: "/projects",
    title: { en: "Fit-out Projects in Dubai: Galeries Lafayette, VOX Cinemas & More", ar: "مشاريع تشطيب في دبي: غاليري لافاييت وفوكس سينما والمزيد" },
    description: {
      en: "Retail, cinema, F&B and residential fit-out and furniture projects by TANFEEZ for Galeries Lafayette, VOX Cinemas, Harvey Nichols, Corneliani and more across the UAE.",
      ar: "مشاريع تشطيب وأثاث للمحلات ودور السينما والمطاعم والمنازل نفّذتها تنفيذ لغاليري لافاييت وفوكس سينما وهارفي نيكولز وكورنلياني وغيرها في الإمارات.",
    },
  });

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<{ sector?: string }> }) {
  const { sector } = await searchParams;
  return <ProjectsView projects={await getProjects()} initialSector={sector} />;
}
