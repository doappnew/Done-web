// Petite boîte à outils SVG partagée par toutes les illustrations DONEVA WEB.
export const C = {
  navy: "#06152F",
  navy2: "#0A1F45",
  navy3: "#0E2B5C",
  navy4: "#14397A",
  blue: "#087BFF",
  cyan: "#00BFFF",
  ice: "#BFE6FF",
  white: "#FFFFFF",
  line: "#1F5CB8",
  mute: "#6F8FC4",
};

export const r = (n) => Math.round(n * 100) / 100;

/** Dégradés et filtres communs, préfixés pour éviter les collisions d'identifiants. */
export function defs(p) {
  return `
<linearGradient id="${p}-blue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.blue}"/><stop offset="1" stop-color="${C.cyan}"/></linearGradient>
<linearGradient id="${p}-blueV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.blue}"/></linearGradient>
<linearGradient id="${p}-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7FC8FF" stop-opacity=".22"/><stop offset="1" stop-color="#087BFF" stop-opacity=".07"/></linearGradient>
<linearGradient id="${p}-panel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12326E"/><stop offset="1" stop-color="#0A1F45"/></linearGradient>
<radialGradient id="${p}-bgr" cx=".5" cy=".38" r=".85"><stop offset="0" stop-color="#123C86"/><stop offset=".55" stop-color="#0A2152"/><stop offset="1" stop-color="#06152F"/></radialGradient>
<radialGradient id="${p}-orb" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#00BFFF" stop-opacity=".55"/><stop offset="1" stop-color="#00BFFF" stop-opacity="0"/></radialGradient>
<filter id="${p}-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>
<filter id="${p}-glow2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
<filter id="${p}-shadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#000A22" flood-opacity=".55"/></filter>
<pattern id="${p}-grid" width="32" height="32" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1.2" fill="#3C7BD8" fill-opacity=".28"/></pattern>`;
}

/** Fond de carte : bleu nuit, halos, grille de points. */
export function bg(w, h, p, { rx = 28, orbs = [[0.2, 0.15, 260], [0.85, 0.9, 300]] } = {}) {
  const orbSvg = orbs
    .map(([ox, oy, or]) => `<circle cx="${r(w * ox)}" cy="${r(h * oy)}" r="${or}" fill="url(#${p}-orb)" opacity=".55"/>`)
    .join("");
  return `<rect width="${w}" height="${h}" rx="${rx}" fill="url(#${p}-bgr)"/><rect width="${w}" height="${h}" rx="${rx}" fill="url(#${p}-grid)"/>${orbSvg}`;
}

export function svgWrap(w, h, p, inner, { label = "", clip = true } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}"><defs>${defs(p)}${clip ? `<clipPath id="${p}-clip"><rect width="${w}" height="${h}" rx="28"/></clipPath>` : ""}</defs>${clip ? `<g clip-path="url(#${p}-clip)">` : "<g>"}${inner}</g></svg>`;
}

/** Fenêtre d'application / navigateur. */
export function win(x, y, w, h, p, { bar = true, fill = null, stroke = C.line, rx = 14, shadow = true } = {}) {
  const f = fill ?? `url(#${p}-panel)`;
  return `<g ${shadow ? `filter="url(#${p}-shadow)"` : ""}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" stroke="${stroke}" stroke-width="1.5"/></g>
${bar ? `<path d="M${x} ${y + 30} V${y + rx} a${rx} ${rx} 0 0 1 ${rx} -${rx} H${x + w - rx} a${rx} ${rx} 0 0 1 ${rx} ${rx} V${y + 30} Z" fill="#0F2A5E"/>
<circle cx="${x + 18}" cy="${y + 15}" r="4.5" fill="#FF6B6B"/><circle cx="${x + 33}" cy="${y + 15}" r="4.5" fill="#FFC857"/><circle cx="${x + 48}" cy="${y + 15}" r="4.5" fill="#3DDC97"/>` : ""}`;
}

