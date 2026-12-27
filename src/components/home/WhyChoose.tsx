import Link from "next/link";
import { BadgeCheck, Compass, MessagesSquare, Sparkles, Target, UserCheck } from "lucide-react";
import { Reveal } from "../Reveal";
import { Gem as GemOrn } from "../Art";
import { pagePath, type Lang } from "@/lib/routes";
import type { Dict } from "@/lib/dictionaries/fr";

const ICONS = [UserCheck, Sparkles, Target, BadgeCheck, MessagesSquare, Compass];

export function WhyChoose({ lang, dict }: { lang: Lang; dict: Dict }) {
  const w = dict.why;
  return (
    <section className="wave-top relative overflow-hidden bg-white py-16 text-night sm:py-24" aria-labelledby="why-title">
      <div className="pattern-dots pointer-events-none absolute inset-0" aria-hidden="true" />
      <span className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-sky/15 blur-3xl" aria-hidden="true" />
      <span className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-electric/10 blur-3xl" aria-hidden="true" />
      <div className="container-x relative">
        <div className="grid items-start gap-10 lg:grid-cols-[1fr_340px] lg:gap-14">
          <div>
            <Reveal>
              <div className="flex items-center gap-2" aria-hidden="true"><GemOrn /><span className="h-px w-14 bg-gradient-to-r from-sky to-transparent" /></div>
              <h2 id="why-title" className="mt-3 text-[2rem] font-extrabold leading-tight tracking-tight sm:text-[2.6rem]">
                {w.title} <span className="gradient-text">DONE WEB</span> ?
              </h2>
              <p className="mt-3 max-w-2xl text-base text-slate-soft sm:text-lg">{w.subtitle}</p>
            </Reveal>
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {w.items.map((item, i) => {
                const Icon = ICONS[i % ICONS.length];
                return (
                  <li key={item.title} className="h-full">
                    <Reveal delay={(i % 3) * 70} className="h-full">
                      <div className="card-light-art group relative h-full overflow-hidden p-5">
                        <span className="pointer-events-none absolute -right-1 -top-3 text-[3.2rem] font-extrabold leading-none text-electric/[0.06]" aria-hidden="true">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-electric to-sky text-white shadow-[0_10px_26px_-6px_rgba(37,99,235,0.85),0_0_0_1px_rgba(255,255,255,0.35)_inset] transition duration-300 group-hover:scale-110 group-hover:-rotate-3">
                          <Icon className="h-6 w-6" strokeWidth={1.8} aria-hidden="true" />
                        </span>
                        <h3 className="mt-4 text-[1.05rem] font-bold leading-snug">{item.title}</h3>
                        <p className="mt-1.5 text-[0.92rem] leading-relaxed text-slate-soft">{item.text}</p>
                      </div>
                    </Reveal>
                  </li>
                );
              })}
            </ul>
          </div>

          <Reveal delay={120}>
            <aside className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#CFE6FF] via-[#BFE0FF] to-[#A9D4FF] p-7 sm:p-8">
              <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/50 blur-2xl" aria-hidden="true" />
              <Target className="relative h-16 w-16 text-electric" strokeWidth={1.4} aria-hidden="true" />
              <p className="relative mt-4 text-xl font-extrabold leading-snug">{w.ctaTitle}</p>
              <Link href={pagePath(lang, "quote")} className="btn btn-dark relative mt-6 w-full sm:w-auto">
                {w.ctaButton}
                <span aria-hidden="true">→</span>
              </Link>
            </aside>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
