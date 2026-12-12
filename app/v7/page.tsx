"use client";
/**
 * v7 "Line Map". The portfolio is a public-transit network map. Each discipline is a coloured line,
 * each project a station, and ŠRSŠ is the interchange where all five lines meet. Click a station to
 * open its information board (#ticker, #srss ...). Under 1101px the map becomes a vertical strip map.
 * The rest of the page keeps the vocabulary: the intro, the career line, a lines index, service
 * notices, local stops and the terminus.
 */
import { useRef } from "react";
import Link from "next/link";
import { useLang } from "@/lib/lang";
import { LangToggle } from "@/components/LangToggle";
import { labels } from "./labels";
import { LineMap } from "./map";
import { StripMap } from "./strip";
import { StationPanel } from "./panel";
import { About, Experience, LinesIndex, LocalStops, Notices, Terminus } from "./sections";
import { useStationHash } from "./hashRoute";
import { useV7Motion } from "./motion";

export default function V7Page() {
  const { lang, t } = useLang();
  const L = labels[lang];
  const root = useRef<HTMLDivElement>(null);
  const { id, open, close } = useStationHash();
  useV7Motion(root);

  return (
    <div className="v7-page" ref={root}>
      <a className="v7-skip" href="#about">{L.skip}</a>
      <header className="v7-top">
        <Link href="/versions/" className="v7-back">{t.ui.backToChooser}</Link>
        <nav className="v7-nav" aria-label="Sections">
          <a href="#map">{t.ui.nav.work}</a>
          <a href="#about">{t.ui.nav.about}</a>
          <a href="#experience">{t.ui.nav.experience}</a>
          <a href="#contact">{t.ui.nav.contact}</a>
        </nav>
        <LangToggle className="v7-lang" />
      </header>

      <main>
        <section className="v7-hero" id="map" aria-label={L.mapTitle}>
          <div className="v7-title">
            <h1>
              <span className="v7-title-name">{t.hero.name}</span>
              <span className="v7-title-sub">{L.mapTitle}</span>
            </h1>
            <p className="v7-title-role">{t.hero.role}</p>
            <p className="v7-title-hint">{L.mapHint} <span className="v7-hint-hover">{L.mapHover}</span></p>
          </div>
          <LineMap t={t} L={L} activeId={id} onOpen={open} />
          <StripMap t={t} L={L} activeId={id} onOpen={open} />
          <noscript>
            <ul className="v7-noscript">
              {t.projects.map((p) => (
                <li key={p.id}>
                  <strong>{p.title}</strong> ({p.kind}). {p.summary}
                  {p.links.map((l) => (<span key={l.href}> <a href={l.href}>{l.label}</a></span>))}
                </li>
              ))}
            </ul>
          </noscript>
        </section>

        <About t={t} L={L} />
        <Experience t={t} L={L} />
        <LinesIndex t={t} L={L} />
        <Notices t={t} L={L} />
        <LocalStops t={t} L={L} />
        <Terminus t={t} L={L} />
      </main>

      <StationPanel t={t} L={L} id={id} onClose={close} onGo={open} />
    </div>
  );
}
