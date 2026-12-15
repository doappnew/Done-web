"use client";

import { useEffect, useRef, type ReactNode, type ElementType, type CSSProperties } from "react";

/**
 * Apparition progressive au défilement.
 * Le contenu est visible par défaut (rendu serveur / sans JavaScript) ; il n'est masqué qu'une fois
 * hydraté, et seulement s'il se trouve sous la ligne de flottaison : aucun flash, aucun contenu perdu.
 */
export function Reveal({
  children,
  as: Tag = "div",
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  as?: ElementType;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) return; // déjà visible à l'écran
    el.classList.add("reveal-armed");
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            // double rAF : garantit que l'état « masqué » est peint avant la transition
            requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("is-visible")));
            io.disconnect();
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const style = { "--reveal-delay": `${delay}ms` } as CSSProperties;
  return (
    <Tag ref={ref} className={className} style={style}>
      {children}
    </Tag>
  );
}
