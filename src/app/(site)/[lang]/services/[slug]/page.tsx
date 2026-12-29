import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, ChevronDown } from "lucide-react";
import { PageHero, CtaBand } from "@/components/ui";
import { Reveal } from "@/components/Reveal";
import { getServices } from "@/lib/data";
import { absoluteUrl } from "@/lib/site";
import { langOnly, pageContext } from "@/lib/page-context";
import { LANGS, pagePath, servicePath } from "@/lib/routes";
import { serviceImage } from "@/lib/visuals";

const CATEGORY: Record<string, string> = { web: "website", app: "app", ai: "ai", web3: "web3", design: "design", maintenance: "maintenance" };

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const lang = await langOnly(params);
  const { slug } = await params;
  const s = (await getServices({ activeOnly: true })).find((x) => x.slug === slug);
  if (!s) return { title: "DONEVA WEB", robots: { index: false } };
  const t = s[lang];
  const path = servicePath(lang, slug);
  return {
    title: `${t.title} | DONEVA WEB`,
    description: t.summary || t.description.slice(0, 160),
    alternates: {
      canonical: absoluteUrl(path),
      languages: { ...Object.fromEntries(LANGS.map((l) => [l, absoluteUrl(servicePath(l, slug))])), "x-default": absoluteUrl(servicePath("en", slug)) },
    },
    openGraph: { title: `${t.title} | DONEVA WEB`, description: t.summary, url: absoluteUrl(path), siteName: "DONEVA WEB", type: "website", images: [absoluteUrl(lang === "fr" ? "/og-fr-v6.jpg" : "/og-en-v6.jpg")] },
    robots: { index: true, follow: true },
  };
}

export default async function ServiceDetail({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, dict } = await pageContext(params);
  const { slug } = await params;
  const services = await getServices({ activeOnly: true });
  const idx = services.findIndex((x) => x.slug === slug);
  if (idx < 0) notFound();
  const s = services[idx];
  const t = s[lang];
  const d = dict.serviceDetail;
  const cat = CATEGORY[s.slug] ?? "other";
  const faq = [...((d.faqBySlug as Record<string, { q: string; a: string }[]>)[s.slug] ?? []), ...d.faqCommon];
  const related = services.filter((x) => x.slug !== slug).slice(0, 3);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Service", name: t.title, description: t.description, provider: { "@type": "Organization", name: "DONEVA WEB", url: absoluteUrl(`/${lang}`) }, url: absoluteUrl(servicePath(lang, slug)) },
      { "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ],
  };
  return (
    <>
      <PageHero eyebrow={dict.servicesPage.eyebrow} title={t.title} intro={t.summary}>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href={`${pagePath(lang, "quote")}?service=${cat}`} className="btn btn-primary">{dict.servicesPage.quoteFor}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          <Link href={pagePath(lang, "services")} className="btn border border-white/20 text-white"><ArrowLeft className="h-4 w-4" aria-hidden="true" />{d.back}</Link>
        </div>
      </PageHero>
      <div className="bg-mist text-night">
        <div className="container-x py-14 sm:py-20">
          <Reveal className="grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
            <div className="overflow-hidden rounded-3xl shadow-[0_30px_70px_-30px_rgba(6,21,47,0.6)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={serviceImage(s)} alt={t.title} width={800} height={600} decoding="async" className="h-auto w-full" />
            </div>
            <div>
              <p className="text-lg leading-relaxed text-slate-soft">{t.description}</p>
              <h2 className="mt-7 text-sm font-bold uppercase tracking-[0.12em]">{d.benefits}</h2>
              <ul className="mt-3 space-y-2">
                {t.benefits.map((b) => (<li key={b} className="flex gap-3"><Check className="mt-1 h-4 w-4 shrink-0 text-electric" aria-hidden="true" /><span>{b}</span></li>))}
              </ul>
            </div>
          </Reveal>
          <Reveal className="mt-14">
            <h2 className="text-2xl font-extrabold">{d.features}</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {t.features.map((f) => (<li key={f} className="card-light flex items-center gap-3 px-5 py-4 font-semibold"><span className="h-2 w-2 shrink-0 rounded-full bg-sky" aria-hidden="true" />{f}</li>))}
            </ul>
          </Reveal>
          {s.slug !== "maintenance" && (
            <Reveal className="mt-14">
              <div className="rounded-2xl border border-electric/30 bg-white p-6">
                <h2 className="text-xl font-extrabold">{d.guaranteeTitle}</h2>
                <p className="mt-2 text-slate-soft">{s.slug === "design" ? d.guaranteeDesign : d.guaranteeDev}</p>
                <Link href={pagePath(lang, "guarantees")} className="mt-3 inline-flex items-center gap-1 font-semibold text-electric">{d.guaranteeLink}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
              </div>
            </Reveal>
          )}
          <Reveal className="mt-14">
            <h2 className="text-2xl font-extrabold">{d.howTitle}</h2>
            <ol className="mt-5 grid gap-4 md:grid-cols-3">
              {d.how.map((h, i) => (
                <li key={h.t} className="card-light p-6"><span className="text-3xl font-extrabold text-electric">0{i + 1}</span><h3 className="mt-2 text-lg font-extrabold">{h.t}</h3><p className="mt-2 text-sm leading-relaxed text-slate-soft">{h.p}</p></li>
              ))}
            </ol>
          </Reveal>
          <Reveal className="mt-14 max-w-3xl">
            <h2 className="text-2xl font-extrabold">{d.faqTitle}</h2>
            <div className="mt-5 space-y-3">
              {faq.map((f) => (
                <details key={f.q} className="card-light group p-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold">{f.q}<ChevronDown className="h-5 w-5 shrink-0 text-electric transition group-open:rotate-180" aria-hidden="true" /></summary>
                  <p className="mt-3 leading-relaxed text-slate-soft">{f.a}</p>
                </details>
              ))}
            </div>
          </Reveal>
          {related.length > 0 && (
            <Reveal className="mt-14">
              <h2 className="text-2xl font-extrabold">{d.relatedTitle}</h2>
              <ul className="mt-5 grid gap-4 md:grid-cols-3">
                {related.map((r) => (
                  <li key={r.slug}><Link href={servicePath(lang, r.slug)} className="card-light block h-full p-5 transition hover:-translate-y-1"><h3 className="font-extrabold">{r[lang].title}</h3><p className="mt-1 text-sm text-slate-soft">{r[lang].summary}</p><span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-electric">{d.discover}<ArrowRight className="h-4 w-4" aria-hidden="true" /></span></Link></li>
                ))}
              </ul>
            </Reveal>
          )}
        </div>
      </div>
      <CtaBand title={dict.finalCta.title} text={dict.finalCta.text} buttonLabel={dict.finalCta.button} href={`${pagePath(lang, "quote")}?service=${cat}`} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
