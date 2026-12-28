// Logo DONEVA WEB : symbole vectoriel original + textes convertis en tracés (aucune police requise).
import opentype from "opentype.js";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const require = createRequire(import.meta.url);
function loadFont(file) {
  const buf = readFileSync(require.resolve(file));
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}

const f800 = loadFont("@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-800-normal.woff");
const f700 = loadFont("@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-700-normal.woff");

/** Retourne { d, width } d'un texte converti en tracé. */
export function textPath(font, text, x, y, size, letterSpacing = 0) {
  let cx = x;
  let d = "";
  for (const ch of text) {
    const glyph = font.charToGlyph(ch);
    const p = glyph.getPath(cx, y, size);
    d += p.toPathData(2);
    cx += (glyph.advanceWidth / font.unitsPerEm) * size + letterSpacing;
  }
  return { d, width: cx - x - letterSpacing };
}

// ───────── Symbole ─────────
// Un « D » stylisé, ouvert à gauche, traversé par une lame d'énergie (mouvement, création, code).
function markDefs(id) {
  return `
  <linearGradient id="${id}-d" x1="30" y1="10" x2="92" y2="86" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#8FD3FF"/>
  </linearGradient>
  <linearGradient id="${id}-s" x1="0" y1="96" x2="74" y2="26" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#0B5BFF"/><stop offset=".55" stop-color="#087BFF"/><stop offset="1" stop-color="#00BFFF"/>
  </linearGradient>
  <linearGradient id="${id}-h" x1="10" y1="90" x2="70" y2="34" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#00BFFF" stop-opacity="0"/><stop offset="1" stop-color="#BFEFFF" stop-opacity=".9"/>
  </linearGradient>`;
}

// light: version pour fonds clairs (D bleu nuit)
function markBody(id, light = false) {
  const dFill = light ? "#06152F" : `url(#${id}-d)`;
  return `
  <path fill="${dFill}" d="M42 10 H61 C83 10 97 27 97 47 C97 67 83 84 61 84 H24 L33 67 H60 C72 67 79 59 79 47 C79 35 72 27 60 27 H49 Z"/>
  <path fill="url(#${id}-s)" d="M0 98 C4 64 30 36 80 25 C50 40 31 62 21 98 Z"/>
  <path fill="url(#${id}-h)" d="M0 98 C4 64 30 36 80 25 C46 36 18 62 11 98 Z" opacity=".55"/>`;
}

export function markSvg({ light = false, size = 100 } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="DONEVA WEB"><defs>${markDefs("m")}</defs>${markBody("m", light)}</svg>`;
}

export function faviconSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="DONEVA WEB">
<defs><linearGradient id="bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#0B2A5E"/><stop offset="1" stop-color="#06152F"/></linearGradient>${markDefs("f")}</defs>
<rect width="64" height="64" rx="15" fill="url(#bg)"/>
<g transform="translate(8 8) scale(.48)">${markBody("f")}</g></svg>`;
}

/**
 * Logo horizontal : symbole + « DONEVA WEB » (+ signature).
 * dark = pour fonds sombres (DONE en blanc) ; sinon DONE en bleu nuit.
 */
export function horizontalSvg({ dark = true, signature = true, id = "h" } = {}) {
  const size = 60;
  const done = textPath(f800, "DONEVA", 0, 0, size, 1);
  const web = textPath(f800, "WEB", done.width + 14, 0, size, 1);
  const tx = 112; // début du texte après le symbole
  const sigSize = 15.5;
  const sig = textPath(f700, "Your Vision. Our Digital Expertise.", 0, 0, sigSize, 0.2);
  const textW = done.width + 14 + web.width;
  const width = tx + Math.max(textW, sig.width) + 6;
  const height = signature ? 100 : 100;
  const baseY = signature ? 56 : 66;
  const c1 = dark ? "#FFFFFF" : "#06152F";
  const c2 = dark ? "#9FB7DE" : "#3B4F75";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.ceil(width)} ${height}" width="${Math.ceil(width)}" height="${height}" role="img" aria-label="DONEVA WEB — Your Vision. Our Digital Expertise."><defs>${markDefs(id)}<linearGradient id="${id}-w" x1="0" x2="1"><stop offset="0" stop-color="#087BFF"/><stop offset="1" stop-color="#00BFFF"/></linearGradient></defs>
<g transform="translate(0 0)">${markBody(id, !dark)}</g>
<g transform="translate(${tx} ${baseY})"><path fill="${c1}" d="${done.d}"/><g><path fill="url(#${id}-w)" d="${web.d}"/></g></g>
${signature ? `<g transform="translate(${tx + 1} ${baseY + 25})"><path fill="${c2}" d="${sig.d}"/></g>` : ""}
</svg>`;
}

/** Version compacte : symbole + DONEVA WEB sans signature. */
export function compactSvg({ dark = true } = {}) {
  return horizontalSvg({ dark, signature: false, id: dark ? "cd" : "cl" });
}

/** Signature graphique (symbole + signature officielle, centrée). */
export function signatureSvg({ dark = true } = {}) {
  const sig = textPath(f700, "Your Vision. Our Digital Expertise.", 0, 0, 22, 0.3);
  const c = dark ? "#9FB7DE" : "#3B4F75";
  const w = Math.ceil(sig.width) + 20;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 140" width="${w}" height="140" role="img" aria-label="DONEVA WEB — Your Vision. Our Digital Expertise."><defs>${markDefs("s")}</defs>
<g transform="translate(${w / 2 - 38} 0) scale(.76)">${markBody("s", !dark)}</g>
<g transform="translate(10 124)"><path fill="${c}" d="${sig.d}"/></g></svg>`;
}

export { markBody, markDefs, f800, f700 };
