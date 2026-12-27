import type { MetadataRoute } from "next";
import { LANGS, pagePath, type PageId } from "@/lib/routes";
import { absoluteUrl } from "@/lib/site";
import { servicePath } from "@/lib/routes";
import { SERVICES_SEED } from "@/lib/seed-data";

export const dynamic = "force-static";

const PAGES: { id: PageId; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }[] = [
  { id: "home", priority: 1, changeFrequency: "weekly" },
  { id: "services", priority: 0.9, changeFrequency: "monthly" },
  { id: "portfolio", priority: 0.8, changeFrequency: "monthly" },
  { id: "quote", priority: 0.9, changeFrequency: "yearly" },
  { id: "about", priority: 0.6, changeFrequency: "yearly" },
  { id: "contact", priority: 0.6, changeFrequency: "yearly" },
  { id: "reviews", priority: 0.4, changeFrequency: "monthly" },
  { id: "privacy", priority: 0.2, changeFrequency: "yearly" },
  { id: "terms", priority: 0.2, changeFrequency: "yearly" },
  { id: "legal", priority: 0.2, changeFrequency: "yearly" },
  { id: "guarantees", priority: 0.5, changeFrequency: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const services = SERVICES_SEED.flatMap((s) =>
    LANGS.map((lang) => ({
      url: absoluteUrl(servicePath(lang, s.slug)),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.7,
      alternates: { languages: Object.fromEntries(LANGS.map((l) => [l, absoluteUrl(servicePath(l, s.slug))])) },
    }))
  );
  return [...services, ...PAGES.flatMap((p) =>
    LANGS.map((lang) => ({
      url: absoluteUrl(pagePath(lang, p.id)),
      lastModified,
      changeFrequency: p.changeFrequency,
      priority: p.priority,
      alternates: {
        languages: Object.fromEntries(LANGS.map((l) => [l, absoluteUrl(pagePath(l, p.id))])),
      },
    }))
  )];
}
