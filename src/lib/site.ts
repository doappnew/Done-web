import type { SocialKey } from "@/components/SocialIcon";

export function siteUrl(): string {
  return (process.env.SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
}

export function absoluteUrl(path: string): string {
  return `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

export type ContactInfo = {
  email: string;
  whatsapp: string; // chiffres uniquement
  whatsappUrl: string;
  socials: { key: SocialKey; url: string }[];
};

/** Nettoie un numéro WhatsApp : chiffres uniquement (format international). */
export function cleanPhone(raw: string): string {
  return raw.replace(/[^\d]/g, "");
}

/** N'accepte que des URL http(s) pour les liens sociaux. */
export function safeUrl(raw: string): string {
  const v = raw.trim();
  if (!v) return "";
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : "";
  } catch {
    return "";
  }
}

export function contactInfo(settings: Record<string, string>): ContactInfo {
  const whatsapp = cleanPhone(settings.whatsapp ?? "");
  const keys: SocialKey[] = ["linkedin", "github", "x", "facebook", "instagram", "youtube"];
  const socials = keys
    .map((key) => ({ key, url: safeUrl(settings[`social_${key}`] ?? "") }))
    .filter((s) => s.url);
  return {
    email: (settings.contact_email ?? "").trim(),
    whatsapp,
    whatsappUrl: whatsapp ? `https://wa.me/${whatsapp}` : "",
    socials,
  };
}
