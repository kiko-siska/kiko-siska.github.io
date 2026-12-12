"use client";
/**
 * v6 "Patch Bay". The whole portfolio is one rack panel that fits a desktop screen. Every module carries
 * a jack; patching it (click/tap) opens the full text in a drawer, and a cable is drawn from the module
 * to the drawer. Each drawer has a hash route (#srss, #work, #work/ticker, #about, #experience, #skills,
 * #contact), so it is linkable and Back closes it. Cmd/Ctrl+K or "/" opens a search over sections and projects.
 *
 * References, adapted rather than pasted:
 * - Magic UI "animated-beam" (registry item, source read via the Magic UI MCP): measuring two element
 *   rects and joining them with an SVG path rebuilt on resize, reworked here into a sagging patch cable
 *   drawn once with stroke-dashoffset (overlays.tsx, Drawer).
 * - 21st.dev "Command Palette" by vovalopuh13 (search result id 46285; the code itself was not retrieved
 *   because of the free-tier limit, so this is an idea-level reference): Cmd/Ctrl+K, grouped results,
 *   matched letters underlined, combobox + listbox semantics (overlays.tsx, Palette).
 */
import Link from "next/link";
import clsx from "clsx";
import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { useLang } from "@/lib/lang";
import { asset } from "@/lib/asset";
import { LangToggle } from "@/components/LangToggle";
import { labels } from "./labels";
import { useHashRoute } from "./hashRoute";
import { Drawer, Palette } from "./overlays";
import { FilterSwitch, type Filter } from "./details";
import { Engrave, Jack, Led, OpenJack, isLive } from "./parts";
import { s } from "./cls";

const NAV = ["srss", "work", "about", "experience", "contact"] as const;

/** "August 2023 to March 2025" -> "2023 - 2025"; "September 2026 to present" -> "2026 - present". */
function years(period: string, present: string) {
  const ys = [...new Set(period.match(/\d{4}/g) ?? [])];
  if (!ys.length) return period;
  return period.toLowerCase().includes(present.toLowerCase()) ? `${ys[0]} - ${present}` : ys.join(" - ");
}

