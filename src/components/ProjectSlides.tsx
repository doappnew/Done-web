"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import type { LocalizedSlideSet } from "@/lib/project-slides";

/**
 * Diaporama d'application : une capture d'écran dans un téléphone, avec le texte de mise en avant
 * dans les espaces de chaque côté. Les diapositives se fondent l'une dans l'autre (sans défilement
 * latéral). Pause au survol ; aucune animation si l'utilisateur préfère moins de mouvement.
 * Toutes les tailles sont exprimées en « cqw » : la scène s'adapte à la largeur disponible.
 */
export function ProjectSlides({
  set,
  alt,
  interval = 4600,
  className = "",
}: {
  set: LocalizedSlideSet;
  alt: string;
  interval?: number;
  className?: string;
}) {
  const { slides, accent, accentRgb } = set;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (slides.length < 2 || paused || reduced) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % slides.length);
    }, interval);
    return () => window.clearInterval(id);
  }, [slides.length, paused, reduced, interval]);

  return (
    <div
      className={`@container relative aspect-[4/3] w-full sm:aspect-[3/2] select-none overflow-hidden bg-night ${className}`}
      style={{
        backgroundImage: `radial-gradient(ellipse 48% 62% at 50% 52%, rgba(${accentRgb},0.34), rgba(${accentRgb},0) 70%), radial-gradient(ellipse 70% 90% at 12% 8%, rgba(8,123,255,0.30), transparent 60%), linear-gradient(140deg, #06152F 0%, #0a2a63 100%)`,
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Quadrillage discret */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
          backgroundSize: "4.2cqw 4.2cqw",
        }}
        aria-hidden="true"
      />
      {slides.map((s, i) => {
        const active = i === index;
        return (
          <div
            key={s.src}
            aria-hidden={active ? undefined : true}
            className={`absolute inset-0 transition-opacity duration-[1100ms] ease-out ${active ? "opacity-100" : "opacity-0"}`}
          >
            {/* Téléphone */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={s.src}
              alt={active ? `${alt} — ${s.tag}` : ""}
              loading={i === 0 ? "eager" : "lazy"}
              decoding="async"
              draggable={false}
              className={`absolute left-1/2 top-1/2 h-[94%] w-[40cqw] -translate-x-1/2 -translate-y-1/2 object-contain drop-shadow-[0_2.4cqw_3cqw_rgba(0,0,0,0.55)] transition-transform ease-out ${
                active ? "scale-100 duration-[5000ms]" : "scale-[0.96] duration-[1100ms]"
              }`}
            />

            {/* Colonne gauche : intitulé */}
            <div
              className={`absolute left-[3%] top-1/2 w-[26%] -translate-y-1/2 transition-all duration-[900ms] ease-out ${
                active ? "translate-x-0 opacity-100 delay-200" : "-translate-x-3 opacity-0"
              }`}
            >
              <span
                className="inline-block rounded-full px-[1.6cqw] py-[0.55cqw] text-[max(9px,1.7cqw)] font-bold uppercase tracking-[0.12em]"
                style={{ color: accent, background: `rgba(${accentRgb},0.14)`, boxShadow: `inset 0 0 0 1px rgba(${accentRgb},0.45)` }}
              >
                {s.tag}
              </span>
              <p className="mt-[1.8cqw] text-[max(12px,3.6cqw)] font-extrabold leading-[1.12] tracking-tight text-white">{s.title}</p>
              <span className="mt-[2cqw] block h-[0.55cqw] w-[7cqw] rounded-full" style={{ background: accent }} aria-hidden="true" />
            </div>

            {/* Colonne droite : points forts */}
            <ul
              className={`absolute right-[3%] top-1/2 w-[26%] -translate-y-1/2 space-y-[1.7cqw] transition-all duration-[900ms] ease-out ${
                active ? "translate-x-0 opacity-100 delay-500" : "translate-x-3 opacity-0"
              }`}
            >
              {s.points.map((pt) => (
                <li key={pt} className="flex items-start gap-[1.2cqw] text-[max(10px,2.25cqw)] font-semibold leading-[1.25] text-white/95">
                  <span
                    className="mt-[0.25cqw] grid h-[2.9cqw] w-[2.9cqw] min-h-[12px] min-w-[12px] shrink-0 place-items-center rounded-full"
                    style={{ background: `rgba(${accentRgb},0.2)`, boxShadow: `inset 0 0 0 1px rgba(${accentRgb},0.55)`, color: accent }}
                  >
                    <Check className="h-[62%] w-[62%]" strokeWidth={3.2} aria-hidden="true" />
                  </span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}

      {/* Indicateurs */}
      {slides.length > 1 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[1.6cqw] flex justify-center gap-[0.8cqw]" aria-hidden="true">
          {slides.map((s, i) => (
            <span
              key={s.src}
              className="h-[0.8cqw] min-h-[4px] rounded-full transition-all duration-500"
              style={{
                width: i === index ? "3.4cqw" : "0.8cqw",
                minWidth: i === index ? "18px" : "4px",
                background: i === index ? accent : "rgba(255,255,255,0.4)",
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
