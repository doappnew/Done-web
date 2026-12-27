import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Reveal } from "../Reveal";
import { ServiceIcon } from "../ServiceIcon";
import { SectionTitle } from "../ui";
import { Aurora } from "../Aurora";
import { servicePath, type Lang } from "@/lib/routes";
import type { Dict } from "@/lib/dictionaries/fr";
import type { ServiceRow } from "@/lib/data";
import { serviceIconKey } from "@/lib/visuals";

export function ServicesGrid({ lang, dict, services }: { lang: Lang; dict: Dict; services: ServiceRow[] }) {
  return (
    <section className="relative overflow-hidden bg-night py-16 sm:py-24" aria-labelledby="services-title">
      <Aurora />
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
      <div className="container-x relative">
        <Reveal>
          <SectionTitle id="services-title" title={dict.servicesSection.title} subtitle={dict.servicesSection.subtitle} />
        </Reveal>
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-6 lg:gap-6">
          {services.map((s, i) => {
            const t = s[lang];
            return (
              <li key={s.id} className={i < 2 ? "lg:col-span-3" : i === 5 ? "lg:col-span-6" : "lg:col-span-2"}>
                <Reveal delay={(i % 3) * 80} className="h-full">
                  <article className={`card-dark ${i % 2 ? "card-tint-b" : "card-tint-a"} shine-hover group relative flex h-full flex-col rounded-[1.75rem] p-7 transition duration-300 hover:-translate-y-1 hover:border-sky/70 hover:shadow-[0_26px_60px_-18px_rgba(0,140,255,0.7)]`}>
                    <span className="absolute right-6 top-3 font-display text-7xl font-extrabold leading-none outline-text opacity-70" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="flex h-[4.5rem] w-[4.5rem] shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-electric/30 to-sky/10 ring-1 ring-sky/35 icon-glow transition duration-300 group-hover:scale-105">
                      <ServiceIcon name={serviceIconKey(s.slug, s.illustration)} className="h-10 w-10" />
                    </span>
                    <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-sky">{String(i + 1).padStart(2, "0")}</p>
                    <h3 className="mt-1 text-[1.35rem] font-bold leading-snug text-white">{t.title}</h3>
                    <p className="mt-2 text-[0.95rem] leading-snug text-white/75">{t.summary}</p>
                    <ul className="mt-4 space-y-2">
                      {t.benefits.slice(0, 3).map((b) => (
                        <li key={b} className="flex gap-2.5 text-sm leading-snug text-white/85">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-sky" aria-hidden="true" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                    <Link
                      href={servicePath(lang, s.slug)}
                      className="mt-6 inline-flex items-center gap-2 pt-1 text-sm font-bold text-sky after:absolute after:inset-0 after:content-[''] hover:text-white"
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
