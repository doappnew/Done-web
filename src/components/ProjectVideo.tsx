"use client";

import { useEffect, useRef, useState } from "react";
import type { LocalizedVideo } from "@/lib/project-videos";

/**
 * Vidéo d'application en plein cadre : la vidéo occupe tout l'espace (aucun cadre de téléphone),
 * avec le nom de la catégorie et l'accroche en bas, sur un dégradé. Muette, en boucle, lue
 * seulement quand elle est visible. Avec « moins de mouvement », seule l'image fixe est affichée.
 */
export function ProjectVideo({ video, alt, className = "aspect-[3/4]" }: { video: LocalizedVideo; alt: string; className?: string }) {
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
    <div className={`@container relative w-full select-none overflow-hidden bg-night ${className}`}>
      <video
        ref={ref}
        className="absolute inset-0 h-full w-full object-cover object-top"
        src={reduced ? undefined : video.src}
        poster={video.poster}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={alt}
        tabIndex={-1}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#06152F] via-[#06152F]/80 to-transparent px-[5cqw] pb-[5cqw] pt-[16cqw]">
        <span
          className="inline-block rounded-full px-[2.4cqw] py-[0.8cqw] text-[max(10px,2.4cqw)] font-bold uppercase tracking-[0.12em]"
          style={{ color: accent, background: `rgba(${accentRgb},0.16)`, boxShadow: `inset 0 0 0 1px rgba(${accentRgb},0.5)` }}
        >
          {video.tag}
        </span>
        <p className="mt-[2cqw] text-[max(15px,5.2cqw)] font-extrabold leading-[1.15] tracking-tight text-white">{video.title}</p>
        <span className="mt-[2.4cqw] block h-[0.8cqw] w-[10cqw] rounded-full" style={{ background: accent }} aria-hidden="true" />
      </div>
    </div>
  );
}
