import Link from "next/link";
import { ArrowRight, Gem, Globe, Headset, MessageCircle, MessagesSquare, Puzzle, Rocket } from "lucide-react";
import { pagePath, type Lang } from "@/lib/routes";
import type { Dict } from "@/lib/dictionaries/fr";
import { Aurora } from "../Aurora";
import { OrbitArt } from "../Art";
import { FestiveGreeting, FestiveLayer } from "../Festive";

const CHIP_ICONS = [Gem, Puzzle, MessagesSquare, Headset, Globe];
const CHIP_POS = [
  "left-[3%] -top-5 animate-float",
  "-right-3 top-[14%] [animation-delay:1.4s] animate-float",
  "right-[8%] -bottom-5 [animation-delay:2.6s] animate-float",
];

export function Hero({ lang, dict }: { lang: Lang; dict: Dict }) {
  const h = dict.hero;
  const chips = dict.trust.items.slice(0, 3);
  return (
    <section className="bg-hero relative overflow-hidden pt-[84px] lg:pt-[104px]" aria-labelledby="hero-title">
      <Aurora />
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="beam beam-a" aria-hidden="true" />
      <div className="beam beam-b" aria-hidden="true" />
      <FestiveLayer />
      <div className="container-x relative">
        <div className="grid items-center gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-4 lg:min-h-[680px]">
          <div className="relative z-10 order-1 pb-6 pt-8 sm:pt-12 lg:pb-16">
            <FestiveGreeting lang={lang} />
            <span className="inline-flex w-fit items-center gap-2.5 rounded-full border border-sky/40 bg-[#173b70]/70 px-4 py-2 text-[0.82rem] font-semibold text-white shadow-[0_0_34px_-4px_rgba(0,184,217,0.7)] backdrop-blur sm:text-sm">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-sky" />
              </span>
              {h.badge}
            </span>

            <h1 id="hero-title" className="hero-title font-display mt-7 text-[2.55rem] font-extrabold leading-[1.04] tracking-[-0.03em] xs:text-[3rem] sm:text-[4rem] lg:text-[clamp(3rem,4.6vw+0.2rem,5.4rem)]">
              <span className="block">{h.title1}</span>
              <span className="gradient-text block pb-2">{h.title2}</span>
            </h1>

            <p className="hero-desc mt-6 max-w-[38rem] text-[1.05rem] leading-[1.75] text-white/85 sm:text-lg">{h.description}</p>

            <div className="hero-actions mt-10 flex flex-col gap-3.5 sm:flex-row sm:flex-wrap">
              <Link href={pagePath(lang, "services")} className="btn btn-primary !min-h-[3.75rem] !px-8 text-base">
                <Rocket className="h-5 w-5" aria-hidden="true" />
                {dict.common.discoverServices}
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <Link href={pagePath(lang, "quote")} className="btn btn-ghost !min-h-[3.75rem] !px-8 text-base">
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                {dict.common.startProject}
              </Link>
            </div>
          </div>

          <div className="pointer-events-none relative order-2 -mx-5 sm:-mx-8 lg:mx-0">
            <div className="absolute inset-[6%] rounded-full bg-electric/40 blur-[100px]" aria-hidden="true" />
            <OrbitArt className="absolute left-1/2 top-1/2 w-[120%] max-w-none -translate-x-1/2 -translate-y-1/2" />
            <div className="relative mx-auto aspect-[16/10] w-[92%] max-w-[640px] overflow-hidden rounded-[2.5rem] border border-sky/40 shadow-[0_40px_90px_-30px_rgba(37,99,235,0.8),0_0_0_1px_rgba(255,255,255,0.08)_inset] lg:w-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/hero-accueil-v6.webp"
                alt={h.imageAlt}
                width={1400}
                height={788}
                fetchPriority="high"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover object-[50%_50%]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-night/70 via-transparent to-electric/10" aria-hidden="true" />
            </div>
            {chips.map((label, i) => {
              const Icon = CHIP_ICONS[i % CHIP_ICONS.length];
              return (
                <span
                  key={label}
                  className={`glass absolute hidden items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-bold text-white md:flex ${CHIP_POS[i]}`}
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-electric to-sky">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  {label}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
