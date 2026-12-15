import "server-only";
import { cached, q } from "./db";
import { fr, type Dict } from "./dictionaries/fr";
import { en } from "./dictionaries/en";
import type { Lang } from "./routes";

const base: Record<Lang, Dict> = { fr, en };

/** Textes modifiables depuis l'administration (chemin dans le dictionnaire). */
export const EDITABLE_CONTENT: { key: string; label: string; group: string; multiline?: boolean }[] = [
  { key: "hero.badge", label: "Accueil — pastille au-dessus du titre", group: "Accueil" },
  { key: "hero.title1", label: "Accueil — titre, ligne 1", group: "Accueil" },
  { key: "hero.title2", label: "Accueil — titre, ligne 2 (en couleur)", group: "Accueil" },
  { key: "hero.description", label: "Accueil — description", group: "Accueil", multiline: true },
  { key: "why.ctaTitle", label: "Accueil — encart « Votre projet mérite… »", group: "Accueil" },
  { key: "finalCta.title", label: "Accueil — appel final (titre)", group: "Accueil" },
  { key: "finalCta.text", label: "Accueil — appel final (texte)", group: "Accueil", multiline: true },
  { key: "aboutPage.intro", label: "À propos — introduction", group: "À propos", multiline: true },
  { key: "aboutPage.intro2", label: "À propos — suite de l'introduction", group: "À propos", multiline: true },
  { key: "aboutPage.vision", label: "À propos — vision", group: "À propos", multiline: true },
  { key: "aboutPage.mission", label: "À propos — mission", group: "À propos", multiline: true },
  { key: "aboutPage.method", label: "À propos — méthode de travail", group: "À propos", multiline: true },
  { key: "aboutPage.independent", label: "À propos — fonctionnement indépendant", group: "À propos", multiline: true },
  { key: "quotePage.intro", label: "Devis — introduction", group: "Devis & contact", multiline: true },
  { key: "contactPage.message", label: "Contact — message d'accueil", group: "Devis & contact", multiline: true },
  { key: "contactPage.availabilityDefault", label: "Contact — texte de disponibilité par défaut", group: "Devis & contact", multiline: true },
  { key: "footer.tagline", label: "Pied de page — présentation courte", group: "Pied de page", multiline: true },
];

function getPath(obj: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((o, k) => (o && typeof o === "object" ? (o as Record<string, unknown>)[k] : undefined), obj);
}

function setPath(obj: unknown, path: string, value: string): void {
  const parts = path.split(".");
  let cur = obj as Record<string, unknown>;
  for (let i = 0; i < parts.length - 1; i++) {
    const next = cur[parts[i]];
    if (!next || typeof next !== "object") return;
    cur = next as Record<string, unknown>;
  }
  const last = parts[parts.length - 1];
  if (typeof cur[last] === "string") cur[last] = value;
}

export function defaultContent(lang: Lang, key: string): string {
  const v = getPath(base[lang], key);
  return typeof v === "string" ? v : "";
}

type Override = { key: string; fr: string; en: string };

async function overrides(): Promise<Override[]> {
  return cached("content-overrides", 30_000, () => q<Override>("SELECT key, fr, en FROM content"));
}

export async function getDict(lang: Lang): Promise<Dict> {
  const rows = await overrides().catch(() => [] as Override[]);
  const dict = structuredClone(base[lang]);
  const allowed = new Set(EDITABLE_CONTENT.map((e) => e.key));
  for (const row of rows) {
    const value = (lang === "fr" ? row.fr : row.en).trim();
    if (value && allowed.has(row.key)) setPath(dict, row.key, value);
  }
  return dict;
}

export async function getSettings(): Promise<Record<string, string>> {
  const rows = await cached("settings", 30_000, () => q<{ key: string; value: string }>("SELECT key, value FROM settings"));
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

// ───────── Pays & devises ─────────
const COUNTRY_CODES =
  "AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CA CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KW KG LA LV LB LS LR LY LI LT LU MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG KP MK NO OM PK PW PS PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA KR SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW XK".split(
    " "
  );

export function countryOptions(lang: Lang): { code: string; name: string }[] {
  const dn = new Intl.DisplayNames([lang], { type: "region" });
  const collator = new Intl.Collator(lang);
  return COUNTRY_CODES.map((code) => ({ code, name: dn.of(code) ?? code })).sort((a, b) =>
    collator.compare(a.name, b.name)
  );
}

export function isCountryCode(code: string): boolean {
  return COUNTRY_CODES.includes(code);
}

export const CURRENCIES = ["EUR", "USD", "GBP", "CAD", "CHF", "XOF", "XAF", "MAD", "NGN", "GHS", "ZAR", "AED", "INR", "BRL", "JPY", "CNY", "PI"] as const;

export const SERVICE_CATEGORIES = ["website", "app", "marketplace", "ai", "web3", "design", "maintenance", "other"] as const;
export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];
