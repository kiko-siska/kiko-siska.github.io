"use client";
import Link from "next/link";
import { useRef, type CSSProperties, type ReactNode } from "react";
import clsx from "clsx";
import { useLang } from "@/lib/lang";
import { asset } from "@/lib/asset";
import { en } from "@/content/en";
import type { Project } from "@/content/types";
import { LangToggle } from "@/components/LangToggle";
import { labels } from "./labels";
import { Fader, Knob, Led, Meter, Screws, Tape } from "./hardware";
import { SignalFlow } from "./SignalFlow";
import { useConsoleMotion } from "./useConsoleMotion";
import { s } from "./cls";

const pad = (n: number) => String(n).padStart(2, "0");
/** Decorative resting positions, varied per channel so the desk doesn't look copy-pasted. */
const LEVELS = [0.78, 0.64, 0.86, 0.58, 0.72, 0.9, 0.66, 0.8, 0.6, 0.74, 0.84, 0.7];
const ANGLES = [35, -20, 60, 10, -45, 80, 20, -5, 50, -30, 70, 0];
const isLive = (id: string) => en.projects.find((p) => p.id === id)?.status === "Live";

/** A module on the desk: channel rail (fader, meter, gain, LED) beside the content. */
function Channel({
  id, code, idx, children, className, labelledBy,
}: { id: string; code: string; idx: number; children: ReactNode; className?: string; labelledBy: string }) {
  return (
    <section id={id} className={clsx(s.channel, className)} data-strip aria-labelledby={labelledBy}>
      <div className={s.rail} aria-hidden="true">
        <div className={s.railInner}>
          <span className={s.chCode}>{code}</span>
          <Led className={s.railLed} />
          <Knob angle={ANGLES[idx % ANGLES.length]} label="GAIN" small />
          <span className={s.railFader}>
            <Fader level={LEVELS[idx % LEVELS.length]} />
            <Meter level={LEVELS[(idx + 3) % LEVELS.length]} />
          </span>
          <span className={s.muteKey}>MUTE</span>
        </div>
      </div>
      <div className={s.chBody}>{children}</div>
    </section>
  );
}

function Links({ p, lb }: { p: Project; lb: { live: string } }) {
  if (!p.links.length && !p.note) return null;
  return (
    <div className={s.linkRow}>
      {p.links.map((l) => (
        <a key={l.href} href={l.href} className={s.keyBtn} target="_blank" rel="noopener noreferrer">
          {l.label}
        </a>
      ))}
      {p.note ? <span className={s.note}>{p.note}</span> : null}
    </div>
  );
}

function Status({ p }: { p: Project }) {
  if (!p.status) return null;
  return (
    <p className={s.status}>
      <Led lit={isLive(p.id)} />
      <span>{p.status}</span>
    </p>
  );
}

