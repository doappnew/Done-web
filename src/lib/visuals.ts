// Illustrations de marque disponibles (utilisées quand aucune image n'a été téléversée).
export const SERVICE_ILLUSTRATIONS = ["web", "app", "ai", "web3", "design", "maintenance"] as const;
export const PROJECT_ILLUSTRATIONS = ["learning-local", "bati-market", "donestudio"] as const;

const SERVICE_PHOTOS = new Set(["web", "app", "ai", "web3", "design", "maintenance"]);

export function serviceImage(s: { illustration: string; image_file_id: string | null }): string {
  if (s.image_file_id) return `/media/${s.image_file_id}`;
  const k = (SERVICE_ILLUSTRATIONS as readonly string[]).includes(s.illustration) ? s.illustration : "web";
  // Visuels photographiques disponibles (sinon l'illustration vectorielle de marque).
  if (SERVICE_PHOTOS.has(k)) return `/images/services/${k}-photo.webp`;
  return `/images/services/${k}.svg`;
}

// Projets dont les vraies captures d'écran sont fournies dans /public/images/projects (diaporama).
const PROJECT_GALLERIES: Record<string, string[]> = {
  "learning-local": [1, 2, 3].map((n) => `/images/projects/learning-local-${n}.webp`),
  "bati-market": [1, 2, 3].map((n) => `/images/projects/bati-market-${n}.webp`),
};

/** Images du diaporama d'un projet (vide si aucune capture réelle n'est disponible). */
export function projectGallery(p: { illustration: string; image_file_id: string | null }): string[] {
  if (p.image_file_id) return [];
  return PROJECT_GALLERIES[p.illustration] ?? [];
}

export function projectImage(p: { illustration: string; image_file_id: string | null }): { src: string; isReal: boolean } {
  if (p.image_file_id) return { src: `/media/${p.image_file_id}`, isReal: true };
  const gallery = PROJECT_GALLERIES[p.illustration];
  if (gallery) return { src: gallery[0], isReal: true };
  const k = (PROJECT_ILLUSTRATIONS as readonly string[]).includes(p.illustration) ? p.illustration : "learning-local";
  return { src: `/images/projects/${k}.svg`, isReal: false };
}

/** Icône de carte de service (clé interne) : retombe sur « web » si la clé est inconnue. */
export function serviceIconKey(slug: string, illustration: string): string {
  if ((SERVICE_ILLUSTRATIONS as readonly string[]).includes(slug)) return slug;
  if ((SERVICE_ILLUSTRATIONS as readonly string[]).includes(illustration)) return illustration;
  return "web";
}
