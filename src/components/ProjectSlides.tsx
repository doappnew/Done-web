"use client";

import { useEffect, useState } from "react";

/**
 * Diaporama automatique : les images se fondent l'une dans l'autre (sans défilement latéral)
 * avec un léger zoom. Pause au survol, désactivé si l'utilisateur préfère moins d'animations.
 */
export function ProjectSlides({ images, alt, interval = 3800 }: { images: string[]; alt: string; interval?: number }) {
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
    if (images.length < 2 || paused || reduced) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % images.length);
    }, interval);
    return () => window.clearInterval(id);
  }, [images.length, paused, reduced, interval]);

  return (
    <div
      className="relative aspect-[4/3] h-full w-full overflow-hidden bg-night"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {images.map((src, i) => {
        const active = i === index;
        return (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={src}
            src={src}
            alt={active ? alt : ""}
            aria-hidden={active ? undefined : true}
            width={1200}
            height={900}
            loading={i === 0 ? "eager" : "lazy"}
            decoding="async"
            className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] ease-out ${
              active ? "scale-100 opacity-100 duration-[1100ms]" : "scale-[1.06] opacity-0 duration-[1100ms]"
            }`}
            style={active ? { transitionDuration: "1100ms, 4200ms" } : undefined}
          />
        );
      })}
      {images.length > 1 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5" aria-hidden="true">
          {images.map((src, i) => (
            <span
              key={src}
              className={`h-1.5 rounded-full transition-all duration-500 ${i === index ? "w-6 bg-white" : "w-1.5 bg-white/45"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
