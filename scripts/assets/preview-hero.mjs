import sharp from "sharp";
import { heroSvg } from "./hero.mjs";
const bg = `<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="800"><rect width="1100" height="800" fill="#06152F"/></svg>`;
const hero = await sharp(Buffer.from(heroSvg()), { density: 72 }).png().toBuffer();
await sharp(Buffer.from(bg)).composite([{ input: hero }]).png().toFile("/tmp/hero.png");
console.log("ok");
