// Génère toutes les ressources graphiques de DONE WEB (logos, illustrations, favicons, visuel social).
// Usage : npm run assets
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { markSvg, faviconSvg, horizontalSvg, compactSvg, signatureSvg, markBody, markDefs, f800, f700, textPath } from "./assets/logo.mjs";
import * as I from "./assets/illus.mjs";
import { heroSvg } from "./assets/hero.mjs";
import { C } from "./assets/kit.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const img = join(root, "public", "images");
const pub = join(root, "public");
mkdirSync(img, { recursive: true });
mkdirSync(join(img, "logo"), { recursive: true });
mkdirSync(join(img, "services"), { recursive: true });
mkdirSync(join(img, "projects"), { recursive: true });

const w = (path, content) => writeFileSync(path, content);

// ── Logos ──
w(join(img, "logo", "logo-mark.svg"), markSvg());
w(join(img, "logo", "logo-mark-light.svg"), markSvg({ light: true }));
w(join(img, "logo", "logo-horizontal-dark.svg"), horizontalSvg({ dark: true, id: "a" }));
w(join(img, "logo", "logo-horizontal-light.svg"), horizontalSvg({ dark: false, id: "b" }));
w(join(img, "logo", "logo-compact-dark.svg"), compactSvg({ dark: true }));
w(join(img, "logo", "logo-compact-light.svg"), compactSvg({ dark: false }));
w(join(img, "logo", "signature-dark.svg"), signatureSvg({ dark: true }));
w(join(img, "logo", "signature-light.svg"), signatureSvg({ dark: false }));
w(join(img, "logo", "favicon.svg"), faviconSvg());
w(join(pub, "icon.svg"), faviconSvg());

// ── Illustrations ──
const services = {
  web: I.serviceWeb,
  app: I.serviceApp,
  ai: I.serviceAi,
  web3: I.serviceWeb3,
  design: I.serviceDesign,
  maintenance: I.serviceMaintenance,
};
for (const [k, fn] of Object.entries(services)) w(join(img, "services", `${k}.svg`), fn());

const projects = {
  "learning-local": I.projectLearningLocal,
  "bati-market": I.projectBatiMarket,
  donestudio: I.projectDoneStudio,
};
for (const [k, fn] of Object.entries(projects)) w(join(img, "projects", `${k}.svg`), fn());

w(join(img, "about-vision.svg"), I.aboutVision());
w(join(img, "hero-developer.svg"), heroSvg());

// ── Favicons / icônes (PNG) ──
const png = (svg, size) => sharp(Buffer.from(svg), { density: 384 }).resize(size, size).png().toBuffer();
const fav = faviconSvg();
const sizes = { "favicon-32.png": 32, "favicon-48.png": 48, "icon-192.png": 192, "icon-512.png": 512 };
for (const [name, size] of Object.entries(sizes)) writeFileSync(join(pub, name), await png(fav, size));

// apple-touch-icon : fond plein (iOS n'aime pas la transparence)
const apple = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180"><defs><linearGradient id="g" x1="0" y1="0" x2="180" y2="180" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#0B2A5E"/><stop offset="1" stop-color="#06152F"/></linearGradient>${markDefs("t")}</defs><rect width="180" height="180" fill="url(#g)"/><g transform="translate(34 34) scale(1.12)">${markBody("t")}</g></svg>`;
writeFileSync(join(pub, "apple-touch-icon.png"), await sharp(Buffer.from(apple), { density: 144 }).resize(180, 180).png().toBuffer());

// favicon.ico (PNG 48 intégré dans un conteneur ICO)
{
  const data = await png(fav, 48);
  const header = Buffer.alloc(22);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  header.writeUInt8(48, 6);
  header.writeUInt8(48, 7);
  header.writeUInt8(0, 8);
  header.writeUInt8(0, 9);
  header.writeUInt16LE(1, 10);
  header.writeUInt16LE(32, 12);
  header.writeUInt32LE(data.length, 14);
  header.writeUInt32LE(22, 18);
  writeFileSync(join(pub, "favicon.ico"), Buffer.concat([header, data]));
}

// ── Visuel de partage social 1200×630 ──
{
  const title1 = textPath(f800, "Transformons vos idées", 0, 0, 66, 0);
  const title2 = textPath(f800, "en solutions numériques.", 0, 0, 66, 0);
  const title1en = textPath(f800, "Let's turn your ideas", 0, 0, 66, 0);
  const title2en = textPath(f800, "into digital solutions.", 0, 0, 66, 0);
  void title1en;
  void title2en;
  const sig = textPath(f700, "Your Vision. Our Digital Expertise.", 0, 0, 30, 0.3);
  const logo = horizontalSvg({ dark: true, signature: false, id: "og" });
  const logoB64 = Buffer.from(logo).toString("base64");
  const hero = Buffer.from(heroSvg()).toString("base64");
  const og = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1200 630" width="1200" height="630">
<defs><radialGradient id="bg" cx=".75" cy=".4" r="1"><stop offset="0" stop-color="#123C86"/><stop offset=".55" stop-color="#0A2152"/><stop offset="1" stop-color="#06152F"/></radialGradient>
<linearGradient id="t2" x1="0" x2="1"><stop offset="0" stop-color="#087BFF"/><stop offset="1" stop-color="#00BFFF"/></linearGradient></defs>
<rect width="1200" height="630" fill="url(#bg)"/>
<image href="data:image/svg+xml;base64,${hero}" x="520" y="40" width="760" height="553" opacity=".95"/>
<image href="data:image/svg+xml;base64,${logoB64}" x="64" y="56" width="${Math.round(396 * 0.88)}" height="${Math.round(100 * 0.88)}"/>
<g transform="translate(64 330)"><path d="${title1.d}" fill="#fff"/></g>
<g transform="translate(64 410)"><path d="${title2.d}" fill="url(#t2)"/></g>
<g transform="translate(66 500)"><path d="${sig.d}" fill="#9FB7DE"/></g>
<rect x="64" y="540" width="160" height="6" rx="3" fill="url(#t2)"/>
</svg>`;
  writeFileSync(join(pub, "og-image.png"), await sharp(Buffer.from(og), { density: 72 }).png({ compressionLevel: 9 }).toBuffer());
  // version anglaise du visuel social
  const og2 = og
    .replace(`<path d="${title1.d}" fill="#fff"/>`, `<path d="${title1en.d}" fill="#fff"/>`)
    .replace(`<path d="${title2.d}" fill="url(#t2)"/>`, `<path d="${title2en.d}" fill="url(#t2)"/>`);
  writeFileSync(join(pub, "og-image-en.png"), await sharp(Buffer.from(og2), { density: 72 }).png({ compressionLevel: 9 }).toBuffer());
}

console.log("✔ Ressources graphiques générées dans public/");
void C;
