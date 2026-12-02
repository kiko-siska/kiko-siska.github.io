"use client";
import Link from "next/link";
import { useRef } from "react";
import { LangToggle } from "@/components/LangToggle";
import type { Content, Project } from "@/content";
import { asset } from "@/lib/asset";
import { useLang } from "@/lib/lang";
import { getLabels, roman, type Labels } from "./labels";
import { useMonographMotion } from "./motion";
import { useHead } from "./store";
import { s } from "./cls";

export default function MonographPage() {
  const { lang, t } = useLang();
  const L = getLabels(lang);
  const progress = useRef<HTMLSpanElement>(null);
  const folio = useRef<HTMLSpanElement>(null);
  return (
    <>
      <a href="#text" className={s.skip}>{L.skip}</a>
      <RunningHead t={t} progress={progress} folio={folio} />
      {/* Keyed by language: SplitText rewrites the DOM, so a language change remounts the whole book. */}
      <Book key={lang} t={t} L={L} progress={progress} folio={folio} />
    </>
  );
}

function RunningHead({ t, progress, folio }: { t: Content; progress: React.RefObject<HTMLSpanElement | null>; folio: React.RefObject<HTMLSpanElement | null> }) {
  const head = useHead();
  return (
    <header className={s.head}>
      <div className={s.headInner}>
        <Link href="/" className={s.headBack}>{t.ui.backToChooser}</Link>
        <p className={s.headTitle} aria-live="polite">
          {head.numeral ? (
            <>
              <span className={s.headNumeral} key={head.numeral}>{head.numeral}</span>
              <span className={s.headChapter}>{head.title}</span>
            </>
          ) : (
            <span className={s.headChapter}>{t.hero.name}</span>
          )}
        </p>
        <p className={s.headRight}>
          <span ref={folio} className={s.folio} aria-hidden="true" />
          <LangToggle className={s.toggle} />
        </p>
      </div>
      <span className={s.progressTrack} aria-hidden="true">
        <span ref={progress} className={s.progress} />
      </span>
    </header>
  );
}

function Book({ t, L, progress, folio }: { t: Content; L: Labels; progress: React.RefObject<HTMLSpanElement | null>; folio: React.RefObject<HTMLSpanElement | null> }) {
  const scope = useRef<HTMLElement>(null);
  useMonographMotion(scope, progress, folio);

  const builds = t.projects.filter((p) => p.group === "build");
  const clients = t.projects.filter((p) => p.group === "client");
  // Figures are numbered through the whole book, like a printed monograph.
  let fig = 0;
  const nextFig = () => ++fig;

  return (
    <main ref={scope} id="text" className={s.book}>
      <Cover t={t} L={L} />
      <Contents t={t} L={L} builds={builds} />
      <Preface t={t} L={L} />
      <Flagship t={t} L={L} nextFig={nextFig} />
      {builds.map((p, i) => (
        <Chapter key={p.id} p={p} n={i + 2} t={t} L={L} nextFig={nextFig} />
      ))}
      <Plates t={t} L={L} clients={clients} />
      <BackMatter t={t} L={L} />
      <Colophon t={t} L={L} />
    </main>
  );
}

/* ---------- Cover ---------- */

function Cover({ t, L }: { t: Content; L: Labels }) {
  return (
    <section className={s.cover} data-cover aria-labelledby="v1-name">
      <figure className={s.coverFigure}>
        <div className={s.coverPhoto} data-cover-photo>
          <img
            src={asset("/assets/portrait-840.webp")}
            srcSet={`${asset("/assets/portrait-420.webp")} 420w, ${asset("/assets/portrait-840.webp")} 840w`}
            sizes="(min-width: 900px) 34vw, 100vw"
            width={840}
            height={2000}
            alt={L.portraitAlt.replace("{name}", t.hero.name)}
            fetchPriority="high"
          />
        </div>
        <figcaption className={s.credit}>{t.ui.photoCredit}</figcaption>
      </figure>

      <div className={s.coverText}>
        <p className={s.masthead}>
          <span>{L.edition}</span>
          <span>{t.hero.location}</span>
        </p>
        <h1 id="v1-name" className={s.name}>
          <span className={s.nameFirst} data-typeset="0">{t.hero.firstName}</span>
          <span className={s.nameLast} data-typeset="1">{t.hero.lastName}</span>
        </h1>
        <p className={s.role}>{t.hero.role}</p>
        <p className={s.dek} data-typeset="2">{t.hero.tagline}</p>
        <p className={s.availability}>
          <span className={s.availMark} aria-hidden="true" />
          {t.hero.availability}
        </p>
      </div>
    </section>
  );
}

