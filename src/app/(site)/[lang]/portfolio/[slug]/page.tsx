import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import { PageHero, CtaBand, StatusBadge } from "@/components/ui";
import { Reveal } from "@/components/Reveal";
import { ProjectVideo } from "@/components/ProjectVideo";
import { getProjects } from "@/lib/data";
import { langOnly, pageContext } from "@/lib/page-context";
import { LANGS, pagePath, projectPath } from "@/lib/routes";
import { absoluteUrl, safeUrl } from "@/lib/site";
import { projectImage, projectVideo } from "@/lib/visuals";

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const lang = await langOnly(params);
  const { slug } = await params;
  const p = (await getProjects({ publishedOnly: true })).find((x) => x.slug === slug);
  if (!p) return { title: "DONE WEB", robots: { index: false } };
  const t = p[lang];
  const path = projectPath(lang, slug);
  return {
    title: `${p.name} | DONE WEB`,
    description: t.summary,
    alternates: {
      canonical: absoluteUrl(path),
      languages: { ...Object.fromEntries(LANGS.map((l) => [l, absoluteUrl(projectPath(l, slug))])), "x-default": absoluteUrl(projectPath("en", slug)) },
    },
    openGraph: { title: `${p.name} | DONE WEB`, description: t.summary, url: absoluteUrl(path), siteName: "DONE WEB", type: "website", images: [absoluteUrl(lang === "fr" ? "/og-image-v2.png" : "/og-image-en-v2.png")] },
    robots: { index: true, follow: true },
  };
}

export default async function ProjectDetail({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, dict } = await pageContext(params);
  const { slug } = await params;
  const projects = await getProjects({ publishedOnly: true });
  const p = projects.find((x) => x.slug === slug);
  if (!p) notFound();
  const t = p[lang];
  const pp = dict.portfolioPage;
  const img = projectImage(p);
  const video = projectVideo(p, lang);
  const url = safeUrl(p.url);
  const others = projects.filter((x) => x.slug !== slug).slice(0, 3);
  return (
    <>
      <PageHero eyebrow={t.domain} title={p.name} intro={t.summary}>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <StatusBadge status={p.status} label={pp.statuses[p.status]} />
          <Link href={pagePath(lang, "portfolio")} className="btn border border-white/20 text-white"><ArrowLeft className="h-4 w-4" aria-hidden="true" />{dict.common.backToPortfolio}</Link>
        </div>
      </PageHero>
      <div className="bg-mist text-night">
        <div className="container-x py-14 sm:py-20">
          <Reveal className="grid gap-8 lg:grid-cols-[minmax(0,26rem)_1fr] lg:gap-12">
            <div className="relative overflow-hidden rounded-3xl bg-night shadow-[0_30px_70px_-30px_rgba(6,21,47,0.6)]">
              {video ? (
                <ProjectVideo video={video} alt={`${p.name} — ${t.summary}`} className="aspect-[3/4] sm:aspect-[4/5] lg:aspect-auto lg:h-full lg:min-h-[560px]" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={img.src} alt={`${p.name} — ${t.summary}`} width={800} height={600} decoding="async" className="h-full w-full object-cover" />
              )}
            </div>
            <div>
              <div className="space-y-4 text-[1.02rem] leading-relaxed text-slate-soft">
                {t.description.split(/\n\n+/).map((para, i) => <p key={i}>{para}</p>)}
              </div>
              <h2 className="mt-8 text-sm font-bold uppercase tracking-[0.12em]">{pp.problem}</h2>
              <p className="mt-2 text-slate-soft">{t.problem}</p>
              <h2 className="mt-8 text-sm font-bold uppercase tracking-[0.12em]">{pp.features}</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {t.features.map((f) => <li key={f} className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold ring-1 ring-[#dbe5f6]">{f}</li>)}
              </ul>
              {p.tech.length > 0 && (<><h2 className="mt-8 text-sm font-bold uppercase tracking-[0.12em]">{pp.technologies}</h2><p className="mt-2 text-slate-soft">{p.tech.join(" · ")}</p></>)}
              <div className="mt-9 flex flex-wrap gap-3">
                {url && <a href={url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">{dict.common.visitProject}<ExternalLink className="h-4 w-4" aria-hidden="true" /></a>}
                <Link href={pagePath(lang, "quote")} className="btn border border-[#c9d6ee] text-night">{dict.common.requestQuote}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
              </div>
            </div>
          </Reveal>
          {others.length > 0 && (
            <Reveal className="mt-16">
              <h2 className="text-2xl font-extrabold">{dict.common.otherProjects}</h2>
              <ul className="mt-5 grid gap-4 md:grid-cols-3">
                {others.map((o) => (
                  <li key={o.slug}><Link href={projectPath(lang, o.slug)} className="card-light block h-full p-5 transition hover:-translate-y-1"><p className="text-xs font-bold uppercase tracking-[0.12em] text-electric">{o[lang].domain}</p><h3 className="mt-1 font-extrabold">{o.name}</h3><p className="mt-1 text-sm text-slate-soft">{o[lang].summary}</p><span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-electric">{dict.common.projectDetails}<ArrowRight className="h-4 w-4" aria-hidden="true" /></span></Link></li>
                ))}
              </ul>
            </Reveal>
          )}
        </div>
      </div>
      <CtaBand title={dict.common.similarProject} text={dict.finalCta.text} buttonLabel={dict.finalCta.button} href={pagePath(lang, "quote")} />
    </>
  );
}
