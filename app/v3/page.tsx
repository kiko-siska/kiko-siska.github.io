"use client";
import { useRef } from "react";
import Link from "next/link";
import { useLang } from "@/lib/lang";
import { asset } from "@/lib/asset";
import { en } from "@/content/en";
import type { Project } from "@/content/types";
import { labels, statusCode, type Labels } from "./labels";
import { Crawl, Strap, TickText, TopBar, WipeHeading } from "./chrome";
import { useBroadcastMotion } from "./useBroadcastMotion";
import { s } from "./styles";

const pad = (n: number) => String(n).padStart(2, "0");

function StatusChip({ p, L }: { p: Project; L: Labels }) {
  const code = statusCode(en.projects.find((x) => x.id === p.id)?.status);
  if (!code) return null;
  return <span className={code === "live" ? s.chipLive : s.chip}>{L.codes[code]}</span>;
}

function Links({ links }: { links: Project["links"] }) {
  if (!links.length) return null;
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

export default function OnAir() {
  const { lang, t } = useLang();
  const L = labels[lang];
  const root = useRef<HTMLDivElement>(null);
  useBroadcastMotion(root, lang);

  const builds = t.projects.filter((p) => p.group === "build");
  const clients = t.projects.filter((p) => p.group === "client");
  const f = t.flagship;

  return (
    <div ref={root} key={lang} className={s.page} id="top">
      <a href="#main" className={s.skip}>
        {L.skip}
      </a>
      <TopBar L={L} />

      <main id="main" className={s.main}>
        {/* HERO: a broadcast frame with a lower third */}
        <section className={s.hero} aria-labelledby="v3-name">
          <figure className={s.frame} data-hero-frame>
            <img
              src={asset("/assets/portrait-wide-1333.webp")}
              srcSet={`${asset("/assets/portrait-wide-667.webp")} 667w, ${asset("/assets/portrait-wide-1333.webp")} 1333w`}
              sizes="(min-width: 1024px) 66vw, 100vw"
              width={1333}
              height={1150}
              alt={L.portraitAlt}
              fetchPriority="high"
            />
            <span className={s.frameBug} data-frame-bug aria-hidden="true">
              KŠ
            </span>
          </figure>
          <div className={s.lowerThird}>
            <p className={s.ltTag} data-lt-bar>
              <span data-lt-text>{t.hero.location}</span>
            </p>
            <h1 id="v3-name" className={s.ltName} data-lt-bar>
              <span data-lt-text>{t.hero.name}</span>
            </h1>
            <p className={s.ltRole} data-lt-bar>
              <span data-lt-text>{t.hero.role}</span>
            </p>
          </div>
          <p className={s.credit}>{t.ui.photoCredit}</p>
          <div className={s.heroSide} data-hero-side>
            <p className={s.sideTag}>{L.onAirNow}</p>
            <p className={s.tagline}>{t.hero.tagline}</p>
            <p className={s.avail}>{t.hero.availability}</p>
            <a className={s.heroCta} href={`mailto:${t.contact.email}`}>
              {t.contact.cta}
            </a>
          </div>
        </section>

        {/* LEAD STORY: ŠRSŠ */}
        <section id="lead" className={s.section} aria-labelledby="lead-title">
          <Strap tag={L.lead} as="p">
            {f.eyebrow}
          </Strap>
          <WipeHeading id="lead-title" className={s.leadTitle}>
            {f.title}
          </WipeHeading>
          <p className={s.dateline}>
            <span>{f.org}</span>
            <span>{f.role}</span>
            <span className={s.mono}>{f.period}</span>
          </p>
          <div className={s.leadGrid}>
            <div className={s.leadBody}>
              <p className={s.lede}>{f.intro}</p>
              <ol className={s.parts}>
                {f.parts.map((p, i) => (
                  <li key={p.title} className={s.part}>
                    <p className={s.partNo}>
                      {L.part} {i + 1}/{f.parts.length}
                    </p>
                    <h3 className={s.partTitle}>{p.title}</h3>
                    <p className={s.partSummary}>{p.summary}</p>
                    <ul className={s.points}>
                      {p.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                    {p.link && (
                      <p className={s.partLink}>
                        <a href={p.link.href} target="_blank" rel="noreferrer">
                          {p.link.label}
                        </a>
                      </p>
                    )}
                    {p.image && (
                      <figure className={s.monitorSmall} data-monitor>
                        <div className={s.screen} data-screen>
                          <img src={asset(p.image)} width={1440} height={900} loading="lazy" alt={p.title} />
                        </div>
                      </figure>
                    )}
                  </li>
                ))}
              </ol>
            </div>
            <aside className={s.factBox} aria-label={L.factBox}>
              <p className={s.factHead}>{L.factBox}</p>
              <dl className={s.facts}>
                {f.facts.map((x) => (
                  <div key={x.label}>
                    <dt>{x.label}</dt>
                    <dd>{x.value}</dd>
                  </div>
                ))}
              </dl>
              <p className={s.factSub}>{t.ui.stack}</p>
              <ul className={s.stackList}>
                {f.stack.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </aside>
          </div>
          <div className={s.infra}>
            <p className={s.infraTag}>{L.infrastructure}</p>
            <p className={s.infraText}>{f.infrastructure}</p>
          </div>
        </section>

        {/* RUNDOWN: selected work */}
        <section id="rundown" className={s.section} aria-labelledby="rundown-title">
          <Strap tag={L.rundown} id="rundown-title">
            {t.ui.selectedWork}
          </Strap>
          <div className={s.rundown}>
            <div className={s.rdHead} aria-hidden="true">
              <span>{L.colSlot}</span>
              <span>{L.colSlug}</span>
              <span>{L.colStory}</span>
              <span>{L.colTime}</span>
              <span>{t.ui.status}</span>
            </div>
            <ol className={s.rdList}>
              {builds.map((p, i) => (
                <li key={p.id} className={s.rdRow} data-row>
                  <span className={s.rdSlot}>{pad(i + 1)}</span>
                  <span className={s.rdSlug}>{p.kind}</span>
                  <h3 className={s.rdTitle}>{p.title}</h3>
                  <span className={s.rdTime}>{p.period}</span>
                  <span className={s.rdStatus}>
                    <StatusChip p={p} L={L} />
                  </span>
                  <div className={s.rdBody}>
                    <div className={s.rdText}>
                      {p.status && <p className={s.statusLine}>{p.status}{p.note ? `, ${p.note}` : ""}</p>}
                      {!p.status && p.note && <p className={s.statusLine}>{p.note}</p>}
                      <p>{p.summary}</p>
                      <ul className={s.points}>
                        {p.highlights.map((h) => (
                          <li key={h}>
                            <TickText text={h} />
                          </li>
                        ))}
                      </ul>
                      <dl className={s.meta}>
                        <div>
                          <dt>{t.ui.role}</dt>
                          <dd>{p.role}</dd>
                        </div>
                        <div>
                          <dt>{t.ui.stack}</dt>
                          <dd>{p.stack.join(", ")}</dd>
                        </div>
                      </dl>
                      <Links links={p.links} />
                    </div>
                    {p.image && (
                      <figure className={s.rdShot} data-monitor>
                        <div className={s.screen} data-screen>
                          <img src={asset(p.image)} width={1440} height={900} loading="lazy" alt={p.title} />
                        </div>
                        {p.note && <figcaption className={s.shotNote}>{p.note}</figcaption>}
                      </figure>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* VIDEO WALL: client websites */}
        <section id="wall" className={s.section} aria-labelledby="wall-title">
          <Strap tag={L.videoWall} id="wall-title">
            {t.ui.clientWork}
          </Strap>
          <ul className={s.wall}>
            {clients.map((p, i) => (
              <li key={p.id} className={s.monitor} data-monitor>
                <div className={s.monitorBar}>
                  <span className={s.mono}>
                    {L.input} {i + 1}
                  </span>
                  <StatusChip p={p} L={L} />
                </div>
                <div className={s.screen} data-screen>
                  {p.image && <img src={asset(p.image)} width={1440} height={900} loading="lazy" alt={p.title} />}
                </div>
                <div className={s.monitorCaption}>
                  <h3 className={s.monTitle}>{p.title}</h3>
                  <p className={s.monMeta}>
                    <span>{p.kind}</span>
                    <span className={s.mono}>{p.period}</span>
                    {p.status && <span>{p.status}</span>}
                  </p>
                  <p>{p.summary}</p>
                  <ul className={s.points}>
                    {p.highlights.map((h) => (
                      <li key={h}>
                        <TickText text={h} />
                      </li>
                    ))}
                  </ul>
                  <dl className={s.meta}>
                    <div>
                      <dt>{t.ui.role}</dt>
                      <dd>{p.role}</dd>
                    </div>
                    <div>
                      <dt>{t.ui.stack}</dt>
                      <dd>{p.stack.join(", ")}</dd>
                    </div>
                  </dl>
                  <Links links={p.links} />
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* PROFILE: about and disciplines */}
        <section id="profile" className={s.section} aria-labelledby="profile-title">
          <Strap tag={L.profile} id="profile-title">
            {t.about.heading}
          </Strap>
          <div className={s.profile}>
            <div className={s.profileText}>
              {t.about.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <ul className={s.desks}>
              {t.about.disciplines.map((d) => (
                <li key={d.name}>
                  <h3>{d.name}</h3>
                  <p>{d.detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* TIMELINE: experience and education */}
        <section id="timeline" className={s.section} aria-labelledby="timeline-title">
          <Strap tag={L.timeline} id="timeline-title">
            {t.ui.nav.experience}
          </Strap>
          <div className={s.timeline}>
            <span className={s.rail} data-rail aria-hidden="true" />
            <ol className={s.tlList}>
              {t.experience.map((e) => (
                <li key={e.role + e.org} className={s.tlEntry} data-entry>
                  <p className={s.tc}>{e.period}</p>
                  <div>
                    <h3 className={s.tlRole}>{e.role}</h3>
                    <p className={s.tlOrg}>
                      {e.org}, {e.place}
                    </p>
                    <ul className={s.points}>
                      {e.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
              <li className={s.tlEntry} data-entry>
                <p className={s.tc}>{t.education.period}</p>
                <div>
                  <p className={s.tlKicker}>{t.ui.education}</p>
                  <h3 className={s.tlRole}>{t.education.school}</h3>
                  <p className={s.tlOrg}>{t.education.field}</p>
                  <p className={s.tlNote}>{t.education.note}</p>
                </div>
              </li>
            </ol>
          </div>
        </section>

        {/* RESULTS: awards */}
        <section id="results" className={s.section} aria-labelledby="results-title">
          <Strap tag={L.results} id="results-title">
            {t.ui.awards}
          </Strap>
          <ul className={s.results}>
            {t.awards.map((a) => (
              <li key={a.title} className={s.result}>
                <p className={s.resYear}>{a.year}</p>
                <p className={s.resPlace}>
                  <TickText text={a.place} />
                </p>
                <h3 className={s.resTitle}>{a.title}</h3>
              </li>
            ))}
          </ul>
        </section>

        {/* DATA DESK: skills and languages */}
        <section id="data" className={s.section} aria-labelledby="data-title">
          <Strap tag={L.dataDesk} id="data-title">
            {t.ui.skills}
          </Strap>
          <div className={s.data}>
            {t.skills.map((g) => (
              <div key={g.group} className={s.dataCol}>
                <h3 className={s.dataHead}>{g.group}</h3>
                <ul>
                  {g.items.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            ))}
            <div className={s.langs}>
              <h3 className={s.dataHead}>{t.ui.languages}</h3>
              <dl>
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

        {/* OFF AIR: beyond code */}
        <section id="offair" className={s.section} aria-labelledby="offair-title">
          <Strap tag={L.offAir} id="offair-title">
            {t.beyondCode.heading}
          </Strap>
          <p className={s.offIntro}>{t.beyondCode.intro}</p>
          <ul className={s.off}>
            {t.beyondCode.items.map((it) => (
              <li key={it.title}>
                <h3>{it.title}</h3>
                <p>{it.text}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* NEWSROOM: contact */}
        <section id="newsroom" className={s.newsroom} aria-labelledby="newsroom-title">
          <Strap tag={L.newsroom} as="p">
            {L.newsroomLine}
          </Strap>
          <WipeHeading id="newsroom-title" className={s.contactTitle}>
            {t.contact.heading}
          </WipeHeading>
          <p className={s.contactText}>{t.contact.text}</p>
          <a className={s.mail} href={`mailto:${t.contact.email}`}>
            {t.contact.email}
          </a>
          <ul className={s.contactLinks}>
            <li>
              <a href={t.contact.github} target="_blank" rel="noreferrer">
                GitHub: {t.contact.github.replace("https://", "")}
              </a>
            </li>
            <li>{t.contact.location}</li>
          </ul>
        </section>
      </main>

      <footer className={s.footer}>
        <p>{t.hero.name}</p>
        <p>{t.ui.photoCredit}</p>
        <Link href="/versions/">{t.ui.backToChooser}</Link>
      </footer>

      <Crawl items={t.hero.headlines} L={L} />
    </div>
  );
}
