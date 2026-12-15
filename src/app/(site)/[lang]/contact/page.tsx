import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail } from "lucide-react";
import { PageHero } from "@/components/ui";
import { ContactForm } from "@/components/ContactForm";
import { SocialIcon, SOCIAL_LABELS } from "@/components/SocialIcon";
import { buildMetadata } from "@/lib/metadata";
import { getDict } from "@/lib/i18n";
import { langOnly, pageContext } from "@/lib/page-context";
import { pagePath } from "@/lib/routes";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langOnly(params);
  return buildMetadata(lang, "contact", await getDict(lang));
}

export default async function ContactPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang, dict, contact, settings } = await pageContext(params);
  const c = dict.contactPage;
  const hours = (lang === "fr" ? settings.hours_fr : settings.hours_en)?.trim();
  const tz = settings.timezone_label?.trim();
  const channel = "card-dark flex items-center gap-4 rounded-2xl p-5 transition hover:border-sky/70";
  return (
    <>
      <PageHero eyebrow={c.eyebrow} title={c.title} intro={c.message} />
      <div className="bg-mist py-12 sm:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-extrabold text-night">{c.channels}</h2>
            <ul className="mt-6 space-y-4">
              <li>{contact.email ? (
                <a href={`mailto:${contact.email}`} className={`${channel} text-white`}><Mail className="h-7 w-7 text-sky" aria-hidden="true" /><span><span className="block text-sm text-white/70">{c.email}</span><span className="break-all font-bold">{contact.email}</span></span></a>
              ) : (
                <div className={`${channel} text-white/80`}><Mail className="h-7 w-7 text-sky" aria-hidden="true" /><span><span className="block text-sm text-white/70">{c.email}</span><span className="font-semibold">{c.notConfigured}</span></span></div>
              )}</li>
              <li>{contact.whatsappUrl ? (
                <a href={contact.whatsappUrl} target="_blank" rel="noopener noreferrer" className={`${channel} text-white`}><SocialIcon name="whatsapp" className="h-7 w-7 text-sky" /><span><span className="block text-sm text-white/70">{c.whatsapp}</span><span className="font-bold">+{contact.whatsapp}</span></span></a>
              ) : (
                <div className={`${channel} text-white/80`}><SocialIcon name="whatsapp" className="h-7 w-7 text-sky" /><span><span className="block text-sm text-white/70">{c.whatsapp}</span><span className="font-semibold">{c.notConfigured}</span></span></div>
              )}</li>
              <li className="card-dark rounded-2xl p-5 text-white">
                <p className="flex items-center gap-2 font-bold"><Clock className="h-5 w-5 text-sky" aria-hidden="true" />{c.availability}</p>
                <p className="mt-2 text-white/80">{hours || c.availabilityDefault}</p>
                {tz && <p className="mt-1 text-sm text-white/60">{c.timezone} : {tz}</p>}
              </li>
            </ul>
            {contact.socials.length > 0 && (
              <>
                <h3 className="mt-8 text-lg font-extrabold text-night">{c.socials}</h3>
                <ul className="mt-3 flex flex-wrap gap-3">
                  {contact.socials.map((s) => (
                    <li key={s.key}><a href={s.url} target="_blank" rel="noopener noreferrer me" className="btn btn-dark !min-h-11 gap-2 text-sm"><SocialIcon name={s.key} className="h-4 w-4" />{SOCIAL_LABELS[s.key]}</a></li>
                  ))}
                </ul>
              </>
            )}
            <p className="mt-8 text-slate-soft">{c.quoteHint} <Link href={pagePath(lang, "quote")} className="font-bold text-electric underline">{dict.common.requestQuote}</Link></p>
          </div>
          <ContactForm lang={lang} dict={dict} />
        </div>
      </div>
    </>
  );
}
