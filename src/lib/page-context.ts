import "server-only";
import { notFound } from "next/navigation";
import { getDict, getSettings } from "./i18n";
import { isLang, type Lang } from "./routes";
import { contactInfo } from "./site";

/** Résout la langue de l'URL, charge le dictionnaire et les réglages. 404 si langue inconnue. */
export async function pageContext(params: Promise<{ lang: string }>) {
  const { lang: raw } = await params;
  if (!isLang(raw)) notFound();
  const lang: Lang = raw;
  const [dict, settings] = await Promise.all([getDict(lang), getSettings()]);
  return { lang, dict, settings, contact: contactInfo(settings) };
}

export async function langOnly(params: Promise<{ lang: string }>): Promise<Lang> {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return lang;
}
