import Link from "next/link";
import { ArrowRight, Quote, Star } from "lucide-react";
import type { TestimonialRow } from "@/lib/data";
import { pickQuote } from "./TestimonialsStrip";
import { pagePath, type Lang } from "@/lib/routes";

/** Extrait court et lisible d'un avis : la première partie, coupée proprement. */
export function excerpt(text: string, max = 120): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  if (end > 50) return cut.slice(0, end + 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:\s]+$/, "") + "…";
}

/** Cartes d'avis courtes (réels, publiés, vérifiés) qui défilent à vitesse modérée, bleu / blanc en alternance. */
export function ReviewsMarquee({ testimonials, lang, label }: { testimonials: TestimonialRow[]; lang: Lang; label: string }) {
  const base = testimonials
    .map((t) => ({ id: t.id, text: excerpt(pickQuote(t, lang)), author: t.author, sub: [t.role, t.company].filter(Boolean).join(" · "), rating: t.rating ?? 0 }))
    .filter((t) => t.text);
  if (!base.length) return null;
  let items = base;
  while (items.length < 6 || items.length % 2) items = [...items, ...base];
  const seconds = Math.max(40, items.length * 7); // ~7 s par carte : le temps de lire
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 gap-4 pr-4" aria-hidden={hidden || undefined}>
      {items.map((t, i) => {
        const blue = i % 2 === 1;
        return (
          <li key={`${t.id}-${i}`} className="w-[270px] shrink-0 sm:w-[320px]">
            <figure className={`${blue ? "card-blue text-white" : "card-light-art text-night"} flex h-full flex-col !rounded-2xl p-5`}>
              <div className="flex items-center justify-between">
                <Quote className={`h-6 w-6 ${blue ? "text-white" : "text-electric"}`} aria-hidden="true" />
                {t.rating > 0 && (
                  <span className="flex gap-0.5" aria-hidden="true">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} className={`h-4 w-4 ${n <= t.rating ? "fill-amber-400 text-amber-400" : blue ? "text-white/30" : "text-slate-300"}`} />
                    ))}
                  </span>
                )}
              </div>
              <blockquote className="mt-3 line-clamp-4 flex-1 text-[0.95rem] leading-relaxed">{t.text}</blockquote>
              <figcaption className="mt-4">
                <span className="block text-sm font-bold">{t.author}</span>
                {t.sub && <span className={`block text-xs ${blue ? "text-white/70" : "text-slate-soft"}`}>{t.sub}</span>}
              </figcaption>
            </figure>
          </li>
        );
      })}
    </ul>
  );
  return (
    <section className="marquee group bg-blue-b relative overflow-hidden border-y border-sky/25 py-6" aria-label={label}>
      <div className="marquee-track flex w-max group-hover:[animation-play-state:paused]" style={{ animationDuration: `${seconds}s` }}>
        {row(false)}
        {row(true)}
        {row(true)}
      </div>
      <div className="mt-4 text-center">
        <Link href={pagePath(lang, "reviews")} className="inline-flex items-center gap-2 text-sm font-bold text-white/90 hover:text-white">
          {label}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
