/** Éléments décoratifs (art) : anneaux orbitaux, circuits, ornements. Tous masqués aux lecteurs d'écran. */

export function OrbitArt({ className = "" }: { className?: string }) {
  return (
    <svg className={`pointer-events-none ${className}`} viewBox="0 0 800 800" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="oa-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#00b8d9" stopOpacity="0.9" />
          <stop offset="1" stopColor="#2563eb" stopOpacity="0.1" />
        </linearGradient>
      </defs>
      <g className="orbit-spin-slow" style={{ transformOrigin: "400px 400px" }}>
        <circle cx="400" cy="400" r="370" stroke="url(#oa-g)" strokeWidth="1.2" strokeDasharray="2 10" />
        <circle cx="400" cy="30" r="6" fill="#00b8d9" />
        <circle cx="400" cy="30" r="14" fill="#00b8d9" opacity="0.25" />
      </g>
      <g className="orbit-spin-rev" style={{ transformOrigin: "400px 400px" }}>
        <circle cx="400" cy="400" r="290" stroke="url(#oa-g)" strokeWidth="1" strokeDasharray="60 14 6 14" />
        <circle cx="690" cy="400" r="5" fill="#fff" />
        <circle cx="690" cy="400" r="12" fill="#2563eb" opacity="0.35" />
      </g>
      <g className="orbit-spin-slow" style={{ transformOrigin: "400px 400px" }}>
        <circle cx="400" cy="400" r="210" stroke="url(#oa-g)" strokeWidth="1" strokeDasharray="1 7" />
        <circle cx="190" cy="400" r="4" fill="#00b8d9" />
      </g>
    </svg>
  );
}

export function CircuitArt({ className = "" }: { className?: string }) {
  return (
    <svg className={`pointer-events-none ${className}`} viewBox="0 0 600 300" fill="none" aria-hidden="true">
      <g stroke="#00b8d9" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.55">
        <path d="M0 40h120l30 30h110l24-24h90" />
        <path d="M0 110h70l26 26h150l30-30h120l40 40h64" />
        <path d="M0 190h160l34 34h90l30-30h140" />
        <path d="M60 300v-60l30-30h60" />
        <path d="M420 0v50l30 30h150" />
      </g>
      <g fill="#00b8d9">
        <circle cx="384" cy="46" r="4" />
        <circle cx="560" cy="146" r="4" />
        <circle cx="444" cy="194" r="4" />
        <circle cx="150" cy="210" r="4" />
        <circle cx="600" cy="80" r="4" />
      </g>
    </svg>
  );
}

/** Ornement central des titres : losange lumineux. */
export function Gem({ className = "" }: { className?: string }) {
  return (
    <span className={`relative inline-block h-2.5 w-2.5 rotate-45 bg-gradient-to-br from-sky to-electric shadow-[0_0_14px_rgba(0,184,217,0.95)] ${className}`} aria-hidden="true" />
  );
}
