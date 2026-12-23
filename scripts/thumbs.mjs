// Small versions of public/assets/work/*.webp for the project lists. Run after adding or changing an image: npm run thumbs
import sharp from "sharp";
import { mkdirSync, readdirSync } from "node:fs";
const dir = "public/assets/work";
mkdirSync(`${dir}/thumb`, { recursive: true });
const files = readdirSync(dir).filter((f) => f.endsWith(".webp"));
await Promise.all(files.map((f) => sharp(`${dir}/${f}`).resize(320, 200, { fit: "cover", position: "top" }).webp({ quality: 78 }).toFile(`${dir}/thumb/${f}`)));
console.log(`${files.length} thumbnails`);
