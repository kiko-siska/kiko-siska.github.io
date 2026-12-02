# Kristián Šiška: portfolio

Personal portfolio site in **three design versions** that share one bilingual (EN/SK) content layer. The site is a static Next.js export, built to be hosted on GitHub Pages.

| Route | Version | Idea |
|---|---|---|
| `/` | Chooser | Pick one of the three versions |
| `/v1/` | **Monograph** | A printed long-read: warm paper, Fraunces serif, projects as numbered chapters, a running head and footnotes |
| `/v2/` | **Signal Chain** | A mixing desk: channel strips, faders and meters driven by scroll, the Ticker pipeline as a signal-flow diagram |
| `/v3/` | **On Air** | A news broadcast package: a crawl ticker, lower thirds, a story rundown and a video wall of client sites |

## Stack
- **Framework:** Next.js 16 (App Router, `output: "export"`), React 19, TypeScript.
- **Styling:** Tailwind CSS 4, plus one prefixed stylesheet per version.
- **Motion:** GSAP 3 (ScrollTrigger, SplitText) via `@gsap/react`, and Lenis in v1.
- **Tests and tooling:** Vitest for content and logic tests, Playwright for screenshots, sharp for images.

## Run
```bash
npm ci
npm run dev        # http://localhost:3000
npm test           # EN/SK parity and helper tests
npm run build      # static site in out/
npx serve out      # preview the static build
```

## Edit content
All text lives in **`content/en.ts`** and **`content/sk.ts`**, typed by `content/types.ts`. Change a fact in both files and all three versions update. `npm test` fails if the two languages get out of sync (missing keys or a different number of items).

Small design-specific labels, such as "CH 01" or "Fact box", live in `app/vN/labels.ts`.

**Images:**
- `npm run images` recreates the portrait crops from `assets/kristian-portrait.jpg`.
- `npm run screenshots` captures the live project sites again into `public/assets/work/`.
- Always reference images through `asset("/assets/...")` from `lib/asset.ts`, so paths keep working under the GitHub Pages base path.

## Structure
```
app/
  layout.tsx, page.tsx   root layout and LangProvider; the chooser
  v1/ v2/ v3/            one self-contained folder per version (layout with fonts, page, motion, CSS)
content/                 en.ts, sk.ts, types.ts: the single source of truth
lib/                     asset() basePath helper, language context (localStorage "ks-lang")
components/LangToggle.tsx
public/assets/           portrait crops and project screenshots
docs/                    design spec and implementation plan
```

## Deploy (GitHub Pages)
`.github/workflows/pages.yml` builds and deploys on every push to `main`:
1. Create a GitHub repo and push.
2. In the repo, go to **Settings → Pages → Source** and choose **GitHub Actions**.
3. If the repo is called `kiko-siska.github.io`, the site is served at the domain root. Any other name, e.g. `portfolio`, is served at `/portfolio/`. The workflow sets `NEXT_PUBLIC_BASE_PATH` automatically.

## Credits
- Portrait: Viva Photography.
- Component references adapted (not copied verbatim):
  - Magic UI: `animated-beam` in v2, `scroll-progress`, `text-reveal`, `marquee` and `number-ticker`.
  - 21st.dev: "Industrial Switch" (#24092) in v2, "Text Reveal Block" (#19260) in v3, and mask reveal ideas (#19257, #39591) in v1.
