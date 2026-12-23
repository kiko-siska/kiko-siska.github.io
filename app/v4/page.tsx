"use client";
import { useRef, type ReactNode } from "react";
import Link from "next/link";
import { useLang } from "@/lib/lang";
import { asset } from "@/lib/asset";
import { en } from "@/content/en";
import { LangToggle } from "@/components/LangToggle";
import type { Content, Project } from "@/content/types";
import { CHIPS } from "./board";
import { labels, statusCode, type Labels } from "./labels";
import { Hero } from "./Hero";
import { Decode } from "./fx/Decode";
import { NetRail } from "./fx/NetRail";
import { ProbeCursor } from "./fx/ProbeCursor";
import { Magnetic } from "./fx/Magnetic";
import { FlashTerminal } from "./fx/FlashTerminal";
import { TraceBeam } from "./fx/TraceBeam";
import { useBoardMotion } from "./useBoardMotion";
import { s } from "./cls";

/* ---------- small shared pieces ---------- */

function SecHead({ refDes, id, title, sub }: { refDes: string; id: string; title: string; sub?: string }) {
  return (
    <header className={s.secHead}>
      <p className={s.secRef}>
        <span className={s.node} data-net-node aria-hidden="true" />
        <Decode text={refDes} className={s.secRefText} />
        {sub && <span className={s.secSub}>{sub}</span>}
      </p>
      <h2 id={id} className={s.h2}>
        {title}
      </h2>
    </header>
  );
}

function Links({ links, L }: { links: Project["links"]; L: Labels }) {
  if (!links.length) return <p className={s.noLink}>{L.noLinks}</p>;
  return (
    <ul className={s.links}>
      {links.map((l) => (
        <li key={l.href}>
          <a href={l.href} target="_blank" rel="noreferrer">
            {l.label}
          </a>
        </li>
      ))}
    </ul>
  );
}

function Status({ p, L }: { p: Project; L: Labels }) {
  const code = statusCode(en.projects.find((x) => x.id === p.id)?.status);
  if (!p.status && !p.note) return null;
  return (
    <p className={s.status} data-code={code ?? "none"}>
      <span className={s.statusLed} aria-hidden="true" />
      <span>
        {p.status}
        {p.status && p.note ? ", " : ""}
        {p.note}
      </span>
    </p>
  );
}

