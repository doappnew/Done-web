import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { PageHero, CtaBand } from "@/components/ui";
import { Reveal } from "@/components/Reveal";
import { buildMetadata } from "@/lib/metadata";
import { getServices } from "@/lib/data";
import { getDict } from "@/lib/i18n";
import { langOnly, pageContext } from "@/lib/page-context";
import { pagePath, servicePath } from "@/lib/routes";
import { serviceImage } from "@/lib/visuals";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langOnly(params);
  return buildMetadata(lang, "services", await getDict(lang));
}

const CATEGORY: Record<string, string> = { web: "website", app: "app", ai: "ai", web3: "web3", design: "design", maintenance: "maintenance" };

export default async function ServicesPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang, dict } = await pageContext(params);
  const services = await getServices({ activeOnly: true });
  const sp = dict.servicesPage;
  return (
    <>
      <PageHero eyebrow={sp.eyebrow} title={sp.title} intro={sp.intro} />
      <div className="bg-mist text-night">
        <div className="container-x space-y-16 py-16 sm:space-y-24 sm:py-24">
          {services.length === 0 && <p className="text-center text-slate-soft">{sp.empty}</p>}
          {services.map((s, i) => {
            const t = s[lang];
            const cat = CATEGORY[s.slug] ?? "other";
            return (
              <section key={s.id} id={s.slug} aria-labelledby={`svc-${s.slug}`} className="scroll-mt-28">
                <Reveal className={`grid items-center gap-8 lg:grid-cols-2 lg:gap-14 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
                  <div className="overflow-hidden rounded-3xl shadow-[0_30px_70px_-30px_rgba(6,21,47,0.6)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={serviceImage(s)} alt={t.title} width={800} height={600} loading={i < 1 ? "eager" : "lazy"} decoding="async" className="h-auto w-full" />
                  </div>
                  <div>
                    <p className="text-sm font-bold uppercase tracking-[0.14em] text-electric">0{i + 1}</p>
                    <h2 id={`svc-${s.slug}`} className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{t.title}</h2>
                    <p className="mt-4 text-lg leading-relaxed text-slate-soft">{t.description}</p>
                    <h3 className="mt-6 text-sm font-bold uppercase tracking-[0.12em]">{sp.benefits}</h3>
                    <ul className="mt-3 space-y-2">
                      {t.benefits.map((b) => (
                        <li key={b} className="flex gap-3"><Check className="mt-1 h-4 w-4 shrink-0 text-electric" aria-hidden="true" /><span>{b}</span></li>
                      ))}
                    </ul>
                    <h3 className="mt-6 text-sm font-bold uppercase tracking-[0.12em]">{sp.features}</h3>
                    <ul className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
                      {t.features.map((f) => (
                        <li key={f} className="flex gap-2.5 text-[0.95rem]"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky" aria-hidden="true" />{f}</li>
                      ))}
                    </ul>
                    <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                      <Link href={`${pagePath(lang, "quote")}?service=${cat}`} className="btn btn-primary">
                        {sp.quoteFor}<ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <Link href={servicePath(lang, s.slug)} className="font-semibold text-electric underline-offset-4 hover:underline">{dict.common.discoverService}</Link>
                    </div>
                  </div>
                </Reveal>
              </section>
            );
          })}
        </div>
      </div>
      <CtaBand title={dict.finalCta.title} text={dict.finalCta.text} buttonLabel={dict.finalCta.button} href={pagePath(lang, "quote")} />
    </>
  );
}
