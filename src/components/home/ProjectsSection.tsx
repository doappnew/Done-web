import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "../Reveal";
import { ProjectCard } from "../ProjectCard";
import { SectionTitle } from "../ui";
import { pagePath, type Lang } from "@/lib/routes";
import type { Dict } from "@/lib/dictionaries/fr";
import type { ProjectRow } from "@/lib/data";

export function ProjectsSection({ lang, dict, projects }: { lang: Lang; dict: Dict; projects: ProjectRow[] }) {
  if (projects.length === 0) return null;
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-mist to-[#e6eefb] py-16 text-night sm:py-24" aria-labelledby="projects-title">
      <div className="pattern-dots pointer-events-none absolute inset-0" aria-hidden="true" />
      <span className="pointer-events-none absolute -right-24 top-0 h-80 w-80 rounded-full bg-sky/20 blur-3xl" aria-hidden="true" />
      <span className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-electric/15 blur-3xl" aria-hidden="true" />
      <div className="container-x relative">
        <Reveal>
          <SectionTitle id="projects-title" dark={false} title={dict.portfolioSection.title} subtitle={dict.portfolioSection.subtitle} />
        </Reveal>
        <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.slice(0, 3).map((p, i) => (
            <li key={p.id}>
              <Reveal delay={i * 90} className="h-full">
                <ProjectCard project={p} lang={lang} dict={dict} />
              </Reveal>
            </li>
          ))}
        </ul>
        <div className="mt-10 text-center">
          <Link href={pagePath(lang, "portfolio")} className="btn btn-dark">
            {dict.common.seeAllProjects}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