/** Barres de texte factices (lignes). */
export function bars(x, y, widths, { h = 8, gap = 16, fill = "#2E5FB0", op = 0.9 } = {}) {
  return widths
    .map((w, i) => `<rect x="${x}" y="${r(y + i * gap)}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}" opacity="${op}"/>`)
    .join("");
}

export function pill(x, y, w, h, p, label = true) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="url(#${p}-blue)"/>${label ? `<rect x="${x + w * 0.22}" y="${y + h / 2 - 3}" width="${w * 0.56}" height="6" rx="3" fill="#fff" opacity=".9"/>` : ""}`;
}

export function glowDot(cx, cy, rad, p, color = C.cyan) {
  return `<circle cx="${cx}" cy="${cy}" r="${rad * 2.6}" fill="${color}" opacity=".35" filter="url(#${p}-glow2)"/><circle cx="${cx}" cy="${cy}" r="${rad}" fill="${color}"/>`;
}

export function sparkle(cx, cy, s, fill = "#fff", op = 1) {
  return `<path d="M${cx} ${cy - s} Q${cx + s * 0.12} ${cy - s * 0.12} ${cx + s} ${cy} Q${cx + s * 0.12} ${cy + s * 0.12} ${cx} ${cy + s} Q${cx - s * 0.12} ${cy + s * 0.12} ${cx - s} ${cy} Q${cx - s * 0.12} ${cy - s * 0.12} ${cx} ${cy - s} Z" fill="${fill}" opacity="${op}"/>`;
}

/** Engrenage (n dents). */
export function gear(cx, cy, rOut, rIn, teeth, p, { fill = `url(#${p}-blue)`, hole = 0.38 } = {}) {
  const pts = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const pushPt = (ang, rad) => pts.push(`${r(cx + Math.cos(ang) * rad)},${r(cy + Math.sin(ang) * rad)}`);
    pushPt(a - step * 0.28, rIn);
    pushPt(a - step * 0.16, rOut);
    pushPt(a + step * 0.16, rOut);
    pushPt(a + step * 0.28, rIn);
  }
  return `<polygon points="${pts.join(" ")}" fill="${fill}" stroke-linejoin="round"/><circle cx="${cx}" cy="${cy}" r="${r(rIn * hole * 1.6)}" fill="#0A1F45"/><circle cx="${cx}" cy="${cy}" r="${r(rIn * hole * 1.6)}" fill="none" stroke="#7FD4FF" stroke-opacity=".5" stroke-width="2"/>`;
}

/** Cube isométrique. */
export function cube(cx, cy, s, p, { top = "#7FD8FF", left = C.blue, right = "#0A55C9", stroke = "#CFF1FF" } = {}) {
  const h = s * 0.5;
  const t = `${cx},${cy - s} ${cx + s * 0.87},${cy - s + h} ${cx},${cy - s + 2 * h} ${cx - s * 0.87},${cy - s + h}`;
  const l = `${cx - s * 0.87},${cy - s + h} ${cx},${cy - s + 2 * h} ${cx},${cy + s} ${cx - s * 0.87},${cy + h}`;
  const rr = `${cx + s * 0.87},${cy - s + h} ${cx},${cy - s + 2 * h} ${cx},${cy + s} ${cx + s * 0.87},${cy + h}`;
  return `<g stroke="${stroke}" stroke-opacity=".6" stroke-width="1.5" stroke-linejoin="round"><polygon points="${l}" fill="${left}"/><polygon points="${rr}" fill="${right}"/><polygon points="${t}" fill="${top}"/></g>`;
}

export function hexPath(cx, cy, rad) {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 6 + (i * Math.PI) / 3;
    pts.push(`${r(cx + Math.cos(a) * rad)},${r(cy + Math.sin(a) * rad)}`);
  }
  return pts.join(" ");
}

/** Pseudo-aléatoire déterministe (reproductible). */
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
