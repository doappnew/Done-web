// Illustration principale : développeur dans un environnement numérique moderne.
import { C, r, defs, glowDot, sparkle, rng, bars } from "./kit.mjs";
import { f800, textPath, markBody, markDefs } from "./logo.mjs";

export function heroSvg() {
  const p = "hr";
  const W = 1100;
  const H = 800;

  // ── Globe en points (projection orthographique, continents pseudo-aléatoires) ──
  const gx = 330;
  const gy = 280;
  const R = 190;
  const rnd = rng(42);
  let dots = "";
  const lon0 = 0.5;
  for (let lat = -80; lat <= 80; lat += 6) {
    const la = (lat * Math.PI) / 180;
    const step = Math.max(4, 6 / Math.cos(la));
    for (let lon = -180; lon < 180; lon += step) {
      const lo = (lon * Math.PI) / 180;
      const z = Math.cos(la) * Math.cos(lo - lon0);
      if (z <= 0.02) continue;
      const land =
        Math.sin(lo * 1.7 + 1.2) * Math.cos(la * 2.1) + 0.55 * Math.sin(lo * 4.1 + la * 3.0) + 0.35 * Math.cos(la * 5 + lo) > 0.35;
      if (!land) continue;
      const x = gx + R * Math.cos(la) * Math.sin(lo - lon0);
      const y = gy - R * Math.sin(la);
      dots += `<circle cx="${r(x)}" cy="${r(y)}" r="${r(1.2 + z * 1.9)}" fill="${C.cyan}" opacity="${r(0.35 + z * 0.6)}"/>`;
    }
  }
  const meridians = [0.35, 0.7].map((k) => `<ellipse cx="${gx}" cy="${gy}" rx="${r(R * k)}" ry="${R}" fill="none" stroke="#4D9BFF" stroke-opacity=".22"/>`).join("");
  const parallels = [-0.55, 0, 0.55].map((k) => `<ellipse cx="${gx}" cy="${r(gy + R * k)}" rx="${r(R * Math.sqrt(1 - k * k))}" ry="${r(R * 0.09)}" fill="none" stroke="#4D9BFF" stroke-opacity=".22"/>`).join("");
  const arcs = [
    "M262 210 Q330 120 420 190",
    "M236 300 Q310 230 400 330",
    "M300 360 Q380 290 440 250",
  ]
    .map((d) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${C.cyan}" stroke-opacity=".7" stroke-width="6" filter="url(#${p}-glow2)"/>`)
    .join("");

  // ── Logo sur ordinateur / sweat ──
  const dw = textPath(f800, "DONEVA", 0, 0, 20, 0.5);
  const ww = textPath(f800, "WEB", dw.width + 5, 0, 20, 0.5);

  const skin = "#9A5F3E";
  const skinDark = "#7A4A30";

  const inner = `
<defs>${defs(p)}${markDefs("hm")}
<linearGradient id="${p}-hood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#123C86"/><stop offset="1" stop-color="#071B45"/></linearGradient>
<linearGradient id="${p}-hood2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0F3A83"/><stop offset="1" stop-color="#08224F"/></linearGradient>
<linearGradient id="${p}-lid" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#26427A"/><stop offset="1" stop-color="#0D1D40"/></linearGradient>
<linearGradient id="${p}-desk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14346F"/><stop offset=".25" stop-color="#0B2350"/><stop offset="1" stop-color="#06152F"/></linearGradient>
<linearGradient id="${p}-skin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B07448"/><stop offset="1" stop-color="${skinDark}"/></linearGradient>
<radialGradient id="${p}-sphere" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#1A5BC4" stop-opacity=".75"/><stop offset=".6" stop-color="#0A2A66" stop-opacity=".8"/><stop offset="1" stop-color="#06152F" stop-opacity=".9"/></radialGradient>
</defs>

<!-- halos -->
<circle cx="700" cy="420" r="420" fill="url(#${p}-orb)" opacity=".5"/>
<circle cx="330" cy="280" r="300" fill="url(#${p}-orb)" opacity=".45"/>

<!-- globe -->
<circle cx="${gx}" cy="${gy}" r="${R + 14}" fill="none" stroke="${C.cyan}" stroke-opacity=".25" stroke-width="2"/>
<circle cx="${gx}" cy="${gy}" r="${R}" fill="url(#${p}-sphere)" stroke="${C.cyan}" stroke-opacity=".6" stroke-width="2"/>
${meridians}${parallels}${dots}${arcs}
<ellipse cx="${gx}" cy="${gy + 10}" rx="290" ry="70" fill="none" stroke="${C.cyan}" stroke-opacity=".7" stroke-width="2.5" transform="rotate(-16 ${gx} ${gy})"/>
<ellipse cx="${gx}" cy="${gy}" rx="250" ry="100" fill="none" stroke="#4D9BFF" stroke-opacity=".5" stroke-width="2" transform="rotate(28 ${gx} ${gy})"/>
${glowDot(570, 160, 7, p, "#fff")}${glowDot(90, 380, 6, p)}${glowDot(520, 330, 5, p)}${glowDot(180, 120, 5, p)}

<!-- carte code -->
<g transform="translate(548 215) rotate(-4)" filter="url(#${p}-shadow)">
<rect width="132" height="132" rx="18" fill="url(#${p}-glass)" stroke="#8CD4FF" stroke-opacity=".7" stroke-width="2"/>
<rect width="132" height="132" rx="18" fill="#0A2354" fill-opacity=".55"/>
<path d="M46 42 L22 66 L46 90" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M86 42 L110 66 L86 90" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M74 36 L58 96" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
</g>

<!-- fenêtre de site flottante -->
<g transform="translate(690 168) skewY(-3)" filter="url(#${p}-shadow)">
<rect width="250" height="168" rx="12" fill="#0B2457" fill-opacity=".92" stroke="#8CD4FF" stroke-opacity=".7" stroke-width="2"/>
<rect width="250" height="24" rx="12" fill="#14397A"/><circle cx="14" cy="12" r="3.5" fill="#FF6B6B"/><circle cx="27" cy="12" r="3.5" fill="#FFC857"/><circle cx="40" cy="12" r="3.5" fill="#3DDC97"/>
<rect x="14" y="36" width="222" height="46" rx="8" fill="url(#${p}-blue)" opacity=".85"/>
<rect x="26" y="48" width="96" height="9" rx="4.5" fill="#fff"/><rect x="26" y="64" width="60" height="7" rx="3.5" fill="#fff" opacity=".7"/>
<circle cx="204" cy="60" r="14" fill="#fff" opacity=".25"/>
<rect x="14" y="94" width="68" height="58" rx="8" fill="#14397A"/><rect x="91" y="94" width="68" height="58" rx="8" fill="#14397A"/><rect x="168" y="94" width="68" height="58" rx="8" fill="#14397A"/>
<circle cx="48" cy="114" r="9" fill="${C.cyan}"/><circle cx="125" cy="114" r="9" fill="#fff" opacity=".85"/><circle cx="202" cy="114" r="9" fill="${C.blue}"/>
${bars(24, 132, [46], { h: 6, gap: 0, fill: "#8CC3FF" })}${bars(101, 132, [46], { h: 6, gap: 0, fill: "#8CC3FF" })}${bars(178, 132, [46], { h: 6, gap: 0, fill: "#8CC3FF" })}
</g>

<!-- panneau de services -->
<g transform="translate(906 128) skewY(-9) skewX(-4)" filter="url(#${p}-shadow)">
<rect width="168" height="150" rx="12" fill="#0B2457" fill-opacity=".88" stroke="#8CD4FF" stroke-opacity=".6" stroke-width="2"/>
${[0, 1, 2, 3]
  .map((i) => `<circle cx="22" cy="${30 + i * 32}" r="4.5" fill="${C.cyan}"/><rect x="36" y="${26 + i * 32}" width="${[110, 82, 104, 90][i]}" height="9" rx="4.5" fill="${i === 0 ? "#fff" : "#8CC3FF"}" opacity="${i === 0 ? 0.95 : 0.85}"/>`)
  .join("")}
</g>

<!-- bureau -->
<mask id="${p}-fade"><rect width="1100" height="800" fill="url(#${p}-fadeg)"/></mask>
<linearGradient id="${p}-fadeg" x1="0" x2="1"><stop offset="0" stop-color="#000"/><stop offset=".3" stop-color="#fff"/><stop offset="1" stop-color="#fff"/></linearGradient>
<g mask="url(#${p}-fade)">
<path d="M120 612 C 400 596 800 586 1100 566 V800 H40 Z" fill="url(#${p}-desk)"/>
<path d="M120 612 C 400 596 800 586 1100 566" fill="none" stroke="#5CB8FF" stroke-opacity=".75" stroke-width="3"/>
<path d="M120 612 C 400 596 800 586 1100 566" fill="none" stroke="${C.cyan}" stroke-opacity=".5" stroke-width="10" filter="url(#${p}-glow2)"/>
</g>
<ellipse cx="560" cy="650" rx="260" ry="26" fill="${C.cyan}" opacity=".16" filter="url(#${p}-glow)"/>

<!-- plante -->
<g transform="translate(262 548)">
<path d="M18 -4 C -30 -40 -22 -110 6 -130 C 0 -80 12 -40 26 -10 Z" fill="#12806F"/>
<path d="M44 -4 C 20 -70 36 -140 64 -156 C 70 -96 62 -50 52 -8 Z" fill="#1AA390"/>
<path d="M60 -4 C 80 -50 120 -86 150 -84 C 130 -46 100 -20 70 -4 Z" fill="#0E6A5E"/>
<path d="M36 -6 C 6 -60 -40 -80 -70 -66 C -44 -34 -12 -14 24 -4 Z" fill="#1AA390"/>
<path d="M0 -2 H92 L80 70 Q 78 80 68 80 H24 Q 14 80 12 70 Z" fill="#6A5CD9"/><path d="M0 -2 H92 L90 10 H2 Z" fill="#8A7DF0"/>
</g>

<!-- fauteuil -->
<rect x="905" y="352" width="150" height="270" rx="40" fill="#0A1B3F" stroke="#16397E" stroke-width="2"/>
<rect x="1010" y="520" width="14" height="120" rx="7" fill="#0A1B3F"/>

<!-- buste -->
<path d="M742 560 C 738 470 748 420 790 372 C 812 350 850 344 890 346 C 950 352 990 392 1004 470 L1012 590 Z" fill="url(#${p}-hood)" stroke="#2D6AD0" stroke-opacity=".5" stroke-width="2"/>
<!-- capuche -->
<path d="M772 372 C 780 340 820 326 862 332 C 910 340 930 370 924 402 C 900 380 860 372 820 380 C 800 384 784 388 772 372 Z" fill="#0E3478" stroke="#2D6AD0" stroke-opacity=".45" stroke-width="2"/>
<!-- cou -->
<path d="M826 312 L894 324 L902 352 C 880 366 846 366 818 352 Z" fill="${skinDark}"/>
<!-- tête -->
<path d="M784 238 C 782 200 808 182 842 184 C 878 186 898 212 896 252 C 894 292 872 322 842 324 C 822 325 806 316 798 302 L792 288 L786 286 L790 274 L784 266 L774 258 L782 250 Z" fill="url(#${p}-skin)"/>
<!-- oreille -->
<ellipse cx="872" cy="260" rx="11" ry="16" fill="#8A5636"/>
<!-- cheveux -->
<path d="M780 236 C 778 196 808 176 846 178 C 888 180 906 214 900 252 C 896 232 884 214 862 208 C 840 204 812 208 792 226 Z" fill="#0A0E18"/>
<!-- barbe -->
<path d="M794 288 C 804 318 830 332 856 324 C 880 314 894 288 896 258 L888 264 C 884 290 870 306 848 308 C 828 310 812 302 804 286 L798 278 Z" fill="#0A0E18" opacity=".92"/>
<path d="M800 280 C 812 290 826 290 838 284" fill="none" stroke="#0A0E18" stroke-width="5" stroke-linecap="round"/>
<!-- lunettes -->
<rect x="790" y="238" width="42" height="30" rx="11" fill="#7FD0FF" fill-opacity=".18" stroke="#080B14" stroke-width="4"/>
<path d="M832 248 L868 252" stroke="#080B14" stroke-width="4" stroke-linecap="round"/>
<circle cx="806" cy="254" r="3.4" fill="#080B14"/>
<!-- logo sur le sweat -->
<g transform="translate(872 432) scale(.3)" opacity=".98"><g>${markBody("hm", false)}</g></g>
<g transform="translate(862 486) scale(.82)"><path d="${dw.d}" fill="#fff" opacity=".95"/><path d="${ww.d}" fill="${C.cyan}"/></g>

<!-- ordinateur portable -->
<ellipse cx="575" cy="574" rx="190" ry="14" fill="#000A22" opacity=".45"/>
<g transform="translate(418 540)">
  <!-- base -->
  <path d="M0 14 L40 -8 L318 -26 L296 6 L12 24 Z" fill="#2B4577"/>
  <path d="M0 14 L12 24 L296 6 L318 -26 L322 -22 L300 12 L14 30 L-4 16 Z" fill="#162A55"/>
  <path d="M40 -4 L304 -20 L290 0 L26 12 Z" fill="#0D1D40"/>
  ${Array.from({ length: 3 }, (_, i) => `<path d="M${52 + i * 6} ${-1 + i * 3} L${286 - i * 2} ${-14 + i * 3}" stroke="#4D7FD0" stroke-opacity=".55" stroke-width="3" stroke-dasharray="14 4"/>`).join("")}
  <!-- écran (vu de dos) -->
  <g transform="translate(18 -4)">
    <path d="M0 0 L270 -34 L268 -222 L-6 -196 Z" fill="url(#${p}-lid)" stroke="#6FB4FF" stroke-opacity=".55" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M-6 -196 L268 -222" stroke="#BFE6FF" stroke-opacity=".6" stroke-width="2"/>
    <g transform="translate(88 -134) scale(.78) rotate(-5)">${`<g filter="url(#${p}-glow2)" opacity=".9">${markBody("hm", false)}</g>`}${markBody("hm", false)}</g>
    <g transform="translate(94 -48) rotate(-7)"><path d="${dw.d}" fill="#fff" opacity=".95"/><path d="${ww.d}" fill="${C.cyan}"/></g>
  </g>
</g>

<!-- bras et main -->
<path d="M812 424 C 780 462 752 492 736 530" fill="none" stroke="#0A2C6B" stroke-width="58" stroke-linecap="round"/>
<path d="M812 424 C 780 462 752 492 736 530" fill="none" stroke="#1B53B4" stroke-opacity=".55" stroke-width="9" stroke-linecap="round" transform="translate(-14 -4)"/>
<ellipse cx="728" cy="546" rx="30" ry="14" fill="${skinDark}" transform="rotate(-18 728 546)"/>
<path d="M704 548 l-14 -2 M706 554 l-14 2" stroke="${skinDark}" stroke-width="7" stroke-linecap="round"/>

${sparkle(1040, 330, 14)}${sparkle(80, 120, 18)}${sparkle(470, 90, 10, C.cyan)}${sparkle(980, 640, 9, C.cyan)}
`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Un développeur travaillant sur un ordinateur portable devant un globe numérique">${inner}</svg>`;
}
