import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LANG, INTERNAL_DIR, LANGS, SLUGS, isLang, resolveSlug, type Lang, type PageId } from "@/lib/routes";

// Choix de la langue à partir de Accept-Language (aucun cookie n'est déposé).
function detectLang(req: NextRequest): Lang {
  const header = req.headers.get("accept-language");
  if (!header) return DEFAULT_LANG;
  const prefs = header
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { lang: tag.toLowerCase().split("-")[0], q: q ? parseFloat(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  for (const p of prefs) {
    if (p.lang === "fr") return "fr";
    if (p.lang === "en") return "en";
  }
  return "en"; // clientèle internationale : l'anglais est la langue de repli
}

export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const segments = pathname.split("/").filter(Boolean);
  const first = segments[0];

  // Racine : redirection vers la langue détectée
  if (segments.length === 0) {
    const url = req.nextUrl.clone();
    url.pathname = `/${detectLang(req)}`;
    return NextResponse.redirect(url, 307);
  }

  // /services, /contact… sans préfixe de langue
  if (!isLang(first)) {
    const lang = detectLang(req);
    const found = resolveSlug(lang, first) ?? (LANGS.map((l) => resolveSlug(l, first)).find(Boolean) ?? null);
    if (found) {
      const url = req.nextUrl.clone();
      const slug = SLUGS[found.page as PageId][lang];
      url.pathname = `/${lang}/${slug}`;
      return NextResponse.redirect(url, 308);
    }
    return NextResponse.next();
  }

  const lang = first as Lang;
  const second = segments[1];
  if (!second) return NextResponse.next(); // /fr, /en

  const resolved = resolveSlug(lang, second);
  if (resolved) {
    const canonicalSlug = SLUGS[resolved.page][lang];
    // Mauvais segment (ex. /fr/portfolio) → URL canonique localisée
    if (!resolved.canonical) {
      const url = req.nextUrl.clone();
      url.pathname = `/${lang}/${canonicalSlug}${segments.length > 2 ? "/" + segments.slice(2).join("/") : ""}`;
      return NextResponse.redirect(url, 308);
    }
    // Segment localisé → dossier interne
    const dir = INTERNAL_DIR[resolved.page];
    if (dir !== second) {
      const url = req.nextUrl.clone();
      url.pathname = `/${lang}/${dir}${segments.length > 2 ? "/" + segments.slice(2).join("/") : ""}`;
      url.search = search;
      return NextResponse.rewrite(url);
    }
    return NextResponse.next();
  }

  // Segment d'une autre langue (ex. /en/realisations) → équivalent localisé
  for (const other of LANGS) {
    if (other === lang) continue;
    const match = resolveSlug(other, second);
    if (match?.canonical) {
      const url = req.nextUrl.clone();
      url.pathname = `/${lang}/${SLUGS[match.page][lang]}`;
      return NextResponse.redirect(url, 308);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // tout sauf API, administration, médias, ressources Next et fichiers statiques
    "/((?!api|admin|media|_next|images|.*\\..*).*)",
  ],
};
