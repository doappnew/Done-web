// Routage bilingue : chaque page possède un identifiant interne (dossier Next.js)
// et un segment d'URL localisé par langue. Fichier sans dépendance serveur,
// utilisable côté client (sélecteur de langue) et dans proxy.ts.

export const LANGS = ["fr", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "fr";

export type PageId =
  | "home"
  | "services"
  | "portfolio"
  | "about"
  | "reviews"
  | "quote"
  | "contact"
  | "privacy"
  | "terms"
  | "legal"
  | "guarantees"
  | "account";

// identifiant interne -> segment d'URL par langue ("" = accueil)
export const SLUGS: Record<PageId, Record<Lang, string>> = {
  home: { fr: "", en: "" },
  services: { fr: "services", en: "services" },
  portfolio: { fr: "realisations", en: "portfolio" },
  about: { fr: "a-propos", en: "about" },
  reviews: { fr: "avis", en: "reviews" },
  quote: { fr: "devis", en: "quote" },
  contact: { fr: "contact", en: "contact" },
  privacy: { fr: "confidentialite", en: "privacy" },
  terms: { fr: "conditions", en: "terms" },
  legal: { fr: "mentions-legales", en: "legal-notice" },
  account: { fr: "mon-espace", en: "my-account" },
  guarantees: { fr: "garanties", en: "guarantees" },
};

// dossier interne (src/app/[lang]/<dir>) pour chaque PageId
export const INTERNAL_DIR: Record<PageId, string> = {
  home: "",
  services: "services",
  portfolio: "portfolio",
  about: "about",
  reviews: "reviews",
  quote: "quote",
  contact: "contact",
  privacy: "privacy",
  terms: "terms",
  legal: "legal",
  account: "account",
  guarantees: "guarantees",
};

export function isLang(value: string | undefined | null): value is Lang {
  return !!value && (LANGS as readonly string[]).includes(value);
}

export function servicePath(lang: Lang, slug: string): string {
  return `/${lang}/${SLUGS.services[lang]}/${slug}`;
}

export function projectPath(lang: Lang, slug: string): string {
  return `/${lang}/${SLUGS.portfolio[lang]}/${slug}`;
}

export function pagePath(lang: Lang, page: PageId, hash?: string): string {
  const slug = SLUGS[page][lang];
  const base = slug ? `/${lang}/${slug}` : `/${lang}`;
  return hash ? `${base}#${hash}` : base;
}

/** Retrouve l'identifiant interne à partir d'un segment d'URL (localisé ou interne). */
export function resolveSlug(
  lang: Lang,
  segment: string
): { page: PageId; canonical: boolean } | null {
  for (const page of Object.keys(SLUGS) as PageId[]) {
    if (page === "home") continue;
    if (SLUGS[page][lang] === segment) return { page, canonical: true };
  }
  for (const page of Object.keys(INTERNAL_DIR) as PageId[]) {
    if (page !== "home" && INTERNAL_DIR[page] === segment) return { page, canonical: false };
  }
  return null;
}

export function otherLang(lang: Lang): Lang {
  return lang === "fr" ? "en" : "fr";
}
