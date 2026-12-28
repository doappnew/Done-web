"use client";

import { useEffect, useState } from "react";
import { activeFestival, FESTIVALS, type Festival, type OrnamentKind } from "@/lib/festivals";

/** Fête en cours (selon la date), ou `?fete=<identifiant>` pour prévisualiser (`?fete=1` = Noël). */
function useFestival(): { festival: Festival; year: number } | null {
  const [s, setS] = useState<{ festival: Festival; year: number } | null>(null);
  useEffect(() => {
    const now = new Date();
    const param = new URLSearchParams(window.location.search).get("fete");
    const forced = param ? FESTIVALS[param === "1" ? "noel" : param] : null;
    if (forced) setS({ festival: forced, year: now.getMonth() >= 10 ? now.getFullYear() + 1 : now.getFullYear() });
    else setS(activeFestival(now));
  }, []);
  return s;
}

/** Guirlande lumineuse (fêtes qui en ont une ; décor masqué aux lecteurs d'écran). */
export function FestiveLayer() {
  const f = useFestival();
  if (!f || !f.festival.garland) return null;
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

/** Étoiles scintillantes sur tout le site (décor fixe, petit et discret : ne gêne ni la lecture ni les clics). */
export function FestiveStars() {
  const f = useFestival();
  if (!f) return null;
  const colors = f.festival.stars;
  const stars = Array.from({ length: 80 }, (_, i) => ({
    left: (i * 37 + i * i * 7) % 100,
    top: (i * 61 + ((i * 13) % 17)) % 100,
    size: 6 + ((i * 5) % 11),
    dur: 2.4 + ((i * 7) % 28) / 10,
    delay: -((i * 29) % 40) / 10,
    color: colors[i % colors.length],
  }));
  return (
    <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden="true">
      {stars.map((st, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          width={st.size}
          height={st.size}
          className={`festive-star ${i >= 36 ? "hidden sm:block" : ""}`}
          style={{ left: `${st.left}%`, top: `${st.top}%`, animationDuration: `${st.dur}s`, animationDelay: `${st.delay}s` }}
        >
          <path d="M12 0 C12.8 7.5 16.5 11.2 24 12 C16.5 12.8 12.8 16.5 12 24 C11.2 16.5 7.5 12.8 0 12 C7.5 11.2 11.2 7.5 12 0Z" fill={st.color} />
        </svg>
      ))}
    </div>
  );
}

const SPARKLE = "M12 0 C12.8 7.5 16.5 11.2 24 12 C16.5 12.8 12.8 16.5 12 24 C11.2 16.5 7.5 12.8 0 12 C7.5 11.2 11.2 7.5 12 0Z";
const HEART = "M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z";

/** Objet suspendu à un fil. */
function Hang({ x, len, children }: { x: number; len: number; children: React.ReactNode }) {
  return (
    <g>
      <line x1={x} y1="0" x2={x} y2={len} stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />
      <g transform={`translate(${x} ${len})`}>{children}</g>
    </g>
  );
}

function Bauble({ x, len, r, c1, c2 }: { x: number; len: number; r: number; c1: string; c2: string }) {
  const id = `b${x}`;
  return (
    <Hang x={x} len={len}>
      <rect x={-5} y={0} width="10" height="7" rx="2" fill="#fbbf24" />
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="0.25" stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </radialGradient>
      </defs>
      <circle cx={0} cy={7 + r} r={r} fill={`url(#${id})`} />
      <path d={`M${-r * 0.75} ${7 + r} Q 0 ${7 + r * 0.55} ${r * 0.75} ${7 + r}`} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.4" />
    </Hang>
  );
}

/** Ornements en haut à droite de la carte, selon la fête. */
function Ornament({ kind, main, light }: { kind: OrnamentKind; main: string; light: string }) {
  const spark = (x: number, y: number, s: number, delay = 0) => (
    <path key={`${x}${y}`} d={SPARKLE} transform={`translate(${x} ${y}) scale(${s})`} fill={light} className="festive-bulb" style={{ animationDelay: `${delay}s` }} />
  );
  switch (kind) {
    case "baubles":
      return (
        <>
          <Bauble x={32} len={44} r={22} c1="#fde68a" c2="#b45309" />
          <Bauble x={84} len={86} r={26} c1="#60a5fa" c2="#1e3a8a" />
          <Bauble x={138} len={30} r={19} c1="#e2e8f0" c2="#64748b" />
          {spark(144, 126, 0.5)}
          {spark(8, 118, 0.3, 0.8)}
        </>
      );
    case "crescent":
      return (
        <>
          <defs>
            <mask id="cres">
              <rect width="170" height="200" fill="#fff" />
              <circle cx="104" cy="70" r="42" fill="#000" />
            </mask>
            <linearGradient id="cg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={light} />
              <stop offset="1" stopColor={main} />
            </linearGradient>
          </defs>
          <circle cx="86" cy="76" r="48" fill="url(#cg)" mask="url(#cres)" />
          {spark(118, 52, 1.1)}
          {spark(138, 100, 0.5, 0.9)}
          <Hang x={26} len={20}>
            <rect x={-9} y={0} width="18" height="6" rx="2" fill={main} />
            <rect x={-10} y={6} width="20" height="30" rx="6" fill={light} fillOpacity="0.9" />
            <rect x={-10} y={36} width="20" height="5" rx="2" fill={main} />
          </Hang>
          <Hang x={150} len={110}>
            <rect x={-8} y={0} width="16" height="6" rx="2" fill={main} />
            <rect x={-9} y={6} width="18" height="26" rx="6" fill={light} fillOpacity="0.9" />
            <rect x={-9} y={32} width="18" height="5" rx="2" fill={main} />
          </Hang>
        </>
      );
    case "eggs":
      return (
        <>
          {[
            { x: 32, len: 40, c: "#f9a8d4", s: "#ffffff" },
            { x: 84, len: 78, c: "#fde047", s: "#f472b6" },
            { x: 138, len: 28, c: "#7dd3fc", s: "#ffffff" },
          ].map((e) => (
            <Hang key={e.x} x={e.x} len={e.len}>
              <ellipse cx={0} cy={24} rx={17} ry={23} fill={e.c} />
              <path d="M-16 20 L-8 14 L0 20 L8 14 L16 20" fill="none" stroke={e.s} strokeWidth="3" strokeLinejoin="round" />
              <path d="M-15 32 Q0 38 15 32" fill="none" stroke={e.s} strokeWidth="3" />
              <ellipse cx={-6} cy={8} rx={4} ry={7} fill="#fff" fillOpacity="0.35" />
            </Hang>
          ))}
          {spark(146, 120, 0.5)}
        </>
      );
    case "hearts":
      return (
        <>
          {[
            { x: 32, len: 38, s: 1.7, c: main },
            { x: 86, len: 84, s: 2.2, c: "#fda4af" },
            { x: 140, len: 24, s: 1.4, c: "#ffffff" },
          ].map((h) => (
            <Hang key={h.x} x={h.x} len={h.len}>
              <path d={HEART} transform={`translate(${-12 * h.s} 0) scale(${h.s})`} fill={h.c} />
            </Hang>
          ))}
          {spark(146, 120, 0.5)}
        </>
      );
    case "flowers":
      return (
        <>
          {[
            { x: 34, len: 40, s: 1.2, c: main },
            { x: 86, len: 86, s: 1.5, c: "#ffffff" },
            { x: 140, len: 28, s: 1, c: light },
          ].map((fl) => (
            <Hang key={fl.x} x={fl.x} len={fl.len}>
              <g transform={`translate(0 ${18 * fl.s}) scale(${fl.s})`}>
                {[0, 72, 144, 216, 288].map((a) => (
                  <circle key={a} cx={0} cy={-11} r={9} fill={fl.c} fillOpacity="0.95" transform={`rotate(${a})`} />
                ))}
                <circle cx={0} cy={0} r={6} fill="#fbbf24" />
              </g>
            </Hang>
          ))}
          {spark(146, 126, 0.5)}
        </>
      );
    case "light":
      return (
        <>
          <defs>
            <radialGradient id="halo">
              <stop offset="0" stopColor={light} stopOpacity="0.9" />
              <stop offset="1" stopColor={main} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="90" cy="80" r="70" fill="url(#halo)" className="festive-bulb" />
          {spark(66, 56, 2.2)}
          {spark(130, 40, 0.9, 0.7)}
          {spark(140, 120, 0.6, 1.4)}
          {spark(30, 130, 0.5, 0.4)}
        </>
      );
    case "stars":
    default:
      return (
        <>
          {spark(70, 40, 2.4)}
          {spark(130, 100, 1.2, 0.8)}
          {spark(30, 124, 0.8, 1.5)}
          {spark(138, 24, 0.7, 0.4)}
        </>
      );
  }
}

/** Carte de vœux de la fête en cours : élégante, aux couleurs de la fête. */
export function FestiveGreeting({ lang }: { lang: "fr" | "en" }) {
  const f = useFestival();
  if (!f) return null;
  const { festival, year } = f;
  const t = festival[lang];
  const fr = lang === "fr";
  const long = t.title.length > 17;
  return (
    <div
      className="festive-card relative z-10 mb-7 w-full max-w-[600px] overflow-hidden rounded-[1.75rem] p-6 pr-28 sm:p-8 sm:pr-40"
      style={{ ["--fm" as string]: festival.main, ["--fl" as string]: festival.light, ["--frgb" as string]: festival.rgb }}
    >
      <svg className="pointer-events-none absolute right-2 top-0 h-[170px] w-[130px] sm:right-6 sm:h-[200px] sm:w-[170px]" viewBox="0 0 170 200" aria-hidden="true">
        <Ornament kind={festival.ornament} main={festival.main} light={festival.light} />
      </svg>
      <p className="text-[0.72rem] font-bold uppercase tracking-[0.28em] sm:text-xs" style={{ color: "var(--fl)" }}>
        {fr ? "DONEVA WEB vous souhaite" : "DONEVA WEB wishes you"}
      </p>
      <p className={`festive-title font-display mt-2 font-extrabold leading-[1.04] tracking-[-0.03em] ${long ? "text-[1.7rem] sm:text-[2.3rem]" : "text-[2.3rem] sm:text-[3.1rem]"}`}>{t.title}</p>
      <p className="font-display mt-1 text-[1.05rem] font-bold leading-tight text-white sm:text-[1.4rem]">{t.sub.replace("{year}", String(year))}</p>
      <div className="my-4 flex items-center gap-3" aria-hidden="true">
        <span className="h-px w-16" style={{ background: "linear-gradient(to right, var(--fm), transparent)" }} />
        <span className="h-2 w-2 rotate-45" style={{ background: "var(--fm)", boxShadow: "0 0 12px var(--fm)" }} />
        <span className="h-px w-16" style={{ background: "linear-gradient(to left, var(--fm), transparent)" }} />
      </div>
      <p className="text-sm leading-relaxed text-white/90 sm:text-[0.98rem]">{t.text}</p>
    </div>
  );
}
