import Link from "next/link";
import { Reveal } from "../Reveal";
import { ServiceIcon } from "../ServiceIcon";
import { ArrowCircle, SectionTitle } from "../ui";
import { Aurora } from "../Aurora";
import { pagePath, type Lang } from "@/lib/routes";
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
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {services.map((s, i) => {
            const t = s[lang];
            return (
              <li key={s.id}>
                <Reveal delay={(i % 3) * 80} className="h-full">
                  <Link
                    href={pagePath(lang, "services", s.slug)}
                    className="card-dark shine-hover group flex h-full items-center gap-5 rounded-2xl p-5 transition duration-300 hover:-translate-y-1 hover:border-sky/70 hover:shadow-[0_18px_44px_-16px_rgba(0,140,255,0.55)] sm:p-6"
                    aria-label={`${t.title} — ${dict.common.learnMore}`}
                  >
                    <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-electric/30 to-sky/10 ring-1 ring-sky/35 icon-glow transition duration-300 group-hover:scale-105">
                      <ServiceIcon name={serviceIconKey(s.slug, s.illustration)} className="h-10 w-10" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-lg font-bold leading-snug text-white">{t.title}</span>
                      <span className="mt-1 block text-[0.92rem] leading-snug text-white/75">{t.summary}</span>
                    </span>
                    <ArrowCircle />
                  </Link>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
