import Link from "next/link";
import { Star } from "lucide-react";
import type { TestimonialRow } from "@/lib/data";
import { pickQuote } from "./TestimonialsStrip";
import { pagePath, type Lang } from "@/lib/routes";

/** Extrait court et lisible d'un avis : la première partie, coupée proprement. */
export function excerpt(text: string, max = 150): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  if (end > 60) return cut.slice(0, end + 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:\s]+$/, "") + "…";
}

/** Bandeau défilant d'avis clients (réels, publiés et vérifiés), en haut de l'accueil. */
export function ReviewsMarquee({ testimonials, lang, label }: { testimonials: TestimonialRow[]; lang: Lang; label: string }) {
  const base = testimonials.map((t) => ({ id: t.id, text: excerpt(pickQuote(t, lang)), author: t.author, rating: t.rating ?? 0 })).filter((t) => t.text);
  if (!base.length) return null;
  let items = base;
  while (items.length < 6) items = [...items, ...base];
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center gap-12 pr-12" aria-hidden={hidden || undefined}>
      {items.map((t, i) => (
        <li key={`${t.id}-${i}`} className="flex items-center gap-4 whitespace-nowrap text-white">
          {t.rating > 0 && (
            <span className="flex gap-0.5" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} className={`h-4 w-4 ${n <= t.rating ? "fill-amber-400 text-amber-400" : "text-white/30"}`} />
              ))}
            </span>
          )}
          <span className="text-base font-semibold sm:text-lg">« {t.text} »</span>
          <span className="text-sm font-bold text-sky sm:text-base">— {t.author}</span>
          <span className="ml-8 h-2 w-2 rotate-45 bg-white/60" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
  return (
    <Link href={pagePath(lang, "reviews")} aria-label={label} className="marquee group relative block overflow-hidden border-y border-sky/25 bg-gradient-to-r from-night-3 via-electric to-night-3 py-4">
      <div className="marquee-track flex w-max group-hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
        {row(true)}
      </div>
    </Link>
  );
}
