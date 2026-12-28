// Illustrations de services et de projets (SVG originaux, 800×600), une par catégorie.
import { C, r, bg, svgWrap, win, bars, pill, glowDot, sparkle, gear, cube, hexPath, rng } from "./kit.mjs";
import { f800, textPath } from "./logo.mjs";

const W = 800;
const H = 600;

// ───────────────────────── 1. Création de sites web ─────────────────────────
export function serviceWeb() {
  const p = "sw";
  const inner = `
${bg(W, H, p)}
<!-- fenêtre principale -->
${win(120, 100, 470, 330, p)}
<rect x="140" y="146" width="430" height="34" rx="8" fill="#0F2A5E"/>
<rect x="152" y="157" width="48" height="12" rx="6" fill="url(#${p}-blue)"/>
${bars(330, 160, [36, 36, 36, 36], { h: 6, gap: 0 }).replace(/x="330"/, 'x="330"')}
<rect x="330" y="160" width="40" height="6" rx="3" fill="#4D7FD0"/><rect x="384" y="160" width="40" height="6" rx="3" fill="#4D7FD0"/><rect x="438" y="160" width="40" height="6" rx="3" fill="#4D7FD0"/><rect x="496" y="152" width="62" height="22" rx="11" fill="url(#${p}-blue)"/>
<!-- héros du site -->
<rect x="140" y="192" width="430" height="128" rx="10" fill="#0C2656"/>
<rect x="160" y="214" width="190" height="14" rx="7" fill="#fff" opacity=".95"/>
<rect x="160" y="238" width="150" height="14" rx="7" fill="url(#${p}-blue)"/>
${bars(160, 266, [200, 170], { h: 7, gap: 14, fill: "#4D7FD0" })}
${pill(160, 292, 92, 22, p)}
<circle cx="470" cy="256" r="48" fill="url(#${p}-blue)" opacity=".9"/>
<circle cx="470" cy="256" r="48" fill="none" stroke="#CFF1FF" stroke-opacity=".6" stroke-width="2"/>
<path d="M436 270 Q470 232 504 262" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="3" stroke-linecap="round"/>
<circle cx="496" cy="230" r="7" fill="#fff"/>
<!-- cartes -->
<g>
<rect x="140" y="332" width="134" height="84" rx="10" fill="#0C2656" stroke="#1F5CB8" stroke-opacity=".6"/>
<rect x="152" y="344" width="30" height="30" rx="8" fill="url(#${p}-blue)"/>${bars(152, 384, [100, 70], { h: 6, gap: 12, fill: "#4D7FD0" })}
<rect x="288" y="332" width="134" height="84" rx="10" fill="#0C2656" stroke="#1F5CB8" stroke-opacity=".6"/>
<circle cx="312" cy="359" r="15" fill="none" stroke="${C.cyan}" stroke-width="5"/>${bars(300, 384, [100, 70], { h: 6, gap: 12, fill: "#4D7FD0" })}
<rect x="436" y="332" width="134" height="84" rx="10" fill="#0C2656" stroke="#1F5CB8" stroke-opacity=".6"/>
<path d="M448 372 l14 -14 l12 10 l16 -22" fill="none" stroke="${C.cyan}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>${bars(448, 384, [100, 70], { h: 6, gap: 12, fill: "#4D7FD0" })}
</g>
<!-- téléphone responsive -->
<g filter="url(#${p}-shadow)"><rect x="560" y="196" width="150" height="290" rx="24" fill="#071A3C" stroke="#4D9BFF" stroke-width="2.5"/></g>
<rect x="572" y="214" width="126" height="254" rx="14" fill="#0C2656"/>
<rect x="618" y="204" width="34" height="6" rx="3" fill="#1F5CB8"/>
<rect x="584" y="228" width="102" height="64" rx="10" fill="url(#${p}-blue)" opacity=".85"/>
<rect x="596" y="244" width="64" height="9" rx="4.5" fill="#fff"/><rect x="596" y="262" width="44" height="8" rx="4" fill="#fff" opacity=".7"/>
${bars(584, 306, [100, 80, 92], { h: 7, gap: 16, fill: "#4D7FD0" })}
<rect x="584" y="360" width="48" height="48" rx="10" fill="#14397A"/><rect x="640" y="360" width="46" height="48" rx="10" fill="#14397A"/>
${pill(584, 424, 102, 26, p)}
<!-- code flottant + curseur -->
<g filter="url(#${p}-shadow)"><rect x="60" y="360" width="150" height="100" rx="14" fill="#0F2A5E" stroke="#4D9BFF" stroke-opacity=".6" stroke-width="1.5"/></g>
<path d="M104 388 L82 410 L104 432" fill="none" stroke="${C.cyan}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M166 388 L188 410 L166 432" fill="none" stroke="${C.cyan}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M144 382 L126 440" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
<path d="M650 120 l0 56 l16 -14 l12 28 l12 -6 l-12 -27 l22 -2 Z" fill="#fff" stroke="${C.blue}" stroke-width="3" stroke-linejoin="round"/>
${glowDot(100, 140, 5, p)}${glowDot(700, 530, 5, p)}${sparkle(660, 90, 14)}${sparkle(90, 300, 10, C.cyan)}
`;
  return svgWrap(W, H, p, inner, { label: "Création de sites web — fenêtre de site et version mobile" });
}

