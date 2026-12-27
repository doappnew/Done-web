"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";

/** Période festive : du 15 décembre au 10 janvier (ou `?fete=1` pour prévisualiser). */
function useFestive(): { on: boolean; year: number } {
  const [s, setS] = useState({ on: false, year: new Date().getFullYear() });
  useEffect(() => {
    const d = new Date();
    const m = d.getMonth();
    const day = d.getDate();
    const inWindow = (m === 11 && day >= 15) || (m === 0 && day <= 10);
    const forced = new URLSearchParams(window.location.search).get("fete") === "1";
    setS({ on: inWindow || forced, year: m >= 10 ? d.getFullYear() + 1 : d.getFullYear() });
  }, []);
  return s;
}

const COLORS = ["#ffffff", "#fbbf24", "#7dd3fc", "#f9a8d4", "#fde68a", "#93c5fd"];

/** Pétales qui tombent doucement + guirlande lumineuse (décor, masqué aux lecteurs d'écran). */
export function FestiveLayer() {
  const { on } = useFestive();
  if (!on) return null;
  const petals = Array.from({ length: 30 }, (_, i) => ({
    left: (i * 37 + 11) % 100,
    size: 11 + ((i * 5) % 14),
    dur: 13 + ((i * 7) % 11),
    delay: -((i * 53) % 24),
    sway: 14 + ((i * 11) % 30),
    color: COLORS[i % COLORS.length],
    op: 0.55 + ((i * 3) % 4) / 10,
  }));
  const bulbs = Array.from({ length: 22 }, (_, i) => {
    const x = (i + 0.5) * (1000 / 22);
    const y = 8 + 22 * Math.sin((x / 1000) * Math.PI * 4 - Math.PI / 2) * 0.5 + 16;
    return { x, y, c: ["#fbbf24", "#00b8d9", "#ffffff", "#f9a8d4", "#93c5fd"][i % 5], d: (i * 0.37) % 2.4 };
  });
  return (
    <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden" aria-hidden="true">
      <svg className="absolute left-0 top-[76px] h-12 w-full lg:top-[96px]" viewBox="0 0 1000 60" preserveAspectRatio="none">
        <path d="M0 18 Q 125 52 250 18 T 500 18 T 750 18 T 1000 18" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" />
        {bulbs.map((b, i) => (
          <circle key={i} cx={b.x} cy={b.y} r="4.5" fill={b.c} className="festive-bulb" style={{ animationDelay: `${b.d}s` }} />
        ))}
      </svg>
      {petals.map((p, i) => (
        <span key={i} className="festive-petal" style={{ left: `${p.left}%`, animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s` }}>
          <svg viewBox="0 0 24 32" width={p.size} height={p.size * 1.33} className="festive-sway" style={{ animationDuration: `${p.sway / 6}s`, opacity: p.op }}>
            <path d="M12 1 C21 9 21 22 12 31 C3 22 3 9 12 1Z" fill={p.color} />
          </svg>
        </span>
      ))}
    </div>
  );
}

/** Vœux aux clients (Noël et nouvel an). */
export function FestiveGreeting({ lang }: { lang: "fr" | "en" }) {
  const { on, year } = useFestive();
  if (!on) return null;
  const fr = lang === "fr";
  return (
    <div className="relative z-10 mb-6 w-fit max-w-full rounded-2xl border border-amber-300/60 bg-gradient-to-r from-amber-300/20 via-white/10 to-sky/15 px-5 py-4 shadow-[0_0_44px_-8px_rgba(251,191,36,0.55)] backdrop-blur">
      <p className="flex items-center gap-2 text-lg font-extrabold leading-tight text-amber-200 sm:text-xl">
        <Sparkles className="h-5 w-5 shrink-0 text-amber-300" aria-hidden="true" />
        {fr ? `Joyeux Noël et bonne année ${year} !` : `Merry Christmas and a happy ${year}!`}
      </p>
      <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-white/90 sm:text-[0.95rem]">
        {fr
          ? "DONE WEB souhaite à tous ses clients et partenaires une année de réussite, de santé et de beaux projets."
          : "DONE WEB wishes all its clients and partners a year of success, good health and great projects."}
      </p>
    </div>
  );
}
