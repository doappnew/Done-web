import type { Metadata } from "next";
import { LANGS, pagePath, type Lang, type PageId } from "./routes";
import { absoluteUrl } from "./site";
import type { Dict } from "./dictionaries/fr";

type MetaKey = keyof Dict["meta"] & PageId;

/** Métadonnées SEO d'une page : titre, description, canonical, hreflang, Open Graph, Twitter. */
export function buildMetadata(lang: Lang, page: MetaKey, dict: Dict, opts: { noindex?: boolean } = {}): Metadata {
  const m = dict.meta[page] as { title: string; description: string };
  const path = pagePath(lang, page as PageId);
  const languages: Record<string, string> = {};
  for (const l of LANGS) languages[l] = absoluteUrl(pagePath(l, page as PageId));
  languages["x-default"] = absoluteUrl(pagePath("en", page as PageId));
  const ogImage = absoluteUrl(lang === "fr" ? "/og-image-v2.png" : "/og-image-en-v2.png");

  return {
    title: m.title,
    description: m.description,
    alternates: { canonical: absoluteUrl(path), languages },
    robots: opts.noindex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      type: "website",
      siteName: "DONE WEB",
      title: m.title,
      description: m.description,
      url: absoluteUrl(path),
      locale: dict.locale,
      alternateLocale: lang === "fr" ? ["en_US"] : ["fr_FR"],
      images: [{ url: ogImage, width: 1200, height: 630, alt: `DONE WEB — ${dict.brand.signature}` }],
    },
    twitter: {
      card: "summary_large_image",
      title: m.title,
      description: m.description,
      images: [ogImage],
    },
  };
}