// ───────────────────────── 2. Développement d'applications ─────────────────────────
export function serviceApp() {
  const p = "sa";
  const rnd = rng(7);
  const bars2 = Array.from({ length: 9 }, (_, i) => 30 + rnd() * 90 + i * 4);
  const barSvg = bars2
    .map((h, i) => `<rect x="${236 + i * 28}" y="${r(380 - h)}" width="16" height="${r(h)}" rx="5" fill="url(#${p}-blueV)" opacity="${i === 6 ? 1 : 0.75}"/>`)
    .join("");
  const inner = `
${bg(W, H, p)}
<!-- fenêtre de code derrière -->
${win(430, 70, 300, 190, p, { fill: "#0B1E47" })}
${["#FF79C6", "#8BE9FD", "#50FA7B", "#F1FA8C", "#BD93F9"]
  .map((c, i) => `<rect x="${452 + (i % 2) * 22}" y="${118 + i * 24}" width="${70 + ((i * 37) % 90)}" height="8" rx="4" fill="${c}" opacity=".85"/><rect x="${540 + (i % 2) * 22 + ((i * 37) % 90) * 0}" y="${118 + i * 24}" width="${50 + ((i * 53) % 70)}" height="8" rx="4" fill="#4D7FD0" opacity=".7"/>`)
  .join("")}
<!-- tableau de bord -->
${win(90, 150, 520, 360, p)}
<rect x="90" y="180" width="108" height="330" fill="#0B2250"/>
<rect x="90" y="180" width="108" height="330" rx="0" fill="none"/>
<circle cx="116" cy="212" r="12" fill="url(#${p}-blue)"/>${bars(136, 208, [40], { h: 8, fill: "#fff" })}
${[0, 1, 2, 3, 4].map((i) => `<rect x="108" y="${250 + i * 38}" width="72" height="26" rx="8" fill="${i === 1 ? "url(#" + p + "-blue)" : "#14397A"}" opacity="${i === 1 ? 1 : 0.8}"/>`).join("")}
<!-- KPI -->
${[0, 1, 2]
  .map(
    (i) => `<rect x="${216 + i * 126}" y="198" width="114" height="62" rx="10" fill="#0C2656" stroke="#1F5CB8" stroke-opacity=".6"/>
<rect x="${228 + i * 126}" y="212" width="50" height="7" rx="3.5" fill="#4D7FD0"/><rect x="${228 + i * 126}" y="230" width="74" height="14" rx="7" fill="${i === 0 ? "url(#" + p + "-blue)" : "#fff"}" opacity="${i === 0 ? 1 : 0.92}"/>`
  )
  .join("")}
<!-- graphique -->
<rect x="216" y="274" width="378" height="222" rx="12" fill="#0C2656" stroke="#1F5CB8" stroke-opacity=".6"/>
${barSvg}
<path d="M236 360 C 290 330 320 350 372 310 S 456 300 490 270 S 540 290 574 292" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
${glowDot(574, 292, 6, p, "#fff")}
<!-- carte mobile -->
<g filter="url(#${p}-shadow)"><rect x="590" y="260" width="130" height="250" rx="22" fill="#071A3C" stroke="#4D9BFF" stroke-width="2.5"/></g>
<rect x="601" y="276" width="108" height="218" rx="13" fill="#0C2656"/>
<circle cx="655" cy="320" r="26" fill="url(#${p}-blue)"/><path d="M644 320 l8 8 l14 -16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
${bars(615, 366, [80, 60], { h: 8, gap: 16, fill: "#4D7FD0" })}
<rect x="615" y="406" width="80" height="22" rx="8" fill="#14397A"/><rect x="615" y="436" width="80" height="22" rx="8" fill="#14397A"/>
<!-- base de données + engrenage -->
<g transform="translate(70 70)">
<ellipse cx="40" cy="22" rx="40" ry="14" fill="#7FD8FF"/><path d="M0 22 v44 a40 14 0 0 0 80 0 v-44" fill="${C.blue}"/><ellipse cx="40" cy="22" rx="40" ry="14" fill="#7FD8FF"/>
<path d="M0 44 a40 14 0 0 0 80 0" fill="none" stroke="#CFF1FF" stroke-opacity=".7" stroke-width="2"/>
</g>
${gear(700, 150, 34, 27, 10, p)}
${sparkle(40, 420, 12)}${sparkle(760, 400, 9, C.cyan)}${glowDot(420, 56, 5, p)}
`;
  return svgWrap(W, H, p, inner, { label: "Développement d'applications — tableau de bord, mobile et code" });
}

// ───────────────────────── 3. Intelligence artificielle ─────────────────────────
export function serviceAi() {
  const p = "si";
  const cx = 400;
  const cy = 300;
  const rnd = rng(11);
  // réseau de neurones autour de la puce
  const nodes = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2 + rnd() * 0.3;
    const d = 200 + rnd() * 70;
    return [cx + Math.cos(a) * d * 1.25, cy + Math.sin(a) * d * 0.88];
  }).filter(([x, y]) => x > 30 && x < 770 && y > 30 && y < 570);
  const links = nodes
    .map(([x, y], i) => {
      const [x2, y2] = nodes[(i + 1) % nodes.length];
      return `<path d="M${r(x)} ${r(y)} L${cx} ${cy}" stroke="${C.cyan}" stroke-opacity=".28" stroke-width="1.5"/><path d="M${r(x)} ${r(y)} L${r(x2)} ${r(y2)}" stroke="#4D9BFF" stroke-opacity=".35" stroke-width="1.5"/>`;
    })
    .join("");
  const nodeSvg = nodes.map(([x, y], i) => glowDot(r(x), r(y), i % 3 === 0 ? 7 : 4.5, p, i % 3 === 0 ? "#fff" : C.cyan)).join("");
  const pins = Array.from({ length: 6 }, (_, i) => {
    const o = 338 + i * 22;
    const v = 240 + i * 22;
    return `<rect x="${o}" y="194" width="8" height="26" rx="3" fill="#7FD8FF"/><rect x="${o}" y="380" width="8" height="26" rx="3" fill="#7FD8FF"/><rect x="292" y="${v}" width="26" height="8" rx="3" fill="#7FD8FF"/><rect x="482" y="${v}" width="26" height="8" rx="3" fill="#7FD8FF"/>`;
  }).join("");
  const ai = textPath(f800, "AI", 0, 0, 92, 4);
  const inner = `
${bg(W, H, p)}
${links}
<circle cx="${cx}" cy="${cy}" r="150" fill="url(#${p}-orb)" opacity=".9"/>
${pins}
<g filter="url(#${p}-shadow)"><rect x="318" y="218" width="164" height="164" rx="26" fill="#0D2B66" stroke="#7FD8FF" stroke-width="3"/></g>
<rect x="336" y="236" width="128" height="128" rx="16" fill="url(#${p}-blue)"/>
<rect x="336" y="236" width="128" height="128" rx="16" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>
<g transform="translate(${cx - ai.width / 2} ${cy + 32})"><path d="${ai.d}" fill="#fff"/></g>
${nodeSvg}
<!-- bulles de chat -->
<g filter="url(#${p}-shadow)"><path d="M70 440 h190 a18 18 0 0 1 18 18 v44 a18 18 0 0 1 -18 18 h-130 l-30 26 v-26 h-30 a18 18 0 0 1 -18 -18 v-44 a18 18 0 0 1 18 -18 Z" fill="#0F2A5E" stroke="#4D9BFF" stroke-opacity=".7" stroke-width="1.5"/></g>
${bars(92, 468, [140, 100], { h: 8, gap: 18, fill: "#8CC3FF" })}
<g filter="url(#${p}-shadow)"><path d="M540 70 h190 a18 18 0 0 1 18 18 v44 a18 18 0 0 1 -18 18 h-30 v26 l-30 -26 h-130 a18 18 0 0 1 -18 -18 v-44 a18 18 0 0 1 18 -18 Z" fill="url(#${p}-blue)"/></g>
${bars(562, 98, [150, 110], { h: 8, gap: 18, fill: "#fff", op: 0.95 })}
${sparkle(130, 120, 20)}${sparkle(190, 82, 10, C.cyan)}${sparkle(700, 500, 16)}${sparkle(742, 456, 8, C.cyan)}
`;
  return svgWrap(W, H, p, inner, { label: "Intelligence artificielle — puce IA et réseau neuronal" });
}

// ───────────────────────── 4. Web3 & blockchain ─────────────────────────
export function serviceWeb3() {
  const p = "s3";
  const chain = [
    [150, 390, 46],
    [300, 330, 52],
    [470, 290, 58],
    [640, 240, 52],
  ];
  const links = chain
    .slice(0, -1)
    .map(([x, y], i) => {
      const [x2, y2] = chain[i + 1];
      return `<path d="M${x + 40} ${y} L${x2 - 40} ${y2}" stroke="${C.cyan}" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/><path d="M${x + 40} ${y} L${x2 - 40} ${y2}" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/>`;
    })
    .join("");
  const rnd = rng(3);
  const hexes = Array.from({ length: 11 }, () => {
    const x = 40 + rnd() * 720;
    const y = 40 + rnd() * 520;
    const s = 14 + rnd() * 26;
    return `<polygon points="${hexPath(r(x), r(y), r(s))}" fill="none" stroke="#4D9BFF" stroke-opacity="${r(0.18 + rnd() * 0.25)}" stroke-width="1.5"/>`;
  }).join("");
  const inner = `
${bg(W, H, p)}
${hexes}
${links}
${chain.map(([x, y, s], i) => `<g ${i === 2 ? `filter="url(#${p}-shadow)"` : ""}>${cube(x, y, s, p)}</g>`).join("")}
${chain.map(([x, y]) => glowDot(x, y + 2, 4, p, "#fff")).join("")}
<!-- jeton -->
<g filter="url(#${p}-shadow)"><circle cx="560" cy="460" r="74" fill="#0A55C9"/><circle cx="560" cy="460" r="74" fill="none" stroke="#CFF1FF" stroke-width="3" stroke-opacity=".8"/>
<circle cx="560" cy="460" r="58" fill="url(#${p}-blue)" stroke="#fff" stroke-opacity=".6" stroke-width="2"/></g>
<polygon points="${hexPath(560, 460, 30)}" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>
<circle cx="560" cy="460" r="8" fill="#fff"/>
<!-- portefeuille / bouclier -->
<g filter="url(#${p}-shadow)"><path d="M180 116 l70 -28 l70 28 v66 c0 48 -30 80 -70 98 c-40 -18 -70 -50 -70 -98 Z" fill="#0F2A5E" stroke="#4D9BFF" stroke-width="2.5"/></g>
<path d="M214 186 l28 28 l46 -56" fill="none" stroke="${C.cyan}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
<!-- fenêtre transaction -->
${win(70, 440, 260, 110, p)}
${bars(92, 488, [150, 110], { h: 8, gap: 18, fill: "#4D7FD0" })}<rect x="246" y="488" width="64" height="26" rx="13" fill="url(#${p}-blue)"/>
${sparkle(720, 120, 18)}${sparkle(60, 300, 10, C.cyan)}${glowDot(730, 330, 5, p)}
`;
  return svgWrap(W, H, p, inner, { label: "Web3 et blockchain — chaîne de blocs, jeton et bouclier de sécurité" });
}

// ───────────────────────── 5. Design et conception ─────────────────────────
export function serviceDesign() {
  const p = "sd";
  const swatches = [C.blue, C.cyan, "#7B61FF", "#FF7AB6", "#FFC857"];
  const inner = `
${bg(W, H, p)}
<!-- plan de travail -->
${win(100, 90, 420, 340, p)}
<rect x="120" y="134" width="380" height="276" rx="10" fill="#0A1F45" stroke="#1F5CB8" stroke-dasharray="6 6" stroke-opacity=".7"/>
<rect x="140" y="152" width="340" height="40" rx="8" fill="#14397A"/><circle cx="162" cy="172" r="10" fill="url(#${p}-blue)"/>${bars(184, 168, [70, 50], { h: 6, gap: 12, fill: "#8CC3FF" })}
<rect x="140" y="204" width="210" height="130" rx="10" fill="url(#${p}-blue)" opacity=".92"/>
<circle cx="245" cy="269" r="34" fill="#fff" opacity=".22"/><path d="M222 288 l20 -26 l14 16 l12 -12 l22 22 Z" fill="#fff" opacity=".85"/>
<rect x="362" y="204" width="118" height="60" rx="10" fill="#14397A"/><rect x="362" y="274" width="118" height="60" rx="10" fill="#14397A"/>
${bars(374, 222, [70, 50], { h: 7, gap: 14, fill: "#8CC3FF" })}${bars(374, 292, [70, 50], { h: 7, gap: 14, fill: "#8CC3FF" })}
${bars(140, 350, [180, 140, 160], { h: 7, gap: 16, fill: "#4D7FD0" })}
<!-- poignées de sélection -->
<g fill="#fff" stroke="${C.blue}" stroke-width="2"><rect x="135" y="199" width="10" height="10"/><rect x="345" y="199" width="10" height="10"/><rect x="135" y="329" width="10" height="10"/><rect x="345" y="329" width="10" height="10"/></g>
<!-- palette -->
<g filter="url(#${p}-shadow)"><rect x="470" y="336" width="250" height="110" rx="18" fill="#0F2A5E" stroke="#4D9BFF" stroke-opacity=".6" stroke-width="1.5"/></g>
${swatches.map((c, i) => `<circle cx="${504 + i * 46}" cy="378" r="19" fill="${c}" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>`).join("")}
${bars(492, 416, [140, 90], { h: 7, gap: 14, fill: "#4D7FD0" })}
<!-- courbe de Bézier -->
<path d="M560 130 C 610 60, 700 70, 720 150 S 650 250, 590 210" fill="none" stroke="${C.cyan}" stroke-width="5" stroke-linecap="round"/>
<path d="M560 130 L 600 80 M720 150 L 690 215" stroke="#fff" stroke-opacity=".6" stroke-width="1.5" stroke-dasharray="4 4"/>
<g fill="#fff" stroke="${C.blue}" stroke-width="3"><rect x="552" y="122" width="16" height="16" rx="3"/><rect x="712" y="142" width="16" height="16" rx="3"/><rect x="582" y="202" width="16" height="16" rx="3"/></g>
<circle cx="600" cy="80" r="6" fill="${C.cyan}"/><circle cx="690" cy="215" r="6" fill="${C.cyan}"/>
<!-- stylo -->
<g transform="translate(634 330) rotate(-35)" filter="url(#${p}-shadow)"><path d="M0 0 l16 -52 h30 l16 52 l-31 40 Z" fill="#fff"/><path d="M0 0 l31 40 l31 -40 Z" fill="url(#${p}-blue)"/><circle cx="31" cy="-14" r="6" fill="#0A1F45"/></g>
<!-- couches -->
<g filter="url(#${p}-shadow)"><rect x="40" y="440" width="170" height="110" rx="16" fill="#0F2A5E" stroke="#4D9BFF" stroke-opacity=".6" stroke-width="1.5"/></g>
${[0, 1, 2].map((i) => `<rect x="58" y="${458 + i * 30}" width="134" height="22" rx="7" fill="${i === 0 ? "url(#" + p + "-blue)" : "#14397A"}"/>`).join("")}
${sparkle(740, 480, 16)}${sparkle(60, 90, 12, C.cyan)}${glowDot(520, 70, 5, p)}
`;
  return svgWrap(W, H, p, inner, { label: "Design et conception — maquette, palette de couleurs et courbe vectorielle" });
}

// ───────────────────────── 6. Maintenance et accompagnement ─────────────────────────
export function serviceMaintenance() {
  const p = "sm";
  // jauge de performance
  const gcx = 590;
  const gcy = 420;
  const arc = (rad, a0, a1) => {
    const x0 = gcx + Math.cos(a0) * rad;
    const y0 = gcy + Math.sin(a0) * rad;
    const x1 = gcx + Math.cos(a1) * rad;
    const y1 = gcy + Math.sin(a1) * rad;
    return `M${r(x0)} ${r(y0)} A${rad} ${rad} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${r(x1)} ${r(y1)}`;
  };
  const needleA = Math.PI * 1.78;
  const inner = `
${bg(W, H, p)}
<!-- grand engrenage -->
${gear(250, 300, 150, 122, 14, p)}
<circle cx="250" cy="300" r="70" fill="#0A1F45" stroke="#7FD8FF" stroke-opacity=".6" stroke-width="3"/>
<!-- bouclier -->
<g filter="url(#${p}-shadow)"><path d="M250 232 l60 24 v50 c0 40 -26 66 -60 80 c-34 -14 -60 -40 -60 -80 v-50 Z" fill="url(#${p}-blue)" stroke="#fff" stroke-opacity=".7" stroke-width="2.5"/></g>
<path d="M222 304 l22 22 l38 -46" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
<!-- petit engrenage -->
${gear(396, 160, 62, 49, 10, p, { fill: "#7FD8FF" })}
<!-- terminal -->
${win(420, 60, 330, 160, p, { fill: "#071A3C" })}
${["#3DDC97", "#8BE9FD", "#F1FA8C", "#3DDC97"].map((c, i) => `<rect x="442" y="${106 + i * 26}" width="14" height="8" rx="2" fill="${c}"/><rect x="464" y="${106 + i * 26}" width="${90 + ((i * 47) % 120)}" height="8" rx="4" fill="#4D7FD0" opacity=".8"/>`).join("")}
<circle cx="722" cy="188" r="14" fill="#3DDC97"/><path d="M715 188 l5 5 l9 -11" fill="none" stroke="#06152F" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
<!-- jauge -->
<g filter="url(#${p}-shadow)"><rect x="440" y="260" width="290" height="250" rx="20" fill="#0F2A5E" stroke="#4D9BFF" stroke-opacity=".6" stroke-width="1.5"/></g>
<path d="${arc(96, Math.PI * 0.85, Math.PI * 2.15)}" fill="none" stroke="#14397A" stroke-width="22" stroke-linecap="round"/>
<path d="${arc(96, Math.PI * 0.85, needleA)}" fill="none" stroke="url(#${p}-blue)" stroke-width="22" stroke-linecap="round"/>
<line x1="${gcx}" y1="${gcy}" x2="${r(gcx + Math.cos(needleA) * 70)}" y2="${r(gcy + Math.sin(needleA) * 70)}" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
<circle cx="${gcx}" cy="${gcy}" r="12" fill="#fff"/><circle cx="${gcx}" cy="${gcy}" r="5" fill="${C.blue}"/>
<rect x="520" y="462" width="140" height="10" rx="5" fill="#4D7FD0" opacity=".8"/><rect x="544" y="482" width="92" height="8" rx="4" fill="#4D7FD0" opacity=".55"/>
<!-- clé -->
<g transform="translate(110 470) rotate(-40)" filter="url(#${p}-shadow)"><rect x="0" y="-9" width="130" height="18" rx="9" fill="#fff"/><path d="M130 -26 a26 26 0 1 1 0 52 l-16 -26 Z" fill="#fff"/><circle cx="146" cy="0" r="11" fill="#0A1F45"/></g>
${sparkle(60, 110, 14)}${sparkle(740, 300, 9, C.cyan)}${glowDot(380, 520, 5, p)}
`;
  return svgWrap(W, H, p, inner, { label: "Maintenance et accompagnement — engrenages, bouclier et indicateur de performance" });
}

// ───────────────────────── Projets ─────────────────────────
export function projectLearningLocal() {
  const p = "pl";
  const inner = `
${bg(W, H, p)}
${win(90, 90, 620, 400, p)}
<!-- professeur virtuel -->
<rect x="112" y="136" width="250" height="330" rx="14" fill="#0C2656"/>
<circle cx="237" cy="270" r="78" fill="url(#${p}-orb)"/>
<circle cx="237" cy="262" r="52" fill="#F2C9A5"/>
<path d="M185 252 q2 -50 52 -52 q50 2 52 52 q-26 -22 -52 -22 q-26 0 -52 22 Z" fill="#14233F"/>
<circle cx="219" cy="268" r="6" fill="#14233F"/><circle cx="255" cy="268" r="6" fill="#14233F"/>
<path d="M222 290 q15 14 30 0" fill="none" stroke="#14233F" stroke-width="4" stroke-linecap="round"/>
<path d="M180 200 l57 -28 l57 28 l-57 28 Z" fill="#fff"/><path d="M205 216 v22 q32 18 64 0 v-22" fill="#E6F2FF"/><path d="M294 200 v34" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="294" cy="238" r="6" fill="${C.cyan}"/>
<path d="M170 366 q10 -52 67 -52 q57 0 67 52 v100 h-134 Z" fill="url(#${p}-blue)"/>
<rect x="198" y="396" width="78" height="10" rx="5" fill="#fff" opacity=".8"/>
<!-- discussion -->
<path d="M394 146 h250 a14 14 0 0 1 14 14 v54 a14 14 0 0 1 -14 14 h-210 l-26 22 v-22 h-14 a14 14 0 0 1 -14 -14 v-54 a14 14 0 0 1 14 -14 Z" fill="#14397A"/>
${bars(418, 168, [190, 140], { h: 8, gap: 18, fill: "#9CCBFF" })}
<path d="M650 242 h-250 a14 14 0 0 0 -14 14 v54 a14 14 0 0 0 14 14 h210 l26 22 v-22 h14 a14 14 0 0 0 14 -14 v-54 a14 14 0 0 0 -14 -14 Z" fill="url(#${p}-blue)" transform="translate(-30 0)"/>
${bars(398, 264, [170, 120], { h: 8, gap: 18, fill: "#fff", op: 0.95 })}
<!-- progression -->
<rect x="388" y="352" width="290" height="96" rx="12" fill="#0C2656" stroke="#1F5CB8" stroke-opacity=".6"/>
<circle cx="440" cy="400" r="26" fill="none" stroke="#14397A" stroke-width="9"/><circle cx="440" cy="400" r="26" fill="none" stroke="url(#${p}-blue)" stroke-width="9" stroke-dasharray="120 164" stroke-linecap="round" transform="rotate(-90 440 400)"/>
${bars(490, 380, [150, 110, 130], { h: 7, gap: 16, fill: "#4D7FD0" })}
<!-- livres -->
<g transform="translate(560 470)" filter="url(#${p}-shadow)"><rect x="0" y="34" width="150" height="26" rx="6" fill="${C.blue}"/><rect x="10" y="8" width="130" height="26" rx="6" fill="#7FD8FF"/><rect x="22" y="-18" width="110" height="26" rx="6" fill="#fff"/></g>
${sparkle(740, 120, 16)}${sparkle(70, 520, 11, C.cyan)}${glowDot(60, 90, 5, p)}
`;
  return svgWrap(W, H, p, inner, { label: "Learning Local — visuel illustratif : professeur virtuel et apprentissage" });
}

export function projectBatiMarket() {
  const p = "pb";
  const products = [0, 1, 2, 3, 4, 5].map((i) => {
    const x = 120 + (i % 3) * 190;
    const y = 160 + Math.floor(i / 3) * 150;
    const icons = [
      `<rect x="${x + 22}" y="${y + 16}" width="92" height="22" rx="3" fill="#E58A5B"/><rect x="${x + 22}" y="${y + 40}" width="92" height="22" rx="3" fill="#D97746"/><rect x="${x + 22}" y="${y + 64}" width="92" height="22" rx="3" fill="#E58A5B"/>`,
      `<path d="M${x + 30} ${y + 80} l16 -56 h44 l16 56 Z" fill="#9CCBFF"/><rect x="${x + 28}" y="${y + 74}" width="84" height="12" rx="4" fill="#4D9BFF"/>`,
      `<rect x="${x + 28}" y="${y + 24}" width="80" height="56" rx="6" fill="#FFC857"/><path d="M${x + 28} ${y + 52} h80" stroke="#E5A82E" stroke-width="4"/>`,
      `<circle cx="${x + 68}" cy="${y + 52}" r="34" fill="none" stroke="#7FD8FF" stroke-width="10"/><circle cx="${x + 68}" cy="${y + 52}" r="14" fill="#fff"/>`,
      `<path d="M${x + 26} ${y + 80} h84 l-12 -50 h-60 Z" fill="#B6C5DE"/><rect x="${x + 36}" y="${y + 16}" width="64" height="14" rx="4" fill="#7FD8FF"/>`,
      `<rect x="${x + 30}" y="${y + 20}" width="76" height="64" rx="8" fill="#14397A" stroke="#7FD8FF" stroke-width="3"/><path d="M${x + 40} ${y + 76} l20 -30 l16 18 l14 -20" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
    ];
    return `<rect x="${x}" y="${y}" width="170" height="128" rx="12" fill="#0C2656" stroke="#1F5CB8" stroke-opacity=".6"/><rect x="${x + 8}" y="${y + 8}" width="154" height="84" rx="9" fill="#0A1F45"/>${icons[i]}<rect x="${x + 12}" y="${y + 102}" width="70" height="7" rx="3.5" fill="#8CC3FF"/><rect x="${x + 108}" y="${y + 98}" width="50" height="16" rx="8" fill="url(#${p}-blue)"/>`;
  });
  const inner = `
${bg(W, H, p)}
<!-- grue -->
<g stroke="#2F6FD0" stroke-opacity=".55" stroke-width="5" fill="none" stroke-linecap="round"><path d="M640 540 V80"/><path d="M590 80 H770"/><path d="M590 80 L640 40 L690 80"/><path d="M740 80 V150"/><path d="M640 120 L770 80" stroke-width="2"/></g>
<rect x="728" y="150" width="24" height="18" rx="3" fill="#FFC857" opacity=".9"/>
${win(70, 90, 610, 430, p)}
<rect x="90" y="128" width="570" height="22" rx="11" fill="#0F2A5E"/>${bars(108, 135, [90, 70], { h: 7, gap: 0, fill: "#8CC3FF" })}<rect x="200" y="135" width="60" height="7" rx="3.5" fill="#8CC3FF"/><rect x="590" y="130" width="62" height="18" rx="9" fill="url(#${p}-blue)"/>
${products.join("")}
<!-- casque de chantier -->
<g filter="url(#${p}-shadow)" transform="translate(600 410)"><path d="M0 80 a76 76 0 0 1 152 0 Z" fill="#FFC857"/><rect x="-14" y="76" width="180" height="16" rx="8" fill="#F2A900"/><rect x="60" y="14" width="32" height="64" rx="8" fill="#F2A900"/></g>
<!-- panier -->
<g filter="url(#${p}-shadow)"><circle cx="98" cy="500" r="40" fill="url(#${p}-blue)" stroke="#fff" stroke-opacity=".7" stroke-width="2.5"/></g>
<path d="M78 486 h8 l8 24 h22 l7 -18 h-35" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="98" cy="520" r="4" fill="#fff"/><circle cx="118" cy="520" r="4" fill="#fff"/>
${sparkle(740, 330, 12)}${glowDot(40, 120, 5, p)}
`;
  return svgWrap(W, H, p, inner, { label: "Bati Market — visuel illustratif : marketplace de matériaux de construction" });
}

