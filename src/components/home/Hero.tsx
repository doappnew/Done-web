import Link from "next/link";
import { ArrowRight, MessageCircle, Rocket } from "lucide-react";
import { pagePath, type Lang } from "@/lib/routes";
import type { Dict } from "@/lib/dictionaries/fr";
import { Aurora } from "../Aurora";
import { OrbitArt } from "../Art";

export function Hero({ lang, dict }: { lang: Lang; dict: Dict }) {
  const h = dict.hero;
  return (
    <section className="bg-hero relative overflow-hidden pt-[76px] lg:pt-[88px]" aria-labelledby="hero-title">
      <Aurora />
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="container-x relative">
        <div className="relative flex flex-col lg:block lg:min-h-[540px] xl:min-h-[600px]">
          {/* Illustration (à droite sur grand écran, sous le texte sur mobile) */}
          <div className="pointer-events-none relative order-2 -mx-5 mt-4 sm:-mx-8 lg:absolute lg:-right-20 lg:top-0 lg:mx-0 lg:mt-0 lg:w-[62%] xl:-right-28 xl:w-[60%]">
            <div className="absolute inset-[10%] rounded-full bg-electric/35 blur-[90px]" aria-hidden="true" />
            <OrbitArt className="absolute left-1/2 top-1/2 w-[112%] max-w-none -translate-x-1/2 -translate-y-1/2" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero-accueil-v3.webp"
              alt={h.imageAlt}
              width={1200}
              height={900}
              fetchPriority="high"
              decoding="async"
              className="relative h-auto w-full"
              style={{
                // Fond fondu dans le bleu marine du site : les bords de l'image s'effacent progressivement.
                WebkitMaskImage:
                  "linear-gradient(to right, transparent, #000 12%, #000 94%, transparent), linear-gradient(to bottom, transparent, #000 8%, #000 90%, transparent)",
                maskImage:
                  "linear-gradient(to right, transparent, #000 12%, #000 94%, transparent), linear-gradient(to bottom, transparent, #000 8%, #000 90%, transparent)",
                WebkitMaskComposite: "source-in",
                maskComposite: "intersect",
              }}
            />
          </div>

          <div className="relative z-10 order-1 flex flex-col pb-10 pt-10 sm:pt-14 lg:max-w-[55%] lg:pb-20 lg:pt-14">
            <span className="inline-flex w-fit items-center gap-2.5 rounded-full border border-sky/35 bg-[#0a2a63]/70 px-4 py-2 text-[0.82rem] font-semibold text-white shadow-[0_0_30px_-4px_rgba(0,191,255,0.65)] backdrop-blur sm:text-sm">
              <Rocket className="h-4 w-4 text-sky" aria-hidden="true" />
              {h.badge}
            </span>

            <h1 id="hero-title" className="mt-6 text-[2.35rem] font-extrabold leading-[1.08] tracking-tight xs:text-[2.7rem] sm:text-[3.4rem] lg:text-[clamp(2.4rem,3.3vw+0.4rem,3.9rem)]">
              <span className="block">{h.title1}</span>
              <span className="gradient-text block pb-1">{h.title2}</span>
            </h1>

            <p className="mt-6 max-w-[40rem] text-[1.02rem] leading-[1.7] text-white/90 sm:text-lg">{h.description}</p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href={pagePath(lang, "services")} className="btn btn-primary !min-h-14 !px-7">
                <Rocket className="h-[18px] w-[18px]" aria-hidden="true" />
                {dict.common.discoverServices}
                <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
              </Link>
              <Link href={pagePath(lang, "quote")} className="btn btn-ghost !min-h-14 !px-7">
                <MessageCircle className="h-[18px] w-[18px]" aria-hidden="true" />
                {dict.common.startProject}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
