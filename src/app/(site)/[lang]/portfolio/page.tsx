import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Info } from "lucide-react";
import { PageHero, CtaBand, StatusBadge } from "@/components/ui";
import { Reveal } from "@/components/Reveal";
import { buildMetadata } from "@/lib/metadata";
import { getProjects } from "@/lib/data";
import { getDict } from "@/lib/i18n";
import { langOnly, pageContext } from "@/lib/page-context";
import { pagePath, projectPath } from "@/lib/routes";
import { projectImage, projectVideo } from "@/lib/visuals";
import { ProjectVideo } from "@/components/ProjectVideo";
import { ReadMore } from "@/components/ReadMore";
import { safeUrl } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langOnly(params);
  return buildMetadata(lang, "portfolio", await getDict(lang));
}

export default async function PortfolioPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang, dict } = await pageContext(params);
  const projects = await getProjects({ publishedOnly: true });
  const pp = dict.portfolioPage;
  const anyIllustration = projects.some((p) => !projectImage(p).isReal);
  return (
    <>
      <PageHero eyebrow={pp.eyebrow} title={pp.title} intro={pp.intro} />
      <div className="bg-mist text-night">
        <div className="container-x space-y-14 py-16 sm:py-24">
          {projects.length === 0 && <p className="text-center text-slate-soft">{pp.empty}</p>}
          {projects.map((p) => {
            const t = p[lang];
            const img = projectImage(p);
            const slideSet = projectVideo(p, lang);
            const url = safeUrl(p.url);
            return (
              <Reveal key={p.id}>
                <article id={p.slug} className="card-light scroll-mt-28 overflow-hidden lg:grid lg:grid-cols-[minmax(0,26rem)_1fr]">
                  <div className="relative bg-night">
                    {slideSet ? (
                      <ProjectVideo video={slideSet} alt={`${p.name} — ${t.summary}`} className="aspect-[3/4] sm:aspect-[4/5] lg:aspect-auto lg:h-full lg:min-h-[560px]" />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={img.src} alt={`${p.name} — ${t.summary}`} width={800} height={600} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                    )}
                    {!slideSet && <div className="absolute left-4 top-4 z-10"><StatusBadge status={p.status} label={pp.statuses[p.status]} /></div>}
                  </div>
                  <div className="p-7 sm:p-10">
                    {slideSet && (
                      <div className="mb-3 w-fit rounded-full bg-night"><StatusBadge status={p.status} label={pp.statuses[p.status]} /></div>
                    )}
                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-electric">{t.domain}</p>
                    <h2 className="mt-2 text-3xl font-extrabold">{p.name}</h2>
                    <ReadMore text={t.description} more={dict.common.readMore} less={dict.common.readLess} className="mt-4 text-[1.02rem] leading-relaxed text-slate-soft" />
                    <h3 className="mt-6 text-sm font-bold uppercase tracking-[0.12em]">{pp.problem}</h3>
                    <p className="mt-2 text-slate-soft">{t.problem}</p>
                    <h3 className="mt-6 text-sm font-bold uppercase tracking-[0.12em]">{pp.features}</h3>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {t.features.map((f) => <li key={f} className="rounded-full bg-mist px-3 py-1.5 text-sm font-semibold ring-1 ring-[#dbe5f6]">{f}</li>)}
                    </ul>
                    {p.tech.length > 0 && (
                      <>
                        <h3 className="mt-6 text-sm font-bold uppercase tracking-[0.12em]">{pp.technologies}</h3>
                        <p className="mt-2 text-slate-soft">{p.tech.join(" · ")}</p>
                      </>
                    )}
                    <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                      {url && (
                        <a href={url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                          {dict.common.visitProject}<ExternalLink className="h-4 w-4" aria-hidden="true" />
                        </a>
                      )}
                      <Link href={projectPath(lang, p.slug)} className="font-semibold text-electric underline-offset-4 hover:underline">{dict.common.projectDetails}</Link>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
          {anyIllustration && (
            <p className="flex items-start gap-2 text-sm text-slate-soft"><Info className="mt-0.5 h-4 w-4 shrink-0 text-electric" aria-hidden="true" />{pp.notice}</p>
          )}
        </div>
      </div>
      <CtaBand title={pp.ctaTitle} text={pp.ctaText} buttonLabel={dict.common.requestQuote} href={pagePath(lang, "quote")} />
    </>
  );
}
