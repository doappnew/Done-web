"use client";

import { useEffect, useState } from "react";

/** Période festive : du 15 décembre au 10 janvier (ou `?fete=1` pour prévisualiser). */
function useFestive(): { on: boolean; year: number } {
  const [s, setS] = useState({ on: false, year: new Date().getFullYear() });
  useEffect(() => {
    const d = new Date();
    const m = d.getMonth();
    const day = d.getDate();
    const inWindow = (m === 11 && day >= 15) || (m === 0 && day <= 10);
    const forced = new URLSearchParams(window.location.search).get("fete") === "1";
    if (inWindow || forced) document.documentElement.dataset.fete = "1";
    setS({ on: inWindow || forced, year: m >= 10 ? d.getFullYear() + 1 : d.getFullYear() });
  }, []);
  return s;
}

const COLORS = ["#ffffff", "#fbbf24", "#ef4444", "#22c55e", "#fde68a", "#f9a8d4", "#7dd3fc", "#dc2626"];

/** Guirlande lumineuse (décor, masquée aux lecteurs d'écran). */
export function FestiveLayer() {
  const { on } = useFestive();
  if (!on) return null;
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
    </div>
  );
}

/** Étoiles scintillantes sur tout le site pendant les fêtes (décor fixe, petit et discret : ne gêne ni la lecture ni les clics). */
export function FestiveStars() {
  const { on } = useFestive();
  if (!on) return null;
  const stars = Array.from({ length: 80 }, (_, i) => ({
    left: (i * 37 + (i * i * 7)) % 100,
    top: (i * 61 + (i * 13) % 17) % 100,
    size: 6 + ((i * 5) % 11),
    dur: 2.4 + ((i * 7) % 28) / 10,
    delay: -((i * 29) % 40) / 10,
    color: ["#fde68a", "#ffffff", "#fbbf24", "#bae6fd", "#ffffff"][i % 5],
  }));
  return (
    <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden="true">
      {stars.map((st, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          width={st.size}
          height={st.size}
          className="festive-star"
          style={{ left: `${st.left}%`, top: `${st.top}%`, animationDuration: `${st.dur}s`, animationDelay: `${st.delay}s`, filter: `drop-shadow(0 0 ${st.size / 2}px ${st.color})` }}
        >
          <path d="M12 0 C12.8 7.5 16.5 11.2 24 12 C16.5 12.8 12.8 16.5 12 24 C11.2 16.5 7.5 12.8 0 12 C7.5 11.2 11.2 7.5 12 0Z" fill={st.color} />
        </svg>
      ))}
    </div>
  );
}

/** Boule de Noël suspendue (décor). */
function Bauble({ x, len, r, c1, c2 }: { x: number; len: number; r: number; c1: string; c2: string }) {
  const id = `b${x}`;
  return (
    <g>
      <line x1={x} y1="0" x2={x} y2={len} stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />
      <rect x={x - 5} y={len} width="10" height="7" rx="2" fill="#fbbf24" />
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="0.25" stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={len + 7 + r} r={r} fill={`url(#${id})`} />
      <path d={`M${x - r * 0.75} ${len + 7 + r} Q ${x} ${len + 7 + r * 0.55} ${x + r * 0.75} ${len + 7 + r}`} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.4" />
    </g>
  );
}

/** Vœux aux clients (Noël et nouvel an) : carte élégante, or et bleu. */
export function FestiveGreeting({ lang }: { lang: "fr" | "en" }) {
  const { on, year } = useFestive();
  if (!on) return null;
  const fr = lang === "fr";
  return (
    <div className="festive-card relative z-10 mb-7 w-full max-w-[600px] overflow-hidden rounded-[1.75rem] p-6 pr-28 sm:p-8 sm:pr-40">
      <svg className="pointer-events-none absolute right-2 top-0 h-[170px] w-[130px] sm:right-6 sm:h-[200px] sm:w-[170px]" viewBox="0 0 170 200" aria-hidden="true">
        <Bauble x={32} len={44} r={22} c1="#fde68a" c2="#b45309" />
        <Bauble x={84} len={86} r={26} c1="#60a5fa" c2="#1e3a8a" />
        <Bauble x={138} len={30} r={19} c1="#e2e8f0" c2="#64748b" />
        <g fill="#fde68a">
          <path d="M150 128 l3 9 9 3 -9 3 -3 9 -3 -9 -9 -3 9 -3z" className="festive-bulb" />
          <path d="M14 120 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z" className="festive-bulb" style={{ animationDelay: "0.8s" }} />
        </g>
      </svg>
      <p className="text-[0.72rem] font-bold uppercase tracking-[0.28em] text-sky sm:text-xs">{fr ? "DONE WEB vous souhaite" : "DONE WEB wishes you"}</p>
      <p className="festive-title font-display mt-2 text-[2.3rem] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[3.1rem]">{fr ? "Joyeux Noël" : "Merry Christmas"}</p>
      <p className="font-display mt-1 text-[1.15rem] font-bold leading-tight text-white sm:text-[1.55rem]">
        {fr ? "& Bonne Année " : "& Happy New Year "}
        <span className="festive-title">{year}</span>
      </p>
      <div className="my-4 flex items-center gap-3" aria-hidden="true">
        <span className="h-px w-16 bg-gradient-to-r from-amber-300 to-transparent" />
        <span className="h-2 w-2 rotate-45 bg-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.9)]" />
        <span className="h-px w-16 bg-gradient-to-l from-amber-300 to-transparent" />
      </div>
      <p className="text-sm leading-relaxed text-white/90 sm:text-[0.98rem]">
        {fr
          ? "À tous nos clients et partenaires : une année de réussite, de santé et de beaux projets. Merci pour votre confiance."
          : "To all our clients and partners: a year of success, good health and great projects. Thank you for your trust."}
      </p>
    </div>
  );
}