export function projectDoneStudio() {
  const p = "pd";
  const clips = [
    [110, 400, 120, "#087BFF"],
    [236, 400, 90, "#00BFFF"],
    [332, 400, 150, "#7B61FF"],
    [488, 400, 80, "#087BFF"],
    [574, 400, 100, "#00BFFF"],
    [150, 440, 180, "#14397A"],
    [336, 440, 130, "#087BFF"],
    [472, 440, 160, "#14397A"],
  ];
  const rnd = rng(21);
  const wave = Array.from({ length: 44 }, (_, i) => {
    const hh = 6 + rnd() * 26;
    return `<rect x="${112 + i * 12.6}" y="${r(488 - hh / 2)}" width="6" height="${r(hh)}" rx="3" fill="#7FD8FF" opacity=".75"/>`;
  }).join("");
  const inner = `
${bg(W, H, p)}
${win(70, 70, 660, 460, p)}
<!-- aperçu vidéo -->
<rect x="92" y="112" width="440" height="250" rx="12" fill="#071A3C"/>
<rect x="92" y="112" width="440" height="250" rx="12" fill="url(#${p}-glass)"/>
<path d="M92 300 L200 220 L280 270 L380 190 L532 290 V350 a12 12 0 0 1 -12 12 H104 a12 12 0 0 1 -12 -12 Z" fill="#0E2B5C"/>
<circle cx="440" cy="168" r="26" fill="#FFC857" opacity=".92"/>
<g filter="url(#${p}-shadow)"><circle cx="312" cy="237" r="40" fill="url(#${p}-blue)" stroke="#fff" stroke-opacity=".8" stroke-width="3"/></g>
<path d="M300 217 l36 20 l-36 20 Z" fill="#fff"/>
<rect x="108" y="340" width="408" height="6" rx="3" fill="#14397A"/><rect x="108" y="340" width="190" height="6" rx="3" fill="url(#${p}-blue)"/><circle cx="298" cy="343" r="7" fill="#fff"/>
<!-- panneau IA -->
<rect x="550" y="112" width="160" height="250" rx="12" fill="#0C2656" stroke="#1F5CB8" stroke-opacity=".6"/>
${sparkle(630, 158, 22)}${sparkle(670, 130, 9, C.cyan)}
${bars(566, 196, [120, 90, 110, 70], { h: 8, gap: 20, fill: "#4D7FD0" })}
<rect x="566" y="312" width="128" height="30" rx="15" fill="url(#${p}-blue)"/><rect x="598" y="324" width="64" height="7" rx="3.5" fill="#fff"/>
<!-- timeline -->
<rect x="92" y="376" width="618" height="136" rx="12" fill="#0A1F45" stroke="#1F5CB8" stroke-opacity=".5"/>
${clips.map(([x, y, w, c]) => `<rect x="${x}" y="${y - 16}" width="${w}" height="30" rx="8" fill="${c}" opacity=".92"/>`).join("")}
${wave}
<line x1="298" y1="380" x2="298" y2="508" stroke="#fff" stroke-width="3"/><path d="M290 372 h16 l-8 14 Z" fill="#fff"/>
<!-- claquette -->
<g transform="translate(40 440) rotate(-12)" filter="url(#${p}-shadow)"><rect x="0" y="22" width="110" height="78" rx="8" fill="#0F2A5E" stroke="#7FD8FF" stroke-width="2.5"/><path d="M0 22 l12 -22 h24 l-12 22 Z M32 22 l12 -22 h24 l-12 22 Z M64 22 l12 -22 h24 l-12 22 Z" fill="#fff"/><path d="M0 22 h110" stroke="#7FD8FF" stroke-width="3"/>${bars(14, 48, [70, 48], { h: 7, gap: 16, fill: "#8CC3FF" })}</g>
${sparkle(748, 90, 14)}${glowDot(60, 70, 5, p)}
`;
  return svgWrap(W, H, p, inner, { label: "DoneStudio — visuel illustratif : création vidéo assistée par IA" });
}

