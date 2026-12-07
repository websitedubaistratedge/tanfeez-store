import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProjects } from "@/lib/data";
import { CaseStudy } from "@/components/projects/CaseStudy";
import { getLang } from "@/lib/lang";
import { pageMeta } from "@/lib/seo";
import { breadcrumbs, projectSchema } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = (await getProjects()).find((x) => x.slug === slug);
  if (!p) return {};
  const where = [p.location.en, p.emirate].filter(Boolean).join(", ");
  const whereAr = [p.location.ar || p.location.en, p.emirate].filter(Boolean).join("، ");
  return pageMeta({
    path: `/projects/${p.slug}`,
    title: { en: `${p.client}: ${p.title.en}${where ? `, ${where}` : ""}`, ar: `${p.client}: ${p.title.ar || p.title.en}${whereAr ? `، ${whereAr}` : ""}` },
    description: { en: p.summary.en, ar: p.summary.ar || p.summary.en },
    image: p.images[0]?.src,
    type: "article",
  });
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const projects = await getProjects();
  const i = projects.findIndex((p) => p.slug === slug);
  if (i < 0) notFound();
  const lang = await getLang();
  const p = projects[i];
  const ar = lang === "ar";
  return (
    <>
      <JsonLd
        data={[
          projectSchema(p, lang),
          breadcrumbs(
            [
              { name: ar ? "الرئيسية" : "Home", path: "/" },
              { name: ar ? "المشاريع" : "Projects", path: "/projects" },
              { name: p.client, path: `/projects/${p.slug}` },
            ],
            lang
          ),
        ]}
      />
      <CaseStudy project={p} />
    </>
  );
}
