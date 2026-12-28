import Link from "next/link";
import { Mail } from "lucide-react";
import { Logo } from "./Logo";
import { SocialIcon, SOCIAL_LABELS } from "./SocialIcon";
import { pagePath, type Lang } from "@/lib/routes";
import type { Dict } from "@/lib/dictionaries/fr";
import type { ServiceRow } from "@/lib/data";
import type { ContactInfo } from "@/lib/site";

export function Footer({
  lang,
  dict,
  services,
  contact,
}: {
  lang: Lang;
  dict: Dict;
  services: ServiceRow[];
  contact: ContactInfo;
}) {
  const nav = dict.nav;
  const year = new Date().getFullYear();
  const links = [
    { id: "home", label: nav.home },
    { id: "services", label: nav.services },
    { id: "portfolio", label: nav.portfolio },
    { id: "about", label: nav.about },
    { id: "reviews", label: nav.reviews },
    { id: "contact", label: nav.contact },
    { id: "quote", label: nav.quote },
  ] as const;

  const hasContact = contact.email || contact.whatsappUrl || contact.socials.length > 0;

  return (
    <footer className="relative overflow-hidden border-t border-sky/30 bg-[#041029] text-white/80">
      <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky to-transparent" aria-hidden="true" />
      <span className="pointer-events-none absolute left-1/2 top-0 h-56 w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-electric/25 blur-[90px]" aria-hidden="true" />
      <p className="font-display outline-text pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 select-none whitespace-nowrap text-[22vw] font-extrabold leading-none opacity-40 lg:text-[15rem]" aria-hidden="true">DONEVA WEB</p>
      <div className="container-x relative grid gap-12 py-20 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.1fr_1.1fr]">
        <div>
          <Link href={pagePath(lang, "home")} aria-label="DONEVA WEB">
            <Logo className="h-12 w-auto" />
          </Link>
          <p className="mt-5 max-w-sm text-[0.95rem] leading-relaxed text-white/70">{dict.footer.tagline}</p>
          {contact.socials.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2.5">
              {contact.socials.map((s) => (
                <li key={s.key}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer me"
                    aria-label={SOCIAL_LABELS[s.key]}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/80 transition hover:border-sky hover:bg-sky/10 hover:text-sky"
                  >
                    <SocialIcon name={s.key} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <nav aria-label={dict.footer.navigation}>
          <h2 className="mb-5 text-sm font-bold uppercase tracking-[0.14em] text-white">{dict.footer.navigation}</h2>
          <ul className="space-y-3 text-[0.95rem]">
            {links.map((l) => (
              <li key={l.id}>
                <Link href={pagePath(lang, l.id)} className="transition hover:text-sky">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="mb-5 text-sm font-bold uppercase tracking-[0.14em] text-white">{dict.footer.servicesTitle}</h2>
          <ul className="space-y-3 text-[0.95rem]">
            {services.map((s) => (
              <li key={s.id}>
                <Link href={pagePath(lang, "services", s.slug)} className="transition hover:text-sky">
                  {s[lang].title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-5 text-sm font-bold uppercase tracking-[0.14em] text-white">{dict.footer.contactTitle}</h2>
          <ul className="space-y-3 text-[0.95rem]">
            {contact.email && (
              <li>
                <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-2 break-all transition hover:text-sky">
                  <Mail className="h-4 w-4 shrink-0 text-sky" aria-hidden="true" />
                  {contact.email}
                </a>
              </li>
            )}
            {contact.whatsappUrl && (
              <li>
                <a href={contact.whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 transition hover:text-sky">
                  <SocialIcon name="whatsapp" className="h-4 w-4 shrink-0 text-sky" />
                  WhatsApp
                </a>
              </li>
            )}
            {!hasContact && <li className="text-white/60">{dict.footer.contactSoon}</li>}
            <li>
              <Link href={pagePath(lang, "contact")} className="font-semibold text-sky transition hover:text-white">
                {nav.contact} →
              </Link>
            </li>
          </ul>
          <h2 className="mb-4 mt-8 text-sm font-bold uppercase tracking-[0.14em] text-white">{dict.footer.legalTitle}</h2>
          <ul className="space-y-3 text-[0.95rem]">
            <li>
              <Link href={pagePath(lang, "privacy")} className="transition hover:text-sky">
                {dict.footer.privacy}
              </Link>
            </li>
            <li>
              <Link href={pagePath(lang, "terms")} className="transition hover:text-sky">
                {dict.footer.terms}
              </Link>
            </li>
            <li>
              <Link href={pagePath(lang, "guarantees")} className="transition hover:text-sky">
                {dict.footer.guarantees}
              </Link>
            </li>
            <li>
              <Link href={pagePath(lang, "legal")} className="transition hover:text-sky">
                {dict.footer.legal}
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-sm text-white/60 md:flex-row">
          <p>
            © {year} DONEVA WEB. {dict.footer.rights}
          </p>
          <p className="font-semibold text-white/80">
            DONEVA WEB — <span className="gradient-text">{dict.brand.signature}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
