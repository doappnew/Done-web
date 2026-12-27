"use client";

import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import type { LocalizedVideo } from "@/lib/project-videos";

/**
 * Vidéo d'application dans un téléphone, avec le texte de mise en avant dans les espaces de chaque côté.
 * La vidéo (muette, en boucle) ne se lit que lorsqu'elle est visible. Si l'utilisateur préfère moins de
 * mouvement, seule l'image fixe est affichée. Tailles en « cqw » : la scène s'adapte à son conteneur.
 */
export function ProjectVideo({ video, alt, className = "" }: { video: LocalizedVideo; alt: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [reduced, setReduced] = useState(false);
  const { accent, accentRgb } = video;

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  return (
    <div
      className={`@container relative aspect-[4/3] w-full select-none overflow-hidden bg-night sm:aspect-[3/2] ${className}`}
      style={{
        backgroundImage: `radial-gradient(ellipse 48% 62% at 50% 52%, rgba(${accentRgb},0.34), rgba(${accentRgb},0) 70%), radial-gradient(ellipse 70% 90% at 12% 8%, rgba(8,123,255,0.30), transparent 60%), linear-gradient(140deg, #06152F 0%, #0a2a63 100%)`,
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{ backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "4.2cqw 4.2cqw" }}
        aria-hidden="true"
      />

      {/* Téléphone */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[3.6cqw] border-[0.8cqw] border-[#101d44] bg-[#101d44] shadow-[0_2.4cqw_3cqw_rgba(0,0,0,0.55)]"
        style={{ aspectRatio: `${video.width} / ${video.height}`, height: `min(92%, ${(38 * video.height) / video.width}cqw)` }}
      >
        <video
          ref={ref}
          className="h-full w-full object-cover"
          src={reduced ? undefined : video.src}
          poster={video.poster}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={alt}
          tabIndex={-1}
        />
      </div>

      {/* Colonne gauche : intitulé */}
      <div className="absolute left-[3%] top-1/2 w-[27%] -translate-y-1/2">
        <span
          className="inline-block rounded-full px-[1.6cqw] py-[0.55cqw] text-[max(9px,1.7cqw)] font-bold uppercase tracking-[0.12em]"
          style={{ color: accent, background: `rgba(${accentRgb},0.14)`, boxShadow: `inset 0 0 0 1px rgba(${accentRgb},0.45)` }}
        >
          {video.tag}
        </span>
        <p className="mt-[1.8cqw] text-[max(12px,3.6cqw)] font-extrabold leading-[1.12] tracking-tight text-white">{video.title}</p>
        <span className="mt-[2cqw] block h-[0.55cqw] w-[7cqw] rounded-full" style={{ background: accent }} aria-hidden="true" />
      </div>

      {/* Colonne droite : points forts */}
      <ul className="absolute right-[3%] top-1/2 w-[26%] -translate-y-1/2 space-y-[1.7cqw]">
        {video.points.map((pt) => (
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
}
