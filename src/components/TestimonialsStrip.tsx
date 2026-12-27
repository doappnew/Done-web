import { Quote, Star } from "lucide-react";
import { Reveal } from "./Reveal";
import { SectionTitle } from "./ui";
import type { TestimonialRow } from "@/lib/data";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { pagePath, type Lang } from "@/lib/routes";

export function pickQuote(t: TestimonialRow, lang: Lang): string {
  const primary = lang === "fr" ? t.quote_fr : t.quote_en;
  return primary.trim() || (lang === "fr" ? t.quote_en : t.quote_fr).trim();
}

export function TestimonialCards({ testimonials, lang, dark: darkProp = true, clamp = false, alternate = false }: { testimonials: TestimonialRow[]; lang: Lang; dark?: boolean; clamp?: boolean; alternate?: boolean }) {
  return (
    <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {testimonials.map((t, i) => {
        const dark = alternate ? i % 2 === 1 : darkProp;
        return (
        <li key={t.id}>
          <Reveal delay={(i % 3) * 80} className="h-full">
            <figure className={`${alternate ? (dark ? "card-blue" : "card-light-art") : dark ? "card-dark" : "card-light-art"} flex h-full flex-col !rounded-2xl p-7`}>
              <div className="flex items-center justify-between">
                <Quote className={`h-8 w-8 ${dark ? "text-sky" : "text-electric"}`} aria-hidden="true" />
                {t.rating ? (
                  <span className="flex gap-0.5" role="img" aria-label={`${t.rating}/5`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} className={`h-5 w-5 ${n <= (t.rating ?? 0) ? "fill-amber-400 text-amber-400" : dark ? "text-white/25" : "text-slate-300"}`} aria-hidden="true" />
                    ))}
                  </span>
                ) : null}
              </div>
              <blockquote className={`mt-4 flex-1 text-[1.02rem] leading-relaxed ${dark ? "text-white/90" : "text-night"} ${clamp ? "line-clamp-6" : ""}`}>
                {pickQuote(t, lang)}
              </blockquote>
              <figcaption className="mt-6">
                <span className={`block font-bold ${dark ? "text-white" : "text-night"}`}>{t.author}</span>
                {(t.role || t.company) && (
                  <span className={`text-sm ${dark ? "text-white/65" : "text-slate-soft"}`}>
                    {[t.role, t.company].filter(Boolean).join(" · ")}
                  </span>
                )}
              </figcaption>
            </figure>
          </Reveal>
        </li>
        );
      })}
    </ul>
  );
}

/** Aperçu d'accueil : quelques avis réels (publiés et vérifiés) et un bouton pour tous les lire. */
export function TestimonialsStrip({ lang, title, testimonials, buttonLabel }: { lang: Lang; title: string; testimonials: TestimonialRow[]; buttonLabel: string }) {
  if (testimonials.length === 0) return null;
  return (
    <section className="relative overflow-hidden bg-blue-a py-16 sm:py-24" aria-labelledby="reviews-title">
      <div className="pattern-white pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="container-x relative">
        <SectionTitle id="reviews-title" title={title} />
        <div className="mt-10">
          <TestimonialCards testimonials={testimonials.slice(0, 3)} lang={lang} dark={false} clamp alternate />
        </div>
        <div className="mt-10 text-center">
          <Link href={pagePath(lang, "reviews")} className="btn btn-dark !min-h-[3.5rem] !bg-white !px-8 !text-night hover:!bg-mist">
            {buttonLabel} ({testimonials.length})
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
