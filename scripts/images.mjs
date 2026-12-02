// Prepare portrait crops (bystanders removed) as WebP. Run: node scripts/images.mjs
import sharp from "sharp";
import { mkdirSync } from "node:fs";
const src = "assets/kristian-portrait.jpg"; // 1333x2000 original
mkdirSync("public/assets", { recursive: true });
const jobs = [
  // full-height portrait without the woman (left) and crowd (right)
  { name: "portrait", extract: { left: 250, top: 0, width: 840, height: 2000 }, widths: [840, 420] },
  // head and shoulders
  { name: "portrait-head", extract: { left: 255, top: 640, width: 760, height: 760 }, widths: [760, 380] },
  // landscape: facade and statues with the head, for wide heroes
  { name: "portrait-wide", extract: { left: 0, top: 120, width: 1333, height: 1150 }, widths: [1333, 667] },
];
for (const j of jobs) for (const w of j.widths) {
  await sharp(src).extract(j.extract).resize({ width: w }).webp({ quality: 82 }).toFile(`public/assets/${j.name}-${w}.webp`);
}
console.log("done");
