import type { Metadata } from "next";
import { Check } from "lucide-react";
import { PageHero } from "@/components/ui";
import { QuoteForm } from "@/components/QuoteForm";
import { buildMetadata } from "@/lib/metadata";
import { CURRENCIES, countryOptions, getDict } from "@/lib/i18n";
import { langOnly, pageContext } from "@/lib/page-context";
import Link from "next/link";
import { pagePath } from "@/lib/routes";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langOnly(params);
  return buildMetadata(lang, "quote", await getDict(lang));
}

export default async function QuotePage({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{ service?: string }> }) {
  const { lang, dict } = await pageContext(params);
  const { service } = await searchParams;
  const qp = dict.quotePage;
  return (
    <>
      <PageHero eyebrow={qp.eyebrow} title={qp.title} intro={qp.intro} />
      <div className="bg-mist py-12 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_340px]">
          <div className="order-first space-y-6 lg:order-none lg:col-start-1">
          <div className="rounded-2xl border border-electric/30 bg-white p-5 lg:hidden">
            <h2 className="font-extrabold text-night">{qp.payTitle}</h2>
            <p className="mt-1 text-sm text-slate-soft">{qp.payText}</p>
            <p className="mt-1 text-sm font-semibold text-night">{qp.payNote}</p>
          </div>
          <QuoteForm lang={lang} dict={dict} countries={countryOptions(lang)} currencies={CURRENCIES} initialService={typeof service === "string" ? service : undefined} />
          </div>
          <aside className="h-fit rounded-3xl bg-night p-7 text-white lg:sticky lg:top-28">
            <h2 className="text-lg font-extrabold">{qp.asideTitle}</h2>
            <ol className="mt-5 space-y-4">
              {qp.asideSteps.map((s, i) => (
                <li key={s} className="flex gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-electric to-sky text-sm font-bold">{i + 1}</span><span className="text-[0.95rem] leading-snug text-white/85">{s}</span></li>
              ))}
            </ol>
            <div className="mt-6 rounded-2xl border border-sky/40 bg-white/5 p-4">
              <h3 className="font-extrabold text-sky">{qp.payTitle}</h3>
              <p className="mt-1.5 text-sm leading-snug text-white/85">{qp.payText}</p>
              <p className="mt-1.5 text-sm font-semibold text-white">{qp.payNote}</p>
              <Link href={pagePath(lang, "guarantees")} className="mt-2 inline-block text-sm font-semibold text-sky underline-offset-4 hover:underline">{qp.payMore}</Link>
            </div>
            <p className="mt-6 flex items-center gap-2 border-t border-white/10 pt-5 text-sm text-white/70"><Check className="h-4 w-4 text-sky" aria-hidden="true" />{dict.trust.items[2]}</p>
          </aside>
        </div>
      </div>
    </>
  );
}
