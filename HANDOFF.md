# Handoff, 23 December 2026

- **ŠRSŠ has four systems now** (assemblies and voting, conference control, member administration, website), each with a captioned gallery (`flagship.parts[].shots`). Pictures show the real app, run locally with invented people.
- **Every project has a picture**, in the list and in the detail, and it opens at full size. New: WhatsApp bot, profesia-mcp, homelab (sample data), AstroPage (demo mode), bell controller and RoboCup rev F (KiCad renders).
- **Links:** added bagid.sk, nfejes.me/titulkar and nfejes.me/ticker. Removed the GitHub links to AstroPage and clustering-playground because both repos are private now (404). Put them back if the repos go public.
- **Status:** WhatsApp bot, BAG ID and Titulkár are now "Live".

---

# Handoff, 12 December 2026

## State
- **Live** at https://kiko-siska.github.io (GitHub Pages, deploys on every push to `main`).
- **Homepage `/` is the Channel Guide (v5).** `app/page.tsx` renders the v5 page inside the v5 layout and is the only indexable page.
- **Other versions are hidden, not deleted.** The chooser lives at `/versions/` and nothing on the homepage links to it. v2 to v7 still work at their paths, link back to `/versions/`, and are `noindex` (so is `/v5/`).
- **v7 "Line Map"** added: a transit-map version (disciplines are lines, projects are stations). Geometry in `app/v7/network.ts`, tests in `tests/v7-network.test.ts`.
- **Content** updated in `content/en.ts` and `content/sk.ts`: new projects (WhatsApp bot, Titulkár, BAG ID, church bell controller), updates to Ticker, AutoškolaGO (live), RoboCup, homelab, ŠRSŠ and Alpha Electrical (links the live site). Build projects reordered (AutoškolaGO up, Clothdyer and AstroPage down).
- **Ticker:** performance and cost figures were removed at the owner's request. Don't add them back without the team's OK.
- **Checks passing:** `npm test` (15 tests), `npm run build`, and the `/x` base-path build.

## Open
1. **Clothdyer image.** The replacement image hasn't arrived yet. When it does, save it as a 1440×900 WebP to `public/assets/work/clothdyer.webp`, which the content already references.
2. **RoboCup** uses a KiCad render until there's a photo of the real board.
3. **v7 polish:**
   - The lower-right part of the map is empty.
   - The trains are subtle.
   - The bottom sheet hasn't been tested on a real iPhone.
4. **Hiding versions completely.** `/versions/` is unlisted, not secret. To remove the other versions, delete their folders and the chooser.

---

# Earlier: Handoff, 2 December 2026

## Update (later the same day)
- **v1 Monograph removed.** Kristián felt it looked like every other Claude-built site. He loves v2 and v3.
- **v4 Bring-up added.** It was built to be braver: a 3D white circuit board (three.js, @react-three/fiber, drei) with a probe cursor, a component reel and datasheet sections. Phones, browsers without WebGL and reduced-motion settings get a 2D board instead.
- **Link changes:**
  - Aquarea now links to `aquarea-redesign/variants/11/`.
  - Alpha Electrical now links to `alphaelectrical-navrhy/variants/2/`.
  - The screenshots for both were retaken. The Alpha Electrical screenshot shows a "TODO: AI-generated image" note that comes from that page itself.

## State
- All three versions are built, merged into `main` and pass these checks:
  - `npm test`: 9 tests.
  - `next build`, both without a base path and with one (`NEXT_PUBLIC_BASE_PATH=/x`). The built HTML has no unprefixed `/assets` or `/_next` paths.
  - Screenshots at 1440 px and 375 px, in EN and SK, and with reduced motion on. Nothing overflows the page width at 375 px, and every version has exactly one h1.
- **Nothing is deployed yet.** There is no GitHub repo yet and nothing has been pushed.

## How we got here
1. **Research:** three Haiku agents went through the CVs, GitHub and the Claude session history. The notes are kept **outside this repo** on purpose, because they contain private details, in `../portfolio-research/` (`PROFILE.md` plus the agents' reports). Don't copy them back into this repo: it will be public.
2. **Design spec:** `docs/specs/2026-12-02-portfolio-design.md`. **Plan:** `docs/plans/2026-12-02-portfolio.md`.
3. **Content:** written by hand in `content/en.ts` and `content/sk.ts`, using only facts from the research. The SK text is based on the native wording of the Slovak CV, not translated from the English.
4. **Versions:** each one was built by its own agent in a separate git worktree, using the design skills below, and then merged:
   - frontend-design, high-end-visual-design, minimalist-ui
   - industrial-brutalist-ui, design-taste-frontend, gsap-scrolltrigger

## Decisions Kristián made
- **Name:** "Kristián Šiška", with diacritics. **Public email:** kristiansiska@gmail.com.
- **Positioning:** generalist, "a man for everything", across software, AI, hardware, infrastructure and sound.
- **ŠRSŠ:** the flagship project. It covers the voting platform, the website and the member administration, under the title Head of IT.
- **Ticker:** named as STVR :24, with Kristián described as a co-developer.
- **Client sites:** all of them appear (alphaelectrical, jarofotos, Štvorkolka, and Aquarea marked as a concept).
- **Also included:** Programko, the parish volunteering and live sound.
- **Left out:** some repos and side projects, on purpose (see the private research notes).
- **Clothdyer:** live, with a "requires sign-in" note.

## Known quirks
- **CSS modules don't work here.** The Turbopack rule in `next.config.ts` (`*.css` → `@tailwindcss/turbopack`) turns `.module.css` files into plain global CSS that exports nothing. Each version therefore uses a global stylesheet in which every class starts with `vN-`, plus a small `cls.ts` or `styles.ts` helper.
- **Possible brief flash of English for Slovak visitors.** The language is read from localStorage after hydration. That is unavoidable on a static export without separate `/sk` routes.
- **Full-page screenshots on mobile:** Chromium leaves captures taller than 16,384 px blank, so take mobile screenshots in parts.
- **Free-tier limits on 21st.dev:** the free tier allows only a few component retrievals per day, so some references were used as ideas only.

## Open items
1. **Choose a version**, or combine parts of several. After that:
   - Move the chosen page to `/`.
   - Delete the other two folders and the chooser.
   - Keep the shared `content/`.
2. **Create the GitHub repo and deploy.** `kiko-siska.github.io` is recommended, so the site is served at the domain root. Then enable Pages with GitHub Actions as the source.
3. **Optional additions:**
   - A downloadable CV PDF link.
   - Real photos of the mixing controller and the RoboCup board. Those projects currently have no images.
   - An Open Graph share image.
   - A favicon. The current one is still the Next.js default.
4. **Confirm the Ticker metrics** (14+ sources, 140 s to 28 s, about 50% lower API costs) with the team before they go public. They come from the project README.
5. **Pin the top repos on GitHub** (profesia-mcp, AstroPage, clustering-playground) so the profile matches the site.
