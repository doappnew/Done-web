"use client";
import { useEffect, useRef } from "react";

/** Barre lumineuse de progression de lecture, en haut de l'écran. */
export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const on = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      el.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`;
    };
    on();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => {
      removeEventListener("scroll", on);
      removeEventListener("resize", on);
    };
  }, []);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]" aria-hidden="true">
      <div ref={ref} className="h-full origin-left scale-x-0 bg-gradient-to-r from-electric via-sky to-white shadow-[0_0_12px_#00bfff]" />
    </div>
  );
}
