import type { Metadata } from "next";
import Link from "next/link";
import { MessageSquareQuote } from "lucide-react";
import { PageHero } from "@/components/ui";
import { TestimonialCards } from "@/components/TestimonialsStrip";
import { buildMetadata } from "@/lib/metadata";
import { getTestimonials } from "@/lib/data";
import { getDict } from "@/lib/i18n";
import { langOnly, pageContext } from "@/lib/page-context";
import { pagePath } from "@/lib/routes";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langOnly(params);
  const list = await getTestimonials();
  return buildMetadata(lang, "reviews", await getDict(lang), { noindex: list.length === 0 });
}

export default async function ReviewsPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang, dict } = await pageContext(params);
  const list = await getTestimonials();
  const r = dict.reviewsPage;
  return (
    <>
      <PageHero eyebrow={r.eyebrow} title={r.title} intro={r.intro} />
      <div className="bg-night-2 py-16 sm:py-24">
        <div className="container-x">
          {list.length > 0 ? (
            <TestimonialCards testimonials={list} lang={lang} />
          ) : (
            <div className="card-dark mx-auto max-w-2xl rounded-3xl p-10 text-center">
              <MessageSquareQuote className="mx-auto h-12 w-12 text-sky" strokeWidth={1.4} aria-hidden="true" />
              <h2 className="mt-5 text-2xl font-extrabold">{r.emptyTitle}</h2>
              <p className="mt-3 leading-relaxed text-white/75">{r.emptyText}</p>
              <p className="mt-6 text-white/90">{r.ctaText}</p>
              <Link href={pagePath(lang, "quote")} className="btn btn-primary mt-6">{dict.common.requestQuote}</Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
