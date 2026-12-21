import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { StatusBadge } from "./ui";
import { pagePath, type Lang } from "@/lib/routes";
import type { Dict } from "@/lib/dictionaries/fr";
import type { ProjectRow } from "@/lib/data";
import { projectImage, projectSlideSet } from "@/lib/visuals";
import { ProjectSlides } from "./ProjectSlides";

/** Carte de projet compacte (accueil). */
export function ProjectCard({ project, lang, dict }: { project: ProjectRow; lang: Lang; dict: Dict }) {
  const t = project[lang];
  const img = projectImage(project);
  const slideSet = projectSlideSet(project, lang);
  const alt = `${project.name} — ${t.summary}`;
  return (
    <Link
      href={pagePath(lang, "portfolio", project.slug)}
      className="card-light group flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_50px_-20px_rgba(8,123,255,0.45)]"
    >
      <div className={`relative overflow-hidden bg-night ${slideSet ? "aspect-[4/3] sm:aspect-[3/2]" : "aspect-[4/3]"}`}>
        {slideSet ? (
          <ProjectSlides set={slideSet} alt={alt} />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={img.src}
            alt={alt}
            width={800}
            height={600}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        )}
        {!slideSet && (
          <div className="absolute left-3 top-3 z-10">
            <StatusBadge status={project.status} label={dict.portfolioPage.statuses[project.status]} />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        {slideSet && (
          <div className="mb-3 w-fit rounded-full bg-night">
            <StatusBadge status={project.status} label={dict.portfolioPage.statuses[project.status]} />
          </div>
        )}
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-electric">{t.domain}</p>
        <h3 className="mt-1.5 text-xl font-extrabold text-night">{project.name}</h3>
        <p className="mt-2 flex-1 text-[0.95rem] leading-relaxed text-slate-soft">{t.summary}</p>
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-electric">
          {dict.common.learnMore}
          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
