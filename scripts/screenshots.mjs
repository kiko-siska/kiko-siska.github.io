// Capture live project screenshots into public/assets/work. Run: node scripts/screenshots.mjs
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { mkdirSync } from "node:fs";
const out = "public/assets/work";
mkdirSync(out, { recursive: true });
const sites = {
  "srss-web": "https://studentskaradass.eu",
  // The other srss-* images show the platform from the inside. They come from a local copy with invented people
  // (SRSS-voting: `app.cli seed-demo`), never from the live site, so they are not captured here.
  alphaelectrical: "https://alphaelectrical.sk",
  jarofotos: "https://jarofotos.sk",
  stvorkolka: "https://kiko-siska.github.io/stvorkolka-senec/",
  aquarea: "https://kiko-siska.github.io/aquarea-redesign/variants/11/",
  clothdyer: "https://clothdyer.alphaelectrical.sk",
};
const browser = await chromium.launch();
await Promise.all(Object.entries(sites).map(async ([name, url]) => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  try {
    await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });
    await page.waitForTimeout(2500);
    const png = await page.screenshot();
    await sharp(png).webp({ quality: 80 }).toFile(`${out}/${name}.webp`);
    console.log("ok", name, page.url());
  } catch (e) { console.log("FAIL", name, String(e).slice(0, 120)); }
  await page.close();
}));
await browser.close();