export default function PatchBay() {
  const { lang, t } = useLang();
  const lb = labels[lang];
  const { route, open, close } = useHashRoute();
  const [palette, setPalette] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");

  const navName = (r: (typeof NAV)[number]) =>
    r === "srss" ? t.ui.nav.flagship : r === "work" ? t.ui.nav.work : t.ui.nav[r];

  // Global shortcuts: Cmd/Ctrl+K toggles the palette, "/" opens it unless the user is typing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((v) => !v);
        return;
      }
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const el = e.target as HTMLElement | null;
        if (el && (el.closest("input, textarea, select") || el.isContentEditable)) return;
        e.preventDefault();
        setPalette(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const pick = useCallback(
    (r: string) => {
      setPalette(false);
      open(r);
    },
    [open],
  );

  const shown = t.projects.filter((p) => filter === "all" || p.group === filter);
  const f = t.flagship;

  return (
    <div className={s.page}>
      <a href="#v6-main" className={s.skip}>
        {lb.skip}
      </a>

      <header className={s.bar}>
        <Link href="/versions/" className={s.brand}>
          <span className={s.brandMark} aria-hidden="true">KS</span>
          <span className={s.brandText}>{t.ui.backToChooser}</span>
        </Link>
        <nav className={s.nav} aria-label={lb.menu}>
          <ul>
            {NAV.map((r) => (
              <li key={r}>
                <button type="button" className={clsx(s.navBtn, route === r && s.navOn)} onClick={() => open(r)}>
                  <Led lit={route === r || (r === "work" && !!route?.startsWith("work/"))} />
                  {navName(r)}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <button type="button" className={s.searchBtn} onClick={() => setPalette(true)} aria-keyshortcuts="Control+K Meta+K /">
          <span>{lb.search}</span>
          <kbd className={s.kbd}>/</kbd>
        </button>
        <LangToggle className={s.lang} />
      </header>

      <main id="v6-main" className={s.panel} tabIndex={-1}>
        {/* IDENTITY */}
        <section className={clsx(s.mod, s.modId)} aria-labelledby="v6-name">
          <div className={s.portraitWin}>
            <img
              src={asset("/assets/portrait-840.webp")}
              srcSet={`${asset("/assets/portrait-420.webp")} 420w, ${asset("/assets/portrait-840.webp")} 840w`}
              sizes="(min-width: 1100px) 300px, (min-width: 900px) 34vw, 38vw"
              width={840}
              height={2000}
              alt={lb.portraitAlt}
              className={s.portrait}
              fetchPriority="high"
            />
          </div>
          <div className={s.idText}>
            <h1 id="v6-name" className={s.name}>
              <span>{t.hero.firstName}</span> <span>{t.hero.lastName}</span>
            </h1>
            <p className={s.role}>{t.hero.role}</p>
            <p className={s.avail}>
              <Led lit />
              <span>{t.hero.availability}</span>
            </p>
          </div>
          <div className={s.idActions}>
            <a href={`mailto:${t.contact.email}`} className={s.primary}>
              {t.contact.cta}
            </a>
            <OpenJack route="about" name={t.ui.nav.about} label={t.ui.nav.about} onOpen={open} />
          </div>
          <p className={s.credit}>{t.ui.photoCredit}</p>
        </section>

        {/* FLAGSHIP */}
        <section className={clsx(s.mod, s.modFlag)} aria-labelledby="v6-flag">
          <div className={s.modHead}>
            <Engrave>{f.eyebrow}</Engrave>
            <OpenJack route="srss" name={t.ui.nav.flagship} label={lb.open} onOpen={open} />
          </div>
          <div className={s.flagGrid}>
            <div className={s.flagShot}>
              <img src={asset("/assets/work/srss-platform.webp")} width={1440} height={900} alt={`${lb.screenshotOf} platforma.studentskaradass.eu`} />
            </div>
            <div className={s.flagText}>
              <h2 id="v6-flag" className={s.h2}>{f.title}</h2>
              <p className={s.flagOrg}>
                {t.ui.nav.flagship}, {f.role}
              </p>
              <ul className={s.systems} aria-label={lb.systems}>
                {f.parts.map((p) => (
                  <li key={p.title}>
                    <Led lit={!!p.link} />
                    {p.title}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* PROJECT RACK */}
        <section className={clsx(s.mod, s.modRack)} aria-labelledby="v6-rack">
          <div className={s.modHead}>
            <h2 id="v6-rack" className={s.h2Small}>{lb.projects}</h2>
            <OpenJack route="work" name={lb.allProjects} label={lb.allProjects} onOpen={open} />
          </div>
          <FilterSwitch name="v6-filter-rack" value={filter} onChange={setFilter} />
          <ul className={s.rack}>
            {shown.map((p, i) => (
              <li key={p.id} style={{ "--i": i } as CSSProperties}>
                <button
                  type="button"
                  className={clsx(s.point, route === `work/${p.id}` && s.pointOn)}
                  data-src={`work/${p.id}`}
                  onClick={() => open(`work/${p.id}`)}
                >
                  <Jack />
                  <span className={s.pointText}>
                    <span className={s.pointTitle}>{p.title}</span>
                    <span className={s.pointKind}>{p.kind}</span>
                  </span>
                  <Led lit={isLive(p.id)} className={s.pointLed} />
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* EXPERIENCE STRIP */}
        <section className={clsx(s.mod, s.modExp)} aria-labelledby="v6-exp">
          <div className={s.modHead}>
            <h2 id="v6-exp" className={s.h2Small}>{t.ui.nav.experience}</h2>
            <OpenJack route="experience" name={t.ui.nav.experience} label={lb.open} onOpen={open} />
          </div>
          <ol className={s.strip}>
            {t.experience.map((e) => (
              <li key={e.role + e.period}>
                <span className={s.slotRole}>{e.role}</span>
                <span className={s.slotOrg}>{e.org}</span>
                <span className={s.slotPeriod}>{years(e.period, t.ui.present)}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* SKILLS */}
        <section className={clsx(s.mod, s.modSkills)} aria-labelledby="v6-skills">
          <div className={s.modHead}>
            <h2 id="v6-skills" className={s.h2Small}>{t.ui.skills}</h2>
            <OpenJack route="skills" name={t.ui.skills} label={lb.open} onOpen={open} />
          </div>
          <ul className={s.meters}>
            {t.skills.map((g) => (
              <li key={g.group}>
                <span className={s.meterLeds} aria-hidden="true">
                  {g.items.map((x) => (
                    <i key={x} />
                  ))}
                </span>
                <span className={s.meterName}>{g.group}</span>
                <span className={s.meterItems}>{g.items.join(", ")}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* CONTACT */}
        <section className={clsx(s.mod, s.modContact)} aria-labelledby="v6-contact">
          <div className={s.modHead}>
            <h2 id="v6-contact" className={s.h2Small}>{t.ui.nav.contact}</h2>
            <OpenJack route="contact" name={t.ui.nav.contact} label={lb.open} onOpen={open} />
          </div>
          <a className={s.mail} href={`mailto:${t.contact.email}`}>
            {t.contact.email}
          </a>
          <p className={s.contactLine}>
            <a href={t.contact.github} target="_blank" rel="noopener noreferrer">
              {lb.github}
            </a>
            <span>{t.contact.location}</span>
          </p>
        </section>
      </main>

      {/* Thumb bar on phones */}
      <nav className={s.thumb} aria-label={lb.menu}>
        {(["work", "srss", "about", "contact"] as const).map((r) => (
          <button key={r} type="button" className={s.thumbBtn} onClick={() => open(r)}>
            <Led lit={route === r} />
            <span>{navName(r)}</span>
          </button>
        ))}
        <button type="button" className={clsx(s.thumbBtn, s.thumbSearch)} onClick={() => setPalette(true)}>
          <span aria-hidden="true" className={s.thumbSlash}>/</span>
          <span>{lb.search}</span>
        </button>
      </nav>

      <Drawer route={route} onClose={close} onOpen={open} filter={filter} setFilter={setFilter} />
      <Palette open={palette} onClose={() => setPalette(false)} onPick={pick} />
    </div>
  );
}
