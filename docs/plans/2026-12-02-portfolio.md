# Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task by task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A static Next.js portfolio for Kristián Šiška with a chooser page and three design versions (/v1 Monograph, /v2 Signal Chain, /v3 On Air), sharing one EN/SK content layer, deployable to GitHub Pages.

**Architecture:** The app uses the Next.js 16 App Router with `output: "export"`. `basePath` comes from `NEXT_PUBLIC_BASE_PATH`.
- All copy lives in typed `content/en.ts` and `content/sk.ts`, which share the `Content` type.
- A client `LangProvider` stores the language in localStorage.
- Each version is a self-contained route folder with its own components and fonts. Versions share only the content and i18n layer.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, GSAP 3 with ScrollTrigger, `next/font` (latin-ext subsets), Vitest, Playwright for screenshots.

**Spec:** docs/specs/2026-12-02-portfolio-design.md (facts from the private research notes kept outside the repo)

## Global Constraints
- The name is always "Kristián Šiška".
- Email: kristiansiska@gmail.com. GitHub: https://github.com/kiko-siska.
- Copy uses only facts from the research. No invented metrics.
- Leave out the repos and private details that were excluded on purpose.
- Ticker is "STVR :24", and Kristián is described as a co-developer.
- Clothdyer: https://clothdyer.alphaelectrical.sk, labelled as requiring a login.
- Aquarea is labelled as a concept or unofficial redesign.
- Photo credit: "Photo: Viva Photography".
- Accent red comes from the tie (around #9E1B22; each version may tune it).
- Fonts must include the latin-ext subset so á, š, č, ž, ľ, ô and ŕ render.
- Every animation is disabled under `prefers-reduced-motion: reduce`.
- Anti-slop rules: no purple or blue glow gradients, no generic bento grids, no emoji icons, no "Hi, I'm 👋".
- All asset URLs go through the `asset()` helper, so they work under basePath.

## Review Focus
1. **Assets under GitHub Pages.** With a basePath (e.g. /portfolio), images and links must still resolve. Test: `asset("/x.jpg")` prefixes the basePath, and the built HTML has no bare "/assets/" src.
2. **Long Slovak words in big headlines.** They must not overflow at 375 px. Check this in the Playwright screenshots at 375 px with SK selected.
3. **Language toggle.** The choice persists across /v1 → /v2 and survives a reload. Test this in the LangProvider unit test.
4. **EN/SK parity.** The two files have identical key structures, so nothing renders as undefined. Pinned by a content parity test.
5. **Reduced motion.** Content is fully visible with no stuck opacity:0 state. Check with a Playwright run under `reducedMotion: "reduce"` that the hero name is visible.

---

### Task 1: Scaffold, content layer, i18n, chooser, assets
**Files:**
- Project config: package.json, next.config.ts, tsconfig, postcss, `app/layout.tsx`, `app/page.tsx` (chooser), `app/globals.css`
- Content: `content/types.ts`, `content/en.ts`, `content/sk.ts`, `content/index.ts`
- Library: `lib/lang.tsx`, `lib/asset.ts`
- Images: `public/assets/` (portrait plus project screenshots)
- Tests: `tests/content.test.ts`, `tests/asset.test.ts`
- Scripts: `scripts/screenshot.mjs`

**Produces:**
- `type Lang = "en" | "sk"`
- `getContent(lang: Lang): Content`
- `useLang(): { lang: Lang; setLang(l: Lang): void; t: Content }`
- `<LangProvider>` in the root layout
- `asset(path: string): string`
- `Content` has these fields: meta, hero, about, flagship (ŠRSŠ: problem, what he built [voting, website, member admin], stack, outcomes, links), projects[], experience[], awards[], beyondCode[], contact, ui (labels).
- Each project is `{ id, title, kind, year, summary, role, stack[], highlights[], links[{label, href}], image?, status? }`.

**Steps:**
- [ ] git init; create the Next.js app (TypeScript, Tailwind, App Router, no src dir); add gsap, vitest and playwright.
- [ ] Write the tests:
  - The deep key sets of en and sk are equal.
  - `contact.email === "kristiansiska@gmail.com"`.
  - The content contains no phone number.
  - `asset("/a.jpg")` returns "/base/a.jpg" when NEXT_PUBLIC_BASE_PATH="/base".
- [ ] Run vitest: FAIL.
- [ ] Implement the content, asset() and LangProvider.
- [ ] Run vitest: PASS.
- [ ] Copy assets/kristian-portrait.jpg to public/assets.
- [ ] Take screenshots of the live sites at 1440×900 into public/assets/work/: studentskaradass.eu, platforma.studentskaradass.eu, alphaelectrical.sk, jarofotos.sk, stvorkolka, the aquarea-redesign Pages site, and the Clothdyer login page.
- [ ] Build the chooser at `/`: three cards linking to /v1, /v2 and /v3, plus the language toggle.
- [ ] Run `next build`: it succeeds and creates out/.
- [ ] Commit.

### Task 2: V1 Monograph (`app/v1/`)
- [ ] Build it with all sections from Content, using a serif display font plus a grotesk.
- [ ] Run `next build`: PASS.
- [ ] Take Playwright screenshots of /v1 at 1440 and 375 px, in both EN and SK: no overflow.
- [ ] Commit.

### Task 3: V2 Signal Chain (`app/v2/`)
- [ ] Same steps as Task 2. Faders and VU meters are driven by ScrollTrigger.

### Task 4: V3 On Air (`app/v3/`)
- [ ] Same steps as Task 2. The crawl ticker uses headlines from Content.

### Task 5: Deploy and docs
- [ ] Add `.github/workflows/pages.yml`: build with NEXT_PUBLIC_BASE_PATH=/<repo>, upload out/, deploy-pages.
- [ ] Add out/.nojekyll.
- [ ] Write README.md: run, build, edit content, deploy.
- [ ] Write HANDOFF.md: state, decisions, open items, how to pick the final version.
- [ ] Run a reduced-motion Playwright check on all three versions.
- [ ] Commit.
