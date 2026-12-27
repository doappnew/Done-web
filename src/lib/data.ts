import "server-only";
import { cached, q } from "./db";
import type { ProjectText, ServiceText } from "./seed-data";
import type { Lang } from "./routes";

export type ServiceRow = {
  id: number;
  slug: string;
  position: number;
  active: boolean;
  illustration: string;
  image_file_id: string | null;
  fr: ServiceText;
  en: ServiceText;
};

export type ProjectStatus = "finished" | "in_development" | "prototype";

export type ProjectRow = {
  id: number;
  slug: string;
  name: string;
  position: number;
  published: boolean;
  status: ProjectStatus;
  url: string;
  illustration: string;
  image_file_id: string | null;
  tech: string[];
  fr: ProjectText;
  en: ProjectText;
};

export type TestimonialRow = {
  id: number;
  author: string;
  role: string;
  company: string;
  quote_fr: string;
  quote_en: string;
  verified: boolean;
  published: boolean;
  position: number;
  rating?: number | null;
};

export async function getServices(opts: { activeOnly?: boolean } = {}): Promise<ServiceRow[]> {
  const all = await cached("services", 30_000, () =>
    q<ServiceRow>("SELECT * FROM services ORDER BY position, id")
  );
  return opts.activeOnly ? all.filter((s) => s.active) : all;
}

export async function getProjects(opts: { publishedOnly?: boolean } = {}): Promise<ProjectRow[]> {
  const all = await cached("projects", 30_000, () =>
    q<ProjectRow>("SELECT * FROM projects ORDER BY position, id")
  );
  return opts.publishedOnly ? all.filter((p) => p.published) : all;
}

/** Uniquement les avis publiés ET vérifiés. */
export async function getTestimonials(): Promise<TestimonialRow[]> {
  const all = await cached("testimonials", 30_000, () =>
    q<TestimonialRow>("SELECT * FROM testimonials ORDER BY position, id")
  );
  return all.filter((t) => t.published && t.verified);
}

export function localize<T extends { fr: unknown; en: unknown }>(row: T, lang: Lang): T["fr"] {
  return row[lang];
}

export function imageUrl(fileId: string | null | undefined): string | null {
  return fileId ? `/media/${fileId}` : null;
}