function Meta({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className={s.meta}>
      {items.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------- timing diagram helpers (dates read from the English content, never from SK strings) ---------- */

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const AXIS0 = 2023 * 12; // Jan 2023
const AXIS1 = 2027 * 12; // Jan 2027
const NOW = 2026 * 12 + 11; // December 2026, the current month

function parseOne(str: string): number | null {
  const m = str.trim().toLowerCase().match(/([a-z]+)\s+(\d{4})/);
  if (!m) return null;
  const mi = MONTHS.indexOf(m[1]);
  return mi < 0 ? null : Number(m[2]) * 12 + mi;
}
function span(period: string): [number, number] | null {
  const [a, b] = period.split(/\s+to\s+/i);
  const start = parseOne(a);
  if (start === null) return null;
  const end = b ? (/present/i.test(b) ? NOW : parseOne(b)) : start;
  return end === null ? null : [start, end + 1];
}

function Wave({ period }: { period: string }) {
  const sp = span(period);
  const pct = (m: number) => ((m - AXIS0) / (AXIS1 - AXIS0)) * 100;
  return (
    <div className={s.wave} aria-hidden="true" data-wave>
      {sp ? (
        <>
          <span className={s.waveLow} style={{ left: 0, width: `${pct(sp[0])}%` }} />
          <span className={s.waveHigh} style={{ left: `${pct(sp[0])}%`, width: `${Math.max(0.6, pct(sp[1]) - pct(sp[0]))}%` }} />
          <span className={s.waveLow} style={{ left: `${pct(sp[1])}%`, right: 0 }} />
        </>
      ) : (
        <span className={s.waveLow} style={{ left: 0, right: 0 }} />
      )}
    </div>
  );
}

/* ---------- sections ---------- */

function About({ t, L }: { t: Content; L: Labels }) {
  return (
    <section className={s.section} data-net="0" id="about" aria-labelledby="about-title">
      <SecHead refDes="1.0" sub={L.description} id="about-title" title={t.about.heading} />
      <div className={s.aboutGrid}>
        <div className={s.prose}>
          {t.about.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <figure className={s.camModule}>
          <div className={s.camBody}>
            <span className={s.camRef} aria-hidden="true">
              CAM1
            </span>
            <img
              src={asset("/assets/portrait-420.webp")}
              srcSet={`${asset("/assets/portrait-420.webp")} 420w, ${asset("/assets/portrait-840.webp")} 840w`}
              sizes="(min-width: 1024px) 22vw, 60vw"
              width={420}
              height={1000}
              loading="lazy"
              alt={L.portraitAlt}
            />
          </div>
          <figcaption className={s.credit}>{t.ui.photoCredit}</figcaption>
        </figure>
        <div className={s.features}>
          <h3 className={s.h3small}>{L.features}</h3>
          <ol className={s.featureList}>
            {t.about.disciplines.map((d, i) => (
              <li key={d.name}>
                <span className={s.pinNo} aria-hidden="true">
                  {i + 1}
                </span>
                <span className={s.featureName}>{d.name}</span>
                <span className={s.featureDetail}>{d.detail}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function Flagship({ t, L }: { t: Content; L: Labels }) {
  const f = t.flagship;
  const diagram = useRef<HTMLDivElement>(null);
  const partRefs = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)];
  const infra = useRef<HTMLDivElement>(null);
  const half = Math.ceil(f.stack.length / 2);
  const left = f.stack.slice(0, half);
  const right = f.stack.slice(half).reverse();
  return (
    <section className={s.section} data-net="1" id="flagship" aria-labelledby="flagship-title">
      <SecHead refDes="U1" sub={`${L.datasheet} / ${f.eyebrow}`} id="flagship-title" title={f.title} />
      <p className={s.dateline}>
        <span>{f.org}</span>
        <span>{f.role}</span>
        <span className={s.mono}>{f.period}</span>
      </p>
      <div className={s.dsTop}>
        <div className={s.dsDesc}>
          <h3 className={s.h3small}>{L.description}</h3>
          <p className={s.lede}>{f.intro}</p>
          <h3 className={s.h3small}>{L.characteristics}</h3>
          <table className={s.table}>
            <thead>
              <tr>
                <th scope="col">{L.parameter}</th>
                <th scope="col">{L.value}</th>
              </tr>
            </thead>
            <tbody>
              {f.facts.map((x) => (
                <tr key={x.label}>
                  <th scope="row">{x.label}</th>
                  <td>{x.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <figure className={s.pinout}>
          <figcaption className={s.figCap}>
            <span className={s.h3small}>{L.pinout}</span>
            <span>{L.pinoutCaption}</span>
          </figcaption>
          <div className={s.pinGrid}>
            <ol className={s.pinsL}>
              {left.map((p, i) => (
                <li key={p} data-pin>
                  <span className={s.pinLabel}>{p}</span>
                  <span className={s.pinNum}>{i + 1}</span>
                  <span className={s.pinLead} aria-hidden="true" />
                </li>
              ))}
            </ol>
            <div className={s.icBody} aria-hidden="true">
              <span className={s.icDot} />
              <span className={s.icMark}>ŠRSŠ</span>
              <span className={s.icSub}>U1</span>
            </div>
            <ol className={s.pinsR}>
              {right.map((p, i) => (
                <li key={p} data-pin>
                  <span className={s.pinLead} aria-hidden="true" />
                  <span className={s.pinNum}>{f.stack.length - i}</span>
                  <span className={s.pinLabel}>{p}</span>
                </li>
              ))}
            </ol>
          </div>
        </figure>
      </div>

      <h3 className={s.h3small}>{L.blockDiagram}</h3>
      <div ref={diagram} className={s.blocks}>
        {f.parts.map((p, i) => (
          <div key={p.title} ref={partRefs[i]} className={s.block}>
            <p className={s.blockRef}>
              U1{String.fromCharCode(65 + i)} / {L.subsystem}
            </p>
            <h4 className={s.h4}>{p.title}</h4>
            <p className={s.blockSummary}>{p.summary}</p>
            <ul className={s.points}>
              {p.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
            {p.link && (
              <p className={s.blockLink}>
                <a href={p.link.href} target="_blank" rel="noreferrer">
                  {p.link.label}
                </a>
              </p>
            )}
            {p.image && (
              <div className={s.blockShot}>
                <img src={asset(p.image)} width={1440} height={900} loading="lazy" alt={p.title} />
              </div>
            )}
          </div>
        ))}
        <div ref={infra} className={s.infra}>
          <p className={s.blockRef}>PS1 / {L.infrastructure}</p>
          <p className={s.infraText}>{f.infrastructure}</p>
        </div>
        {partRefs.map((r, i) => (
          <TraceBeam key={i} containerRef={diagram} fromRef={infra} toRef={r} fromSide="top" toSide="bottom" delay={i * 0.6} duration={2.8} className={s.blockBeam} />
        ))}
      </div>
    </section>
  );
}

function Work({ t, L }: { t: Content; L: Labels }) {
  const builds = t.projects.filter((p) => p.group === "build");
  return (
    <section className={s.section} data-net="2" id="work" aria-labelledby="work-title" data-reel>
      <SecHead refDes="U2-U11" sub={L.reel} id="work-title" title={t.ui.selectedWork} />
      <div className={s.reelView} data-reel-view tabIndex={0} role="region" aria-labelledby="work-title">
        <ol className={s.reelTrack} data-track>
          {builds.map((p) => {
            const chip = CHIPS.find((c) => c.id === p.id);
            return (
              <li key={p.id} className={s.reelCard}>
                <div className={s.cardA}>
                <div className={s.pocket} aria-hidden="true">
                  <span className={s.pkg} data-pkg={chip?.pkg}>
                    <span className={s.pkgMark}>{chip?.mark}</span>
                  </span>
                </div>
                <p className={s.cardRef}>
                  <span>{chip?.ref}</span>
                  <span>{p.kind}</span>
                </p>
                <h3 className={s.h3}>{p.title}</h3>
                <p className={s.period}>{p.period}</p>
                <Status p={p} L={L} />
                <p className={s.cardText}>{p.summary}</p>
                </div>
                <div className={s.cardB}>
                <ul className={s.points}>
                  {p.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
                <Meta items={[[t.ui.role, p.role], [t.ui.stack, p.stack.join(", ")]]} />
                <Links links={p.links} L={L} />
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function Clients({ t, L }: { t: Content; L: Labels }) {
  const clients = t.projects.filter((p) => p.group === "client");
  return (
    <section className={s.section} data-net="3" id="clients" aria-labelledby="clients-title">
      <SecHead refDes="LCD1-LCD4" sub={L.displays} id="clients-title" title={t.ui.clientWork} />
      <ul className={s.displays}>
        {clients.map((p, i) => (
          <li key={p.id} className={s.display}>
            <figure className={s.tft}>
              <div className={s.bezel}>
                <span className={s.tftRef} aria-hidden="true">
                  LCD{i + 1}
                </span>
                <div className={s.screen} data-screen>
                  {p.image && <img src={asset(p.image)} width={1440} height={900} loading="lazy" alt={p.title} />}
                </div>
              </div>
              <div className={s.fpc} aria-hidden="true">
                <span className={s.fpcLabel}>J{i + 5}</span>
              </div>
            </figure>
            <div className={s.displayText}>
              <p className={s.cardRef}>
                <span>{p.kind}</span>
                <span>{p.period}</span>
              </p>
              <h3 className={s.h3}>{p.title}</h3>
              <Status p={p} L={L} />
              <p className={s.cardText}>{p.summary}</p>
              <ul className={s.points}>
                {p.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              <Meta items={[[t.ui.role, p.role], [t.ui.stack, p.stack.join(", ")]]} />
              <Links links={p.links} L={L} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Experience({ t, L }: { t: Content; L: Labels }) {
  const years = [2023, 2024, 2025, 2026];
  const nowPct = ((NOW + 1 - AXIS0) / (AXIS1 - AXIS0)) * 100;
  return (
    <section className={s.section} data-net="4" id="experience" aria-labelledby="exp-title">
      <SecHead refDes="LA1" sub={L.timing} id="exp-title" title={t.ui.nav.experience} />
      <p className={s.caption}>{L.timingCaption}</p>
      <div className={s.analyzer}>
        <div className={s.axis} aria-hidden="true">
          <span className={s.axisPad} />
          <div className={s.axisScale}>
            {years.map((y) => (
              <span key={y} style={{ left: `${((y * 12 - AXIS0) / (AXIS1 - AXIS0)) * 100}%` }}>
                {y}
              </span>
            ))}
            <span className={s.axisNow} style={{ left: `${nowPct}%` }}>
              {L.now}
            </span>
          </div>
        </div>
        <ol className={s.channels}>
          {t.experience.map((e, i) => (
            <li key={e.role + e.org} className={s.channel}>
              <div className={s.chLabel}>
                <p className={s.chNo} aria-hidden="true">
                  CH{i}
                </p>
                <h3 className={s.h4}>{e.role}</h3>
                <p className={s.chOrg}>
                  {e.org}, {e.place}
                </p>
                <p className={s.period}>{e.period}</p>
              </div>
              <div className={s.chSignal}>
                <Wave period={en.experience[i]?.period ?? ""} />
                <span className={s.nowLine} style={{ left: `${nowPct}%` }} aria-hidden="true" />
              </div>
              <ul className={s.chPoints}>
                {e.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Skills({ t, L }: { t: Content; L: Labels }) {
  let n = 10;
  const rows = t.skills.map((g, i) => {
    const from = n;
    n += g.items.length;
    return { i, g, ref: `U${from}-U${n - 1}` };
  });
  return (
    <section className={s.section} data-net="5" id="skills" aria-labelledby="skills-title">
      <SecHead refDes="BOM" sub={L.bom} id="skills-title" title={t.ui.skills} />
      <div className={s.bomWrap}>
        <table className={`${s.table} ${s.bom}`}>
          <thead>
            <tr>
              <th scope="col">{L.colItem}</th>
              <th scope="col">{L.colQty}</th>
              <th scope="col">{L.colRef}</th>
              <th scope="col">{L.colPart}</th>
              <th scope="col">{L.colPackage}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ i, g, ref }) => (
              <tr key={g.group}>
                <td data-k={L.colItem}>{i + 1}</td>
                <td data-k={L.colQty}>{g.items.length}</td>
                <td data-k={L.colRef} className={s.mono}>
                  {ref}
                </td>
                <td data-k={L.colPart}>{g.items.join(", ")}</td>
                <th scope="row" data-k={L.colPackage}>
                  {g.group}
                </th>
              </tr>
            ))}
          </tbody>
        </table>
        <div className={s.langs}>
          <h3 className={s.h3small}>{t.ui.languages}</h3>
          <dl className={s.langList}>
            {t.languages.map((l) => (
              <div key={l.name}>
                <dt>{l.name}</dt>
                <dd>{l.level}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

function Awards({ t, L }: { t: Content; L: Labels }) {
  const e = t.education;
  return (
    <section className={s.section} data-net="6" id="awards" aria-labelledby="awards-title">
      <SecHead refDes="TP1-TP4" sub={L.tests} id="awards-title" title={t.ui.awards} />
      <div className={s.testGrid}>
        <ol className={s.tests}>
          {t.awards.map((a, i) => (
            <li key={a.title} className={s.test}>
              <span className={s.tp} aria-hidden="true">
                TP{i + 1}
              </span>
              <div className={s.testBody}>
                <h3 className={s.h4}>{a.title}</h3>
                <p>
                  {a.place}, <span className={s.mono}>{a.year}</span>
                </p>
              </div>
              <span className={s.pass} data-pass>
                {L.pass}
              </span>
            </li>
          ))}
        </ol>
        <aside className={s.fab} aria-labelledby="edu-title">
          <p className={s.fabTag}>{L.fab}</p>
          <h3 id="edu-title" className={s.h4}>
            {t.ui.education}
          </h3>
          <p className={s.fabSchool}>{e.school}</p>
          <p>{e.field}</p>
          <p className={s.period}>{e.period}</p>
          <p className={s.fabNote}>{e.note}</p>
        </aside>
      </div>
    </section>
  );
}

function Beyond({ t, L }: { t: Content; L: Labels }) {
  const b = t.beyondCode;
  return (
    <section className={s.section} data-net="7" id="beyond" aria-labelledby="beyond-title">
      <SecHead refDes="J10-J14" sub={L.headers} id="beyond-title" title={b.heading} />
      <p className={s.lede}>{b.intro}</p>
      <ul className={s.headers}>
        {b.items.map((it, i) => (
          <li key={it.title} className={s.header}>
            <div className={s.pinHeader} aria-hidden="true">
              {Array.from({ length: 10 }, (_, k) => (
                <span key={k} />
              ))}
            </div>
            <p className={s.headerRef} aria-hidden="true">
              J{10 + i}
            </p>
            <h3 className={s.h4}>{it.title}</h3>
            <p>{it.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Contact({ t, L }: { t: Content; L: Labels }) {
  const c = t.contact;
  return (
    <section className={`${s.section} ${s.contact}`} data-net="8" id="contact" aria-labelledby="contact-title">
      <SecHead refDes="J2" sub={L.flash} id="contact-title" title={c.heading} />
      <div className={s.contactGrid}>
        <div>
          <p className={s.lede}>{c.text}</p>
          <dl className={s.contactList}>
            <div>
              <dt>{L.email}</dt>
              <dd>
                <a href={`mailto:${c.email}`}>{c.email}</a>
              </dd>
            </div>
            <div>
              <dt>{L.github}</dt>
              <dd>
                <a href={c.github} target="_blank" rel="noreferrer">
                  {c.github.replace("https://", "")}
                </a>
              </dd>
            </div>
          </dl>
          <p className={s.contactLoc}>{c.location}</p>
        </div>
        <div className={s.flashCol}>
          <FlashTerminal lines={[L.flashLines[0], `${L.flashLines[1]}: ${c.email}`, L.flashLines[2]]} />
          <div className={s.usbc} aria-hidden="true">
            <span />
          </div>
          <Magnetic className={s.flashMag}>
            <a className={s.flashBtn} href={`mailto:${c.email}`}>
              <span className={s.flashTag} aria-hidden="true">
                {L.flash}
              </span>
              <span className={s.flashLabel}>{c.cta}</span>
            </a>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}

/* ---------- page ---------- */

export default function BringUp() {
  const { lang, t } = useLang();
  const L = labels[lang];
  const root = useRef<HTMLDivElement>(null);
  const board = useRef<HTMLDivElement>(null);
  useBoardMotion(root, lang);

  const nav: [string, string][] = [
    ["#about", t.ui.nav.about],
    ["#flagship", t.ui.nav.flagship],
    ["#work", t.ui.nav.work],
    ["#experience", t.ui.nav.experience],
    ["#contact", t.ui.nav.contact],
  ];

  return (
    <div ref={root} className={s.page} data-v4-root>
      <a href="#main" className={s.skip}>
        {L.skip}
      </a>
      <header className={s.top}>
        <p className={s.brand} aria-hidden="true">
          <span className={s.brandMark}>KŠ-01</span>
          <span className={s.brandRev}>REV 2026.12</span>
        </p>
        <nav aria-label={L.navLabel} className={s.nav}>
          <ul>
            {nav.map(([href, label]) => (
              <li key={href}>
                <a href={href}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className={s.topRight}>
          <LangToggle className={s.lang} />
          <Link href="/versions/" className={s.back}>
            {t.ui.backToChooser}
          </Link>
        </div>
      </header>
      <ProbeCursor />

      <main id="main" className={s.main}>
        <Hero t={t} L={L} />
        <div ref={board} className={s.board} data-board>
          <NetRail containerRef={board} />
          <About t={t} L={L} />
          <Flagship t={t} L={L} />
          <Work t={t} L={L} />
          <Clients t={t} L={L} />
          <Experience t={t} L={L} />
          <Skills t={t} L={L} />
          <Awards t={t} L={L} />
          <Beyond t={t} L={L} />
          <Contact t={t} L={L} />
        </div>
      </main>

      <footer className={s.foot}>
        <p className={s.mono}>KŠ-01 / REV 2026.12</p>
        <p>{t.hero.name}</p>
        <Link href="/versions/" className={s.back}>
          {t.ui.backToChooser}
        </Link>
      </footer>
    </div>
  );
}