function Chips({ items, label }: { items: string[]; label: string }) {
  return (
    <ul className={s.chips} aria-label={label}>
      {items.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  );
}

export default function SignalChain() {
  const { lang, t } = useLang();
  const lb = labels[lang];
  const root = useRef<HTMLDivElement>(null);
  useConsoleMotion(root, lang);

  const ticker = t.projects.find((p) => p.id === "ticker");
  const builds = t.projects.filter((p) => p.group === "build" && p.id !== "ticker");
  const clients = t.projects.filter((p) => p.group === "client");
  const mail = `mailto:${t.contact.email}`;

  return (
    <div ref={root} lang={lang} className={s.page}>
      <a href="#main" className={s.skip}>{lb.skip}</a>

      {/* Meter bridge */}
      <header className={s.bridge}>
        <div className={s.bridgeInner}>
          <Link href="/versions/" className={s.backLink}>
            <span aria-hidden="true" className={s.backArrow} />
            {t.ui.backToChooser}
          </Link>
          <nav aria-label={lb.sections} className={s.nav}>
            <a href="#srss">{t.ui.nav.flagship}</a>
            <a href="#work">{t.ui.nav.work}</a>
            <a href="#about">{t.ui.nav.about}</a>
            <a href="#experience">{t.ui.nav.experience}</a>
            <a href="#contact">{t.ui.nav.contact}</a>
          </nav>
          <div className={s.switchWrap}>
            <span aria-hidden="true" className={s.switchLegend}>EN</span>
            <LangToggle className={clsx(s.toggle, lang === "sk" && s.toggleSk)} />
            <span aria-hidden="true" className={s.switchLegend}>SK</span>
          </div>
        </div>
        <div className={s.masterBar} aria-hidden="true">
          <span className={s.masterTag}>PGM</span>
          <span className={s.hMeter}>
            <span className={s.hMeterFill} data-master-meter />
          </span>
        </div>
      </header>

      <main id="main">
        {/* HERO: master section */}
        <section className={s.hero} data-hero aria-labelledby="name">
          <div className={s.heroMain}>
            <h1 id="name" className={clsx(s.tape, s.nameTape)} data-name-tape>
              <span className={s.tapeText}>
                {t.hero.firstName} {t.hero.lastName}
              </span>
            </h1>
            <p className={s.role}>{t.hero.role}</p>
            <p className={s.tagline}>{t.hero.tagline}</p>
            <div className={s.heroMeta}>
              <p className={s.avail}>
                <Led lit />
                <span>{t.hero.availability}</span>
              </p>
              <p className={s.loc}>{t.hero.location}</p>
            </div>
            <div className={s.heroCtas}>
              <a href={mail} className={s.redBtn}>{t.contact.cta}</a>
              <a href="#work" className={s.keyBtn}>{t.ui.selectedWork}</a>
            </div>
          </div>

          <div className={s.masterSection}>
            <figure className={s.monitor}>
              <Screws />
              <div className={s.monitorHead} aria-hidden="true">
                <span>CH 00</span>
                <span className={s.recTag}><Led lit /> REC</span>
              </div>
              <div className={s.screen} data-screen>
                <img
                  src={asset("/assets/portrait-head-760.webp")}
                  srcSet={`${asset("/assets/portrait-head-380.webp")} 380w, ${asset("/assets/portrait-head-760.webp")} 760w`}
                  sizes="(min-width: 900px) 340px, 70vw"
                  width={760}
                  height={760}
                  alt={lb.portraitAlt}
                  className={s.portrait}
                />
              </div>
              <figcaption className={s.credit}>{t.ui.photoCredit}</figcaption>
            </figure>
            <div className={s.masterStrip} aria-hidden="true">
              <span className={s.masterPair}>
                <Meter level={0.82} />
                <Meter level={0.76} />
              </span>
              <span className={s.masterFader}>
                <Fader level={0.84} master />
              </span>
              <span className={s.masterLabel}>L R</span>
            </div>
          </div>
        </section>

        {/* CH 01: ŠRSŠ flagship */}
        <Channel id="srss" code="CH 01" idx={0} labelledBy="srss-title" className={s.flagship}>
          <Tape className={s.chTape}>{t.ui.nav.flagship}</Tape>
          <p className={s.silk}>{t.flagship.eyebrow}</p>
          <h2 id="srss-title" className={s.h2}>{t.flagship.title}</h2>
          <p className={s.orgLine}>
            <span>{t.flagship.org}</span>
            <span className={s.mono}>{t.flagship.role}, {t.flagship.period}</span>
          </p>
          <p className={s.lead}>{t.flagship.intro}</p>

          <div className={s.buses}>
            {t.flagship.parts.map((part, i) => (
              <article key={part.title} className={clsx(s.bus, s[`bus${i}`])}>
                <div className={s.busHead}>
                  <span className={s.busCode} aria-hidden="true">BUS {String.fromCharCode(65 + i)}</span>
                  <h3 className={s.h3}>{part.title}</h3>
                </div>
                {part.image ? (
                  <div className={s.bezel}>
                    <img
                      src={asset(part.image)}
                      width={1440}
                      height={900}
                      loading="lazy"
                      alt={`${lb.screenshotOf} ${part.link?.label ?? part.title}`}
                    />
                  </div>
                ) : null}
                <p className={s.busSummary}>{part.summary}</p>
                <ul className={s.points}>
                  {part.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
                {part.link ? (
                  <a href={part.link.href} className={s.keyBtn} target="_blank" rel="noopener noreferrer">
                    {part.link.label}
                  </a>
                ) : null}
              </article>
            ))}
            <div className={s.psu}>
              <span className={s.psuTag} aria-hidden="true">PSU</span>
              <p>{t.flagship.infrastructure}</p>
            </div>
          </div>

          <div className={s.specPlate}>
            <Screws />
            <dl className={s.facts}>
              {t.flagship.facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
            <Chips items={t.flagship.stack} label={t.ui.stack} />
          </div>
        </Channel>

        {/* CH 02: Ticker as signal flow */}
        {ticker ? (
          <Channel id="ticker" code="CH 02" idx={1} labelledBy="ticker-title" className={s.tickerCh}>
            <Tape className={s.chTape}>{ticker.kind}</Tape>
            <h2 id="ticker-title" className={s.h2}>{ticker.title}</h2>
            <p className={s.orgLine}>
              <span>{ticker.role}</span>
              <span className={s.mono}>{ticker.period}</span>
            </p>
            <p className={s.lead}>{ticker.summary}</p>
            <SignalFlow stages={lb.flow} title={lb.flowTitle} />
            <div className={s.tickerFoot}>
              <ul className={s.points}>
                {ticker.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              <div className={s.tickerSide}>
                <Status p={ticker} />
                <Chips items={ticker.stack} label={t.ui.stack} />
                <Links p={ticker} lb={{ live: t.ui.live }} />
              </div>
            </div>
          </Channel>
        ) : null}

        {/* Selected work: a bank of channel strips */}
        <section id="work" className={s.bank} aria-labelledby="work-title">
          <div className={s.bankHead}>
            <h2 id="work-title" className={s.h2}>{t.ui.selectedWork}</h2>
          </div>
          <div className={s.strips}>
            {builds.map((p, i) => (
              <article key={p.id} className={s.strip} data-strip aria-labelledby={`p-${p.id}`}>
                <div className={s.stripTop}>
                  <span className={s.chCode} aria-hidden="true">CH {pad(i + 3)}</span>
                  <Led className={s.railLed} />
                  <span className={s.stripKind}>{p.kind}</span>
                </div>
                <Tape as="h3" id={`p-${p.id}`} className={s.stripTape}>{p.title}</Tape>
                <div className={s.eq} aria-hidden="true">
                  <Knob angle={ANGLES[(i + 2) % 12]} label="HI" small />
                  <Knob angle={ANGLES[(i + 5) % 12]} label="MID" small />
                  <Knob angle={ANGLES[(i + 8) % 12]} label="LO" small />
                  <Knob angle={ANGLES[(i + 1) % 12]} label="PAN" small />
                </div>
                {p.image ? (
                  <div className={s.bezel}>
                    <img src={asset(p.image)} width={1440} height={900} loading="lazy" alt={`${lb.screenshotOf} ${p.title}`} />
                  </div>
                ) : null}
                <p className={s.stripSummary}>{p.summary}</p>
                <dl className={s.stripMeta}>
                  <div><dt>{t.ui.role}</dt><dd>{p.role}</dd></div>
                  <div><dt>{lb.period}</dt><dd>{p.period}</dd></div>
                </dl>
                <ul className={s.points}>
                  {p.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
                <Chips items={p.stack} label={t.ui.stack} />
                <div className={s.stripFoot}>
                  <span className={s.stripFader} aria-hidden="true">
                    <Fader level={LEVELS[(i + 4) % 12]} />
                    <Meter level={LEVELS[(i + 7) % 12]} />
                  </span>
                  <div className={s.stripFootInfo}>
                    <Status p={p} />
                    <Links p={p} lb={{ live: t.ui.live }} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Client websites: monitor outputs */}
        <Channel id="clients" code="OUT" idx={4} labelledBy="clients-title" className={s.outputs}>
          <h2 id="clients-title" className={s.h2}>{t.ui.clientWork}</h2>
          <div className={s.monitors}>
            {clients.map((p, i) => (
              <article key={p.id} className={s.outMon} aria-labelledby={`c-${p.id}`}>
                <div className={s.outBezel}>
                  <span className={s.outTag} aria-hidden="true">OUT {i + 1}</span>
                  {p.image ? (
                    <img src={asset(p.image)} width={1440} height={900} loading="lazy" alt={`${lb.screenshotOf} ${p.title}`} />
                  ) : null}
                </div>
                <div className={s.outInfo}>
                  <Tape as="h3" id={`c-${p.id}`} className={s.stripTape}>{p.title}</Tape>
                  <p className={s.outKind}>
                    <span>{p.kind}</span>
                    <span className={s.mono}>{p.period}</span>
                  </p>
                  <p>{p.summary}</p>
                  <ul className={s.points}>
                    {p.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                  <p className={s.outRole}><span className={s.dt}>{t.ui.role}</span> {p.role}</p>
                  <Chips items={p.stack} label={t.ui.stack} />
                  <div className={s.outFoot}>
                    <Status p={p} />
                    <Links p={p} lb={{ live: t.ui.live }} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </Channel>

        {/* About: bus assign */}
        <Channel id="about" code="BUS" idx={5} labelledBy="about-title" className={s.about}>
          <Tape className={s.chTape}>{t.ui.nav.about}</Tape>
          <div className={s.aboutGrid}>
            <div>
              <h2 id="about-title" className={s.h2}>{t.about.heading}</h2>
              {t.about.paragraphs.map((para) => (
                <p key={para} className={s.para}>{para}</p>
              ))}
            </div>
            <ul className={s.assign}>
              {t.about.disciplines.map((d, i) => (
                <li key={d.name}>
                  <span className={s.assignKey} aria-hidden="true">{i + 1}</span>
                  <span className={s.assignText}>
                    <strong>{d.name}</strong>
                    <span>{d.detail}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Channel>

        {/* Experience: cue list */}
        <Channel id="experience" code="CUE" idx={6} labelledBy="exp-title" className={s.experience}>
          <h2 id="exp-title" className={s.h2}>{t.ui.nav.experience}</h2>
          <ol className={s.cues}>
            {t.experience.map((e) => (
              <li key={e.role + e.org} className={s.cue}>
                <span className={s.cuePeriod}>{e.period}</span>
                <div className={s.cueBody}>
                  <h3 className={s.h3}>{e.role}</h3>
                  <p className={s.cueOrg}>{e.org}, {e.place}</p>
                  <ul className={s.points}>
                    {e.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </Channel>

        {/* Rack: education, awards, languages */}
        <section className={s.rackWrap} aria-labelledby="awards-title">
          <div className={s.rack}>
            <div className={s.rackUnit2}>
              <span className={s.ears} aria-hidden="true"><span /><span /></span>
              <div className={s.rackFace}>
                <h2 className={s.rackTitle}>{t.ui.education}</h2>
                <p className={s.rackMain}>{t.education.school}</p>
                <p>{t.education.field}, <span className={s.mono}>{t.education.period}</span></p>
                <p className={s.rackNote}>{t.education.note}</p>
              </div>
              <span className={s.ears} aria-hidden="true"><span /><span /></span>
            </div>

            <div className={s.rackUnit}>
              <span className={s.ears} aria-hidden="true"><span /><span /></span>
              <div className={clsx(s.rackFace, s.rackHeadFace)}>
                <h2 id="awards-title" className={s.rackHeading}>{t.ui.awards}</h2>
              </div>
              <span className={s.ears} aria-hidden="true"><span /><span /></span>
            </div>
            <ol className={s.awards}>
              {t.awards.map((a) => (
                <li key={a.title} className={s.rackUnit}>
                  <span className={s.ears} aria-hidden="true"><span /><span /></span>
                  <div className={s.rackFace}>
                    <span className={s.lcd}>{a.year}</span>
                    <span className={s.awardTitle}>{a.title}</span>
                    <span className={s.awardPlace}>{a.place}</span>
                  </div>
                  <span className={s.ears} aria-hidden="true"><span /><span /></span>
                </li>
              ))}
            </ol>

            <div className={s.rackUnit}>
              <span className={s.ears} aria-hidden="true"><span /><span /></span>
              <div className={clsx(s.rackFace, s.langFace)}>
                <h2 className={s.rackTitle}>{t.ui.languages}</h2>
                <ul className={s.langs}>
                  {t.languages.map((l) => (
                    <li key={l.name}>
                      <span>{l.name}</span>
                      <span className={s.lcd}>{l.level}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <span className={s.ears} aria-hidden="true"><span /><span /></span>
            </div>
          </div>
        </section>

        {/* Skills: patch bay */}
        <section className={s.patchWrap} aria-labelledby="skills-title">
          <h2 id="skills-title" className={s.h2}>{t.ui.skills}</h2>
          <div className={s.patchbay}>
            {t.skills.map((g, gi) => (
              <div key={g.group} className={s.patchRow}>
                <Tape as="h3" className={s.patchTape}>{g.group}</Tape>
                <ul className={s.jacks}>
                  {g.items.map((it, ii) => (
                    <li key={it} style={{ "--d": `${(gi * 3 + ii) % 7}` } as CSSProperties}>
                      <span className={s.jack} aria-hidden="true" />
                      <span className={s.jackLabel}>{it}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Beyond code: aux sends */}
        <Channel id="beyond" code="AUX" idx={8} labelledBy="beyond-title" className={s.beyond}>
          <h2 id="beyond-title" className={s.h2}>{t.beyondCode.heading}</h2>
          <p className={s.para}>{t.beyondCode.intro}</p>
          <ul className={s.auxes}>
            {t.beyondCode.items.map((it, i) => (
              <li key={it.title} className={s.aux}>
                <span className={s.auxHead}>
                  <Knob angle={ANGLES[(i + 4) % 12]} small />
                  <span className={s.auxNum} aria-hidden="true">AUX {i + 1}</span>
                </span>
                <h3 className={s.h3}>{it.title}</h3>
                <p>{it.text}</p>
              </li>
            ))}
          </ul>
        </Channel>

        {/* Contact: talkback */}
        <section id="contact" className={s.talkback} aria-labelledby="contact-title" data-strip>
          <Screws />
          <div className={s.talkInner}>
            <div>
              <h2 id="contact-title" className={s.talkTitle}>{t.contact.heading}</h2>
              <p className={s.para}>{t.contact.text}</p>
              <dl className={s.contactList}>
                <div><dt>{lb.email}</dt><dd><a href={mail}>{t.contact.email}</a></dd></div>
                <div><dt>{lb.github}</dt><dd><a href={t.contact.github} target="_blank" rel="noopener noreferrer">{t.contact.github.replace("https://", "")}</a></dd></div>
              </dl>
              <p className={s.loc}>{t.contact.location}</p>
            </div>
            <div className={s.talkControls}>
              <a href={mail} className={s.talkBtn}>
                <span aria-hidden="true" className={s.talkCap}>TB</span>
                <span>{t.contact.cta}</span>
              </a>
              <span className={s.talkMeter} aria-hidden="true">
                <Meter level={0.7} />
                <Meter level={0.62} />
              </span>
            </div>
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <Link href="/versions/" className={s.backLink}>
          <span aria-hidden="true" className={s.backArrow} />
          {t.ui.backToChooser}
        </Link>
        <span>{t.hero.name}</span>
      </footer>
    </div>
  );
}
