import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Reveal } from "../Reveal";
import { ServiceIcon } from "../ServiceIcon";
import { SectionTitle } from "../ui";
import { servicePath, type Lang } from "@/lib/routes";
import type { Dict } from "@/lib/dictionaries/fr";
import type { ServiceRow } from "@/lib/data";
import { serviceIconKey } from "@/lib/visuals";

export function ServicesGrid({ lang, dict, services }: { lang: Lang; dict: Dict; services: ServiceRow[] }) {
  return (
    <section className="relative overflow-hidden bg-mist py-16 sm:py-24" aria-labelledby="services-title">
      <div className="pattern-dots pointer-events-none absolute inset-0" aria-hidden="true" />
      <span className="pointer-events-none absolute -left-28 top-24 h-96 w-96 rounded-full bg-violet/10 blur-3xl" aria-hidden="true" />
      <span className="pointer-events-none absolute -right-28 bottom-10 h-96 w-96 rounded-full bg-sky/15 blur-3xl" aria-hidden="true" />
      <div className="container-x relative">
        <Reveal>
          <SectionTitle id="services-title" dark={false} title={dict.servicesSection.title} subtitle={dict.servicesSection.subtitle} />
        </Reveal>
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-6 lg:gap-6">
          {services.map((s, i) => {
            const t = s[lang];
            return (
              <li key={s.id} className={i < 2 ? "lg:col-span-3" : i === 5 ? "lg:col-span-6" : "lg:col-span-2"}>
                <Reveal delay={(i % 3) * 80} className="h-full">
                  <article className="card-light-art group relative flex h-full flex-col !rounded-[1.75rem] p-7">
                    <span className="absolute right-6 top-3 font-display text-7xl font-extrabold leading-none outline-text opacity-70" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="flex h-[4.5rem] w-[4.5rem] shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-night to-night-3 ring-1 ring-electric/30 shadow-[0_14px_30px_-10px_rgba(37,99,235,0.7)] transition duration-300 group-hover:scale-105">
                      <ServiceIcon name={serviceIconKey(s.slug, s.illustration)} className="h-10 w-10" />
                    </span>
                    <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-electric">{String(i + 1).padStart(2, "0")}</p>
                    <h3 className="mt-1 text-[1.35rem] font-bold leading-snug text-night">{t.title}</h3>
                    <p className="mt-2 text-[0.95rem] leading-snug text-slate-soft">{t.summary}</p>
                    <ul className="mt-4 space-y-2">
                      {t.benefits.slice(0, 3).map((b) => (
                        <li key={b} className="flex gap-2.5 text-sm leading-snug text-ink/90">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-electric" aria-hidden="true" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                    <Link
                      href={servicePath(lang, s.slug)}
                      className="mt-6 inline-flex items-center gap-2 pt-1 text-sm font-bold text-electric after:absolute after:inset-0 after:content-[''] hover:text-night"
                    >
                      {dict.common.discoverService}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </Link>
                  </article>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