// ───────────────────────── À propos (vision) ─────────────────────────
export function aboutVision() {
  const p = "ab";
  const rnd = rng(5);
  const dots = Array.from({ length: 260 }, () => {
    const a = rnd() * Math.PI * 2;
    const d = Math.sqrt(rnd()) * 150;
    return `<circle cx="${r(400 + Math.cos(a) * d)}" cy="${r(300 + Math.sin(a) * d)}" r="${r(1.2 + rnd() * 2)}" fill="${C.cyan}" opacity="${r(0.25 + rnd() * 0.6)}"/>`;
  }).join("");
  const inner = `
${bg(W, H, p)}
<circle cx="400" cy="300" r="170" fill="url(#${p}-orb)"/>
<circle cx="400" cy="300" r="150" fill="#0B2A63" fill-opacity=".7" stroke="#4D9BFF" stroke-opacity=".6" stroke-width="2"/>
${dots}
<ellipse cx="400" cy="300" rx="260" ry="70" fill="none" stroke="${C.cyan}" stroke-opacity=".6" stroke-width="2" transform="rotate(-18 400 300)"/>
<ellipse cx="400" cy="300" rx="230" ry="110" fill="none" stroke="#4D9BFF" stroke-opacity=".5" stroke-width="2" transform="rotate(32 400 300)"/>
${glowDot(620, 232, 7, p, "#fff")}${glowDot(190, 340, 6, p)}${glowDot(430, 160, 5, p)}
<g transform="translate(340 240) scale(.6)"><path fill="#fff" d="M42 10 H61 C83 10 97 27 97 47 C97 67 83 84 61 84 H24 L33 67 H60 C72 67 79 59 79 47 C79 35 72 27 60 27 H49 Z"/><path fill="url(#${p}-blue)" d="M0 98 C4 64 30 36 80 25 C50 40 31 62 21 98 Z"/></g>
${sparkle(110, 110, 18)}${sparkle(700, 500, 16)}${sparkle(690, 100, 9, C.cyan)}
`;
  return svgWrap(W, H, p, inner, { label: "Vision DONEVA WEB — globe numérique et orbites" });
}
