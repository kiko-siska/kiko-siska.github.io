# Portfolio: design (approved 2026-12-02)

## Intent
A personal site for Kristián Šiška with four audiences: employers (AI, automation or dev roles), freelance clients, universities and scholarships, and a personal brand. Positioning: "a man for everything". He builds whole systems end to end: AI and automation, full-stack web, hardware, infrastructure, live sound. The facts come from private research notes kept outside the repo.

## Goals
- Three distinct versions that he can compare in the browser and choose between.
- EN and SK, switched with a toggle.
- The ŠRSŠ platform (voting, website, member administration) is the flagship case study.
- Static export to GitHub Pages.

## Non-goals
- A CMS or a blog.
- A backend or a contact-form server. Contact is a mailto link to kristiansiska@gmail.com.

## Anti-goals
- Generic AI-looking design: purple glow gradients, interchangeable bento grids, emoji icons, "Hi I'm X 👋".
- Invented metrics. Only numbers from the research may appear.
- Repos and private details that were excluded on purpose.

## Approach
One Next.js (App Router) + Tailwind app with `output: "export"`.
- `/` is a chooser page; `/v1`, `/v2` and `/v3` are the three versions.
- Shared typed content in `content/` (`en` and `sk`).
- The language is chosen client-side and stored in localStorage.

Alternatives considered:
- Three separate apps: duplicated content, three deploys.
- Theme switching inside one page: the three layouts differ too much for that.

## The three directions
Red from his tie (the photo) is the shared accent.
1. **Monograph.** Warm paper colours, serif display type, a full-bleed portrait, projects laid out as numbered chapters.
2. **Signal Chain.** Dark mixing-console UI: channel strips, faders and VU meters driven by scroll, Ticker shown as a signal flow.
3. **On Air.** Broadcast and newsroom style: a crawl ticker made of his own headlines, lower-third captions, a hard grid, kinetic type.

## Content sections (all versions)
Hero, ŠRSŠ case study, selected work, experience, awards, beyond code, contact.

Selected work: Ticker for STVR :24 (co-developer), Clothdyer (live, login required), profesia-mcp, hardware (mixer controller and RoboCup board), AstroPage, AutoškolaGO (in development), self-hosted infrastructure, and the client sites (alphaelectrical.sk, jarofotos.sk, Štvorkolka Senec, and Aquarea marked as a concept).

## Builder's calls
- Fonts, exact layouts and motion details.
- Which 21st.dev and Magic UI components to use, adapted to each direction.
- Animation with GSAP and ScrollTrigger; all motion respects prefers-reduced-motion.
- The photo credit "Viva Photography" appears on the page.
