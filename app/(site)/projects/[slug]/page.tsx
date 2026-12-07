import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProjects } from "@/lib/data";
import { emirateName } from "@/lib/i18n";
import type { Project } from "@/lib/types";
import { CaseStudy } from "@/components/projects/CaseStudy";
import { getLang } from "@/lib/lang";
import { pageMeta } from "@/lib/seo";
import { breadcrumbs, projectSchema } from "@/lib/schema";
import { JsonLd } from "@/components/seo/JsonLd";

type Props = { params: Promise<{ slug: string }> };

/** "Corneliani Boutique, The Dubai Mall" — no repeated client or emirate, about 60 characters at most. */
function projectTitle(p: Project, lang: "en" | "ar") {
  const title = (lang === "ar" && p.title.ar) || p.title.en;
  const client = p.client;
  const name = title.toLowerCase().includes(client.toLowerCase()) ? title : `${client}: ${title}`;
  const loc = (lang === "ar" && p.location.ar) || p.location.en;
  const emirate = emirateName(p.emirate, lang);
  const where = [loc, loc.includes(emirate) || loc.includes(p.emirate) ? "" : emirate].filter(Boolean).join(lang === "ar" ? "، " : ", ");
  const full = where ? `${name}${lang === "ar" ? "، " : ", "}${where}` : name;
  return full.length <= 60 ? full : name;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = (await getProjects()).find((x) => x.slug === slug);
  if (!p) return {};
  const scope = { en: p.scope.en, ar: p.scope.ar || p.scope.en };
  return pageMeta({
    path: `/projects/${p.slug}`,
    title: { en: projectTitle(p, "en"), ar: projectTitle(p, "ar") },
    description: {
      en: `${p.summary.en} ${scope.en} by TANFEEZ, made in our Dubai factory.`,
      ar: `${p.summary.ar || p.summary.en} ${scope.ar} من تنفيذ، صُنعت في مصنعنا في دبي.`,
    },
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
