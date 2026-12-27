import type { Metadata } from "next";
import { PageHero, CtaBand } from "@/components/ui";
import { Reveal } from "@/components/Reveal";
import { buildMetadata } from "@/lib/metadata";
import { getDict } from "@/lib/i18n";
import { langOnly, pageContext } from "@/lib/page-context";
import { pagePath } from "@/lib/routes";
import { Logo } from "@/components/Logo";
import Link from "next/link";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langOnly(params);
  return buildMetadata(lang, "about", await getDict(lang));
}

export default async function AboutPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang, dict, settings } = await pageContext(params);
  const a = dict.aboutPage;
  const founderPhoto = settings.founder_photo_id;
  const founderName = settings.founder_name?.trim();
  const founderTitle = (lang === "fr" ? settings.founder_title_fr : settings.founder_title_en)?.trim();
  return (
    <>
      <PageHero eyebrow={a.eyebrow} title={a.title} intro={a.intro}>
        <p className="max-w-3xl text-lg leading-relaxed text-white/80">{a.intro2}</p>
      </PageHero>
      <div className="relative bg-mist text-night [background-image:radial-gradient(rgba(8,123,255,0.12)_1.2px,transparent_1.4px)] [background-size:26px_26px]">
        <div className="container-x space-y-20 py-16 sm:py-24">
          <div className="grid gap-6 md:grid-cols-2">
            {[{ t: a.visionTitle, p: a.vision }, { t: a.missionTitle, p: a.mission }].map((b) => (
              <Reveal key={b.t}>
                <div className="card-light-art h-full p-8">
                  <h2 className="text-2xl font-extrabold"><span className="gradient-text">{b.t}</span></h2>
                  <p className="mt-3 text-lg leading-relaxed text-slate-soft">{b.p}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <section aria-labelledby="values">
            <h2 id="values" className="text-3xl font-extrabold">{a.valuesTitle}</h2>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {a.values.map((v, i) => (
                <li key={v.title}>
                  <Reveal delay={(i % 4) * 60} className="h-full">
                    <div className="card-light-art h-full p-6">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-electric to-sky text-sm font-extrabold text-white">{i + 1}</span>
                      <h3 className="mt-4 text-lg font-bold">{v.title}</h3>
                      <p className="mt-1.5 text-[0.93rem] leading-relaxed text-slate-soft">{v.text}</p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ul>
          </section>

          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div className="overflow-hidden rounded-3xl shadow-[0_30px_70px_-30px_rgba(6,21,47,0.6)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/about-vision.svg" alt="" width={800} height={600} loading="lazy" className="h-auto w-full" />
            </div>
            <div className="space-y-8">
              <section>
                <h2 className="text-2xl font-extrabold">{a.expertiseTitle}</h2>
                <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                  {a.expertise.map((e) => <li key={e} className="flex gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky" aria-hidden="true" />{e}</li>)}
                </ul>
              </section>
              <section><h2 className="text-2xl font-extrabold">{a.methodTitle}</h2><p className="mt-3 leading-relaxed text-slate-soft">{a.method}</p></section>
              <section><h2 className="text-2xl font-extrabold">{a.independentTitle}</h2><p className="mt-3 leading-relaxed text-slate-soft">{a.independent}</p></section>
            </div>
          </div>

          <section aria-labelledby="founder" className="card-light-art grid items-center gap-8 p-8 md:grid-cols-[220px_1fr]">
            <div className="mx-auto aspect-square w-48 overflow-hidden rounded-3xl bg-gradient-to-br from-night-3 to-night md:w-full">
              {founderPhoto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/media/${founderPhoto}`} alt={founderName || a.founderTitle} width={400} height={400} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center"><Logo variant="compact" className="h-10 w-auto opacity-90" /></div>
              )}
            </div>
            <div>
              <h2 id="founder" className="text-2xl font-extrabold">{a.founderTitle}</h2>
              {founderName ? (
                <p className="mt-2 text-lg"><strong>{founderName}</strong>{founderTitle ? ` — ${founderTitle}` : ""}</p>
              ) : (
                <p className="mt-2 text-slate-soft">{a.founderPlaceholder}</p>
              )}
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href={pagePath(lang, "portfolio")} className="btn btn-dark !min-h-11 text-sm">{dict.nav.portfolio}</Link>
                <Link href={pagePath(lang, "contact")} className="btn border border-[#c9d6ee] !min-h-11 text-sm text-night">{dict.nav.contact}</Link>
              </div>
            </div>
          </section>
        </div>
      </div>
      <CtaBand title={a.ctaTitle} buttonLabel={dict.common.requestQuote} href={pagePath(lang, "quote")} />
    </>
  );
}
