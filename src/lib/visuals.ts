import type { Lang } from "./routes";
import { PROJECT_VIDEOS, localizedVideo } from "./project-videos";

// Illustrations de marque disponibles (utilisées quand aucune image n'a été téléversée).
export const SERVICE_ILLUSTRATIONS = ["web", "app", "ai", "web3", "design", "maintenance"] as const;
export const PROJECT_ILLUSTRATIONS = ["learning-local", "bati-market", "donestudio", "orqivana", "enfants-benis", "servicesplus", "reveilleur"] as const;

const SERVICE_PHOTOS = new Set(["web", "app", "ai", "web3", "design", "maintenance"]);

export function serviceImage(s: { illustration: string; image_file_id: string | null }): string {
  if (s.image_file_id) return `/media/${s.image_file_id}`;
  const k = (SERVICE_ILLUSTRATIONS as readonly string[]).includes(s.illustration) ? s.illustration : "web";
  // Visuels photographiques disponibles (sinon l'illustration vectorielle de marque).
  if (SERVICE_PHOTOS.has(k)) return `/images/services/${k}-photo.webp`;
  return `/images/services/${k}.svg`;
}

// Projets dont la vidéo d'application est disponible (voir project-videos.ts).
export function projectVideo(p: { illustration: string; image_file_id: string | null }, lang: Lang) {
  if (p.image_file_id) return null;
  return localizedVideo(p.illustration, lang);
}

export function projectImage(p: { illustration: string; image_file_id: string | null }): { src: string; isReal: boolean } {
  if (p.image_file_id) return { src: `/media/${p.image_file_id}`, isReal: true };
  const v = PROJECT_VIDEOS[p.illustration];
  if (v) return { src: v.poster, isReal: true };
  const k = (PROJECT_ILLUSTRATIONS as readonly string[]).includes(p.illustration) ? p.illustration : "learning-local";
  return { src: `/images/projects/${k}.svg`, isReal: false };
}

/** Icône de carte de service (clé interne) : retombe sur « web » si la clé est inconnue. */
export function serviceIconKey(slug: string, illustration: string): string {
  if ((SERVICE_ILLUSTRATIONS as readonly string[]).includes(slug)) return slug;
  if ((SERVICE_ILLUSTRATIONS as readonly string[]).includes(illustration)) return illustration;
  return "web";
}
