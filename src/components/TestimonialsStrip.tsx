import { Quote, Star } from "lucide-react";
import { Reveal } from "./Reveal";
import { SectionTitle } from "./ui";
import type { TestimonialRow } from "@/lib/data";
import type { Lang } from "@/lib/routes";

export function pickQuote(t: TestimonialRow, lang: Lang): string {
  const primary = lang === "fr" ? t.quote_fr : t.quote_en;
  return primary.trim() || (lang === "fr" ? t.quote_en : t.quote_fr).trim();
}

export function TestimonialCards({ testimonials, lang, dark = true }: { testimonials: TestimonialRow[]; lang: Lang; dark?: boolean }) {
  return (
    <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {testimonials.map((t, i) => (
        <li key={t.id}>
          <Reveal delay={(i % 3) * 80} className="h-full">
            <figure className={`${dark ? "card-dark" : "card-light"} flex h-full flex-col rounded-2xl p-7`}>
              <div className="flex items-center justify-between">
                <Quote className="h-8 w-8 text-sky" aria-hidden="true" />
                {t.rating ? (
                  <span className="flex gap-0.5" role="img" aria-label={`${t.rating}/5`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} className={`h-5 w-5 ${n <= (t.rating ?? 0) ? "fill-amber-400 text-amber-400" : "text-white/25"}`} aria-hidden="true" />
                    ))}
                  </span>
                ) : null}
              </div>
              <blockquote className={`mt-4 flex-1 text-[1.02rem] leading-relaxed ${dark ? "text-white/90" : "text-night"}`}>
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
      ))}
    </ul>
  );
}

/** Bandeau d'accueil : ne s'affiche que s'il existe au moins un avis publié et vérifié. */
export function TestimonialsStrip({ lang, title, testimonials }: { lang: Lang; title: string; testimonials: TestimonialRow[] }) {
  if (testimonials.length === 0) return null;
  return (
    <section className="bg-night-2 py-16 sm:py-20" aria-labelledby="reviews-title">
      <div className="container-x">
        <SectionTitle id="reviews-title" title={title} />
        <div className="mt-10">
          <TestimonialCards testimonials={testimonials.slice(0, 3)} lang={lang} />
        </div>
      </div>
    </section>
  );
}
