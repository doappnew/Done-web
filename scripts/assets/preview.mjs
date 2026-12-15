import sharp from "sharp";
import * as I from "./illus.mjs";

const list = [
  ["web", I.serviceWeb],
  ["app", I.serviceApp],
  ["ai", I.serviceAi],
  ["web3", I.serviceWeb3],
  ["design", I.serviceDesign],
  ["maint", I.serviceMaintenance],
  ["learn", I.projectLearningLocal],
  ["bati", I.projectBatiMarket],
  ["studio", I.projectDoneStudio],
  ["about", I.aboutVision],
];
const which = process.argv.slice(2);
const sel = which.length ? list.filter(([n]) => which.includes(n)) : list;
const cols = sel.length === 1 ? 1 : 3;
const tw = sel.length === 1 ? 800 : 480;
const th = sel.length === 1 ? 600 : 360;
const tiles = await Promise.all(
  sel.map(async ([n, fn], i) => ({
    input: await sharp(Buffer.from(fn()), { density: 96 }).resize(tw, th).png().toBuffer(),
    left: (i % cols) * (tw + 10),
    top: Math.floor(i / cols) * (th + 10),
  }))
);
const rows = Math.ceil(sel.length / cols);
await sharp({ create: { width: cols * (tw + 10), height: rows * (th + 10), channels: 4, background: "#222" } })
  .composite(tiles)
  .png()
  .toFile("/tmp/illus.png");
console.log("ok");
