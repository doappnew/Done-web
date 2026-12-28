import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../../globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ScrollProgress } from "@/components/ScrollProgress";
import { FestiveStars } from "@/components/Festive";
import { Tracker } from "@/components/Tracker";
import { AdminShortcut } from "@/components/AdminShortcut";
import { getDict, getSettings } from "@/lib/i18n";
import { getServices } from "@/lib/data";
import { DEFAULT_LANG, isLang, pagePath, type Lang } from "@/lib/routes";
import { absoluteUrl, contactInfo, siteUrl } from "@/lib/site";

// Le contenu public provient de la base de données : rendu dynamique (avec cache mémoire court).
export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  themeColor: "#06152F",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  applicationName: "DONE WEB",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon.ico", sizes: "48x48" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  manifest: "/manifest.webmanifest",
};

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang: raw } = await params;
  const lang: Lang = isLang(raw) ? raw : DEFAULT_LANG;
  if (!isLang(raw)) {
    // langue inconnue : on rend quand même une page 404 de marque en français
  }
  const [dict, settings, services] = await Promise.all([getDict(lang), getSettings(), getServices({ activeOnly: true })]);
  const contact = contactInfo(settings);

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: "DONE WEB",
    url: absoluteUrl(pagePath(lang, "home")),
    logo: absoluteUrl("/icon-512.png"),
    image: absoluteUrl("/og-fr-v3.jpg"),
    description: dict.meta.home.description,
    slogan: dict.brand.signature,
    areaServed: "Worldwide",
    knowsLanguage: ["fr", "en"],
    serviceType: services.map((s) => s[lang].title),
    ...(contact.email ? { email: contact.email } : {}),
    ...(contact.socials.length ? { sameAs: contact.socials.map((s) => s.url) } : {}),
  };

  return (
    <html lang={lang} className="bg-night">
      <body>
        <a
          href="#main"
          className="sr-only z-[100] rounded-full bg-sky px-5 py-3 font-semibold text-night focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          {dict.nav.skip}
        </a>
        <ScrollProgress />
        <FestiveStars />
        <Tracker />
        <AdminShortcut />
        <Header lang={lang} nav={dict.nav} />
        <main id="main">{children}</main>
        <Footer lang={lang} dict={dict} services={services} contact={contact} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd).replace(/</g, "\\u003c") }} />
      </body>
    </html>
  );
}
