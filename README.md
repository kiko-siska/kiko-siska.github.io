# Kristián Šiška: portfolio

Personal portfolio site in **three design versions** (v1 was dropped) that share one bilingual (EN/SK) content layer. The site is a static Next.js export, built to be hosted on GitHub Pages.

| Route | Version | Idea |
|---|---|---|
| `/` | **Channel Guide (public homepage)** | Same page as `/v5/`, indexable. The other versions are unlisted and `noindex` |
| `/versions/` | Chooser (hidden) | Not linked from the homepage |
| `/v2/` | **Signal Chain** | A mixing desk: channel strips, faders and meters driven by scroll, the Ticker pipeline as a signal-flow diagram |
| `/v3/` | **On Air** | A news broadcast package: a crawl ticker, lower thirds, a story rundown and a video wall of client sites |
| `/v4/` | **Bring-up** | A white circuit board in 3D (React Three Fiber): projects are chips, scrolling flies the camera across it and the sections below read as its datasheet |

## Stack
- **Framework:** Next.js 16 (App Router, `output: "export"`), React 19, TypeScript.
- **Styling:** Tailwind CSS 4, plus one prefixed stylesheet per version.
- **Motion and 3D:** GSAP 3 (ScrollTrigger, ScrambleText) via `@gsap/react`, plus three.js with @react-three/fiber and drei in v4.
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

**Language in a link:** `?lang=sk` or `?lang=en` before the `#` forces the language, e.g. `/?lang=sk#work/spevnik`. Without it the site uses the visitor's last choice, then the browser language, then English.

Small design-specific labels, such as "CH 01" or "Fact box", live in `app/vN/labels.ts`.

**Images:**
- `npm run images` recreates the portrait crops from `assets/kristian-portrait.jpg`.
- `npm run screenshots` captures the live project sites again into `public/assets/work/`.
- `npm run thumbs` recreates the small list pictures in `public/assets/work/thumb/`. Run it after adding or changing any work image (`npm test` fails if one is missing).
- The `srss-*` images from inside the platform come from a **local copy with invented people** (`app.cli seed-demo` in SRSS-voting plus sample data). Never take them from the live site.
- `imageCaption` says what a picture is when it is a render or uses sample data.
- Always reference images through `asset("/assets/...")` from `lib/asset.ts`, so paths keep working under the GitHub Pages base path.

## Structure
```
app/
  layout.tsx, page.tsx   root layout and LangProvider; the chooser
  v2/ v3/ v4/            one self-contained folder per version (layout with fonts, page, motion, CSS)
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
  - **Magic UI:** `animated-beam` (v2 and v4), `marquee` and `number-ticker` (v3), `hyper-text`, `pointer` and `terminal` (v4).
  - **21st.dev:** "Industrial Switch" (#24092) in v2, "Text Reveal Block" (#19260) in v3, and in v4 Magnetic Button (#26725), Crosshair Scope Cursor (#46019) and Circuit Board (#18245), used as references.