/* ---------- Contents ---------- */

function Contents({ t, L, builds }: { t: Content; L: Labels; builds: Project[] }) {
  const entries = [
    { n: "", title: L.preface, kind: t.about.heading, href: "#preface" },
    { n: "I", title: t.flagship.org, kind: t.flagship.eyebrow, href: "#chapter-1" },
    ...builds.map((p, i) => ({ n: roman(i + 2), title: p.title, kind: p.kind, href: `#chapter-${i + 2}` })),
    { n: "", title: L.plates, kind: t.ui.clientWork, href: "#plates" },
    { n: "", title: L.backMatter, kind: t.ui.nav.experience, href: "#back" },
    { n: "", title: L.colophon, kind: t.ui.nav.contact, href: "#colophon" },
  ];
  return (
    <nav className={s.contents} aria-labelledby="v1-contents">
      <h2 id="v1-contents" className={s.contentsTitle}>{L.contents}</h2>
      <ol className={s.toc}>
        {entries.map((e) => (
          <li key={e.href}>
            <a href={e.href} className={s.tocLink}>
              <span className={s.tocNum}>{e.n}</span>
              <span className={s.tocTitle}>{e.title}</span>
              <span className={s.tocLeader} aria-hidden="true" />
              <span className={s.tocKind}>{e.kind}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* ---------- Preface ---------- */

function Preface({ t, L }: { t: Content; L: Labels }) {
  return (
    <section id="preface" className={s.preface} aria-labelledby="v1-preface">
      <div className={s.margin}>
        <p className={s.kicker}>{L.preface}</p>
      </div>
      <div className={s.main}>
        <h2 id="v1-preface" className={s.h2} data-typeset>{t.about.heading}</h2>
        <div className={s.prose}>
          {t.about.paragraphs.map((p, i) => (
            <p key={i} className={i === 0 && !/^.['’]/.test(p) ? s.dropcap : undefined}>{p}</p>
          ))}
        </div>
      </div>
      <aside className={s.side} aria-label={t.ui.skills}>
        <dl className={s.disciplines}>
          {t.about.disciplines.map((d) => (
            <div key={d.name}>
              <dt>{d.name}</dt>
              <dd>{d.detail}</dd>
            </div>
          ))}
        </dl>
      </aside>
    </section>
  );
}

/* ---------- Chapter One: ŠRSŠ ---------- */

function Flagship({ t, L, nextFig }: { t: Content; L: Labels; nextFig: () => number }) {
  const f = t.flagship;
  return (
    <article id="chapter-1" className={s.flagship} data-chapter="I" data-title={f.org} aria-labelledby="v1-ch1">
      <header className={s.opener}>
        <p className={s.openerLabel}>
          {L.chapter} <span className={s.numeralSmall}>I</span>
          <span className={s.openerEyebrow}>{f.eyebrow}</span>
        </p>
        <div className={s.openerRow}>
          <span className={s.bigNumeral} data-numeral aria-hidden="true">I</span>
          <h2 id="v1-ch1" className={s.openerTitle} data-typeset>{f.title}</h2>
        </div>
        <span className={s.rule} data-rule aria-hidden="true" />
        <dl className={s.openerMeta}>
          <div><dt>{t.ui.nav.flagship}</dt><dd>{f.org}</dd></div>
          <div><dt>{t.ui.role}</dt><dd>{f.role}</dd></div>
          <div><dt>{L.period}</dt><dd>{f.period}</dd></div>
        </dl>
      </header>

      <div className={s.spread}>
        <div className={s.margin} />
        <div className={s.main}>
          <p className={`${s.lead} ${s.dropcap}`}>{f.intro}</p>
        </div>
        <aside className={s.side} aria-label={f.org}>
          <dl className={s.facts}>
            {f.facts.map((x) => (
              <div key={x.label}>
                <dt>{x.label}</dt>
                <dd>{x.value}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>

      {f.parts.map((part, i) => {
        const n = part.image ? nextFig() : 0;
        return (
          <section key={part.title} className={`${s.part} ${i % 2 ? s.partAlt : ""}`} aria-labelledby={`v1-part-${i}`}>
            <div className={s.partText}>
              <p className={s.kicker}>
                {L.part} {i + 1}
              </p>
              <h3 id={`v1-part-${i}`} className={s.h3} data-typeset>{part.title}</h3>
              <p className={s.partSummary}>{part.summary}</p>
              <ol className={s.points}>
                {part.points.map((pt) => <li key={pt}>{pt}</li>)}
              </ol>
              {part.link && (
                <p className={s.linkLine}>
                  <a href={part.link.href} className={s.inlineLink} target="_blank" rel="noopener noreferrer">{part.link.label}</a>
                </p>
              )}
            </div>
            {part.image && (
              <figure className={s.partFigure}>
                <div className={s.plateFrame} data-wipe={i % 2 ? "right" : "left"}>
                  <img src={asset(part.image)} width={1440} height={900} loading="lazy" alt={`${L.screenshotOf} ${part.link?.label ?? part.title}`} />
                </div>
                <figcaption className={s.caption}>
                  <span className={s.figNo}>{L.fig} {n}</span> {part.title}{part.link ? `, ${part.link.label}` : ""}
                </figcaption>
              </figure>
            )}
          </section>
        );
      })}

      <div className={s.spread}>
        <div className={s.margin} />
        <div className={s.main}>
          <aside className={s.note} aria-label={L.infraNote}>
            <p className={s.noteLabel}>{L.infraNote}</p>
            <p>{f.infrastructure}</p>
          </aside>
          <p className={s.stackLine}>
            <span className={s.stackLabel}>{t.ui.stack}</span>
            <span className={s.stackItems}>{f.stack.join(", ")}</span>
          </p>
        </div>
      </div>
    </article>
  );
}

/* ---------- Chapters II and on: selected work ---------- */

function Chapter({ p, n, t, L, nextFig }: { p: Project; n: number; t: Content; L: Labels; nextFig: () => number }) {
  const num = roman(n);
  const [quote, ...rest] = p.highlights;
  const withQuote = p.highlights.length > 1;
  const list = withQuote ? rest : p.highlights;
  const figN = p.image ? nextFig() : 0;
  const notes: { k: string; v: React.ReactNode }[] = [
    { k: t.ui.role, v: p.role },
    { k: t.ui.stack, v: p.stack.join(", ") },
  ];
  if (p.status || p.note) notes.push({ k: t.ui.status, v: [p.status, p.note].filter(Boolean).join("; ") });
  if (p.links.length)
    notes.push({
      k: L.links,
      v: p.links.map((l, i) => (
        <span key={l.href}>
          {i > 0 && ", "}
          <a href={l.href} className={s.inlineLink} target="_blank" rel="noopener noreferrer">{l.label}</a>
        </span>
      )),
    });

  return (
    <article id={`chapter-${n}`} className={s.chapter} data-chapter={num} data-title={p.title} aria-labelledby={`v1-ch${n}`}>
      {n === 2 && <p className={s.sectionLabel}>{t.ui.selectedWork}</p>}
      <div className={s.chapterGrid}>
        <div className={s.chapterMargin}>
          <span className={s.chapterNumeral} data-numeral aria-hidden="true">{num}</span>
          <p className={s.chapterKind}>
            <span className={s.srOnly}>{L.chapter} {num}. </span>
            {p.kind}
          </p>
          <p className={s.chapterPeriod}>{p.period}</p>
        </div>
        <div className={s.main}>
          <h3 id={`v1-ch${n}`} className={s.chapterTitle} data-typeset>{p.title}</h3>
          <p className={`${s.body} ${s.dropcap}`}>{p.summary}</p>
          {list.length > 0 && (
            <ul className={s.highlights}>
              {list.map((h) => <li key={h}>{h}</li>)}
            </ul>
          )}
          <ol className={s.footnotes}>
            {notes.map((x, i) => (
              <li key={x.k}>
                <span className={s.fnMark}>{i + 1}</span>
                <span className={s.fnKey}>{x.k}.</span> {x.v}
              </li>
            ))}
          </ol>
        </div>
        {withQuote && (
          <div className={s.side}>
            <blockquote className={s.pullquote}>
              <p data-ink>{quote}</p>
            </blockquote>
          </div>
        )}
      </div>
      {p.image && (
        <figure className={s.chapterFigure}>
          <div className={s.plateFrame} data-wipe>
            <img src={asset(p.image)} width={1440} height={900} loading="lazy" alt={`${L.screenshotOf} ${p.title}`} />
          </div>
          <figcaption className={s.caption}>
            <span className={s.figNo}>{L.fig} {figN}</span> {p.title}
            {p.note ? `, ${p.note}` : ""}
          </figcaption>
        </figure>
      )}
    </article>
  );
}

/* ---------- Plates: client websites ---------- */

function Plates({ t, L, clients }: { t: Content; L: Labels; clients: Project[] }) {
  return (
    <section id="plates" className={s.plates} data-chapter="§" data-title={t.ui.clientWork} aria-labelledby="v1-plates">
      <header className={s.platesHead}>
        <p className={s.kicker}>{L.plates}</p>
        <h2 id="v1-plates" className={s.h2} data-typeset>{t.ui.clientWork}</h2>
      </header>
      <div className={s.plateGrid}>
        {clients.map((p, i) => (
          <figure key={p.id} className={s.plate}>
            <div className={s.plateFrame} data-wipe={i % 2 ? "right" : "left"}>
              {p.image && <img src={asset(p.image)} width={1440} height={900} loading="lazy" alt={`${L.screenshotOf} ${p.title}`} />}
            </div>
            <figcaption className={s.plateCaption}>
              <p className={s.plateNo}>
                {L.plate} {roman(i + 1)}
                {p.status && <span className={s.status}>{p.status}</span>}
              </p>
              <h3 className={s.plateTitle}>{p.title}</h3>
              <p className={s.plateKind}>{p.kind}, {p.period}</p>
              <p className={s.plateSummary}>{p.summary}</p>
              <ul className={s.plateHighlights}>
                {p.highlights.map((h) => <li key={h}>{h}</li>)}
              </ul>
              <p className={s.plateMeta}>
                <span><span className={s.fnKey}>{t.ui.role}.</span> {p.role}</span>
                <span><span className={s.fnKey}>{t.ui.stack}.</span> {p.stack.join(", ")}</span>
              </p>
              {p.links.map((l) => (
                <p key={l.href} className={s.linkLine}>
                  <a href={l.href} className={s.inlineLink} target="_blank" rel="noopener noreferrer">{l.label}</a>
                </p>
              ))}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

/* ---------- Back matter ---------- */

function BackMatter({ t, L }: { t: Content; L: Labels }) {
  return (
    <section id="back" className={s.back} data-chapter="¶" data-title={L.backMatter} aria-labelledby="v1-back">
      <header className={s.backHead}>
        <p className={s.kicker}>{L.backMatter}</p>
        <h2 id="v1-back" className={s.h2} data-typeset>{t.ui.nav.experience}</h2>
      </header>

      <ol className={s.cv}>
        {t.experience.map((e) => (
          <li key={e.role + e.org} className={s.cvRow}>
            <p className={s.cvPeriod}>{e.period}</p>
            <div>
              <h3 className={s.cvRole}>{e.role}</h3>
              <p className={s.cvOrg}>{e.org}, {e.place}</p>
            </div>
            <ul className={s.cvPoints}>
              {e.points.map((pt) => <li key={pt}>{pt}</li>)}
            </ul>
          </li>
        ))}
      </ol>

      <div className={s.backGrid}>
        <section aria-labelledby="v1-edu">
          <h3 id="v1-edu" className={s.h4}>{t.ui.education}</h3>
          <p className={s.eduSchool}>{t.education.school}</p>
          <p>{t.education.field}</p>
          <p className={s.muted}>{t.education.period}</p>
          <p className={s.muted}>{t.education.note}</p>
        </section>
        <section aria-labelledby="v1-awards">
          <h3 id="v1-awards" className={s.h4}>{t.ui.awards}</h3>
          <ol className={s.awards}>
            {t.awards.map((a) => (
              <li key={a.title}>
                <span className={s.awardYear}>{a.year}</span>
                <span>
                  <span className={s.awardTitle}>{a.title}</span>
                  <span className={s.muted}>{a.place}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className={s.index} aria-labelledby="v1-index">
        <p className={s.kicker}>{L.index}</p>
        <h3 id="v1-index" className={s.h4}>{t.ui.skills}</h3>
        <dl className={s.indexList}>
          {t.skills.map((g) => (
            <div key={g.group}>
              <dt>{g.group}</dt>
              <dd>{g.items.join(", ")}</dd>
            </div>
          ))}
          <div>
            <dt>{t.ui.languages}</dt>
            <dd>{t.languages.map((l) => `${l.name} (${l.level})`).join(", ")}</dd>
          </div>
        </dl>
      </section>

      <section className={s.afterword} aria-labelledby="v1-beyond">
        <h3 id="v1-beyond" className={s.h2} data-typeset>{t.beyondCode.heading}</h3>
        <p className={s.lead}>{t.beyondCode.intro}</p>
        <div className={s.afterwordItems}>
          {t.beyondCode.items.map((it) => (
            <p key={it.title}>
              <span className={s.runIn}>{it.title}.</span> {it.text}
            </p>
          ))}
        </div>
      </section>
    </section>
  );
}

/* ---------- Colophon: contact ---------- */

function Colophon({ t, L }: { t: Content; L: Labels }) {
  const c = t.contact;
  return (
    <footer id="colophon" className={s.colophon} data-chapter="❧" data-title={L.colophon} aria-labelledby="v1-contact">
      <figure className={s.backCover}>
        <div className={s.backCoverPhoto} data-wipe>
          <img
            src={asset("/assets/portrait-wide-1333.webp")}
            srcSet={`${asset("/assets/portrait-wide-667.webp")} 667w, ${asset("/assets/portrait-wide-1333.webp")} 1333w`}
            sizes="(min-width: 900px) 45vw, 100vw"
            width={1333}
            height={1150}
            loading="lazy"
            alt={L.portraitWideAlt.replace("{name}", t.hero.name)}
          />
        </div>
        <figcaption className={s.credit}>{t.ui.photoCredit}</figcaption>
      </figure>
      <div className={s.colophonText}>
        <p className={s.kicker}>{L.colophon}</p>
        <h2 id="v1-contact" className={s.contactHead} data-typeset>{c.heading}</h2>
        <p className={s.lead}>{c.text}</p>
        <p className={s.mailLine}>
          <a href={`mailto:${c.email}`} className={s.mail}>{c.email}</a>
        </p>
        <dl className={s.colophonMeta}>
          <div><dt>{L.email}</dt><dd><a href={`mailto:${c.email}`} className={s.inlineLink}>{c.cta}</a></dd></div>
          <div><dt>GitHub</dt><dd><a href={c.github} className={s.inlineLink} target="_blank" rel="noopener noreferrer">{c.github.replace("https://", "")}</a></dd></div>
          <div><dt>{L.place}</dt><dd>{c.location}</dd></div>
        </dl>
        <p className={s.end}>
          <span aria-hidden="true">❦</span> {L.end}
          <Link href="/" className={s.inlineLink}>{t.ui.backToChooser}</Link>
        </p>
      </div>
    </footer>
  );
}
