"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useLang } from "@/lib/lang";
import { asset } from "@/lib/asset";
import { en } from "@/content/en";
import type { Project } from "@/content/types";
import { labels, statusCode, type Labels } from "./labels";
import { s } from "./cls";

/* ---------- small shared pieces ---------- */

function Chip({ id, L }: { id: string; L: Labels }) {
  const code = statusCode(en.projects.find((x) => x.id === id)?.status);
  if (!code) return null;
  return <span className={code === "live" ? `${s.chip} ${s.chipLive}` : s.chip}>{L.codes[code]}</span>;
}

function chipText(id: string, L: Labels): string | null {
  const code = statusCode(en.projects.find((x) => x.id === id)?.status);
  return code ? L.codes[code] : null;
}

function ExtLinks({ links }: { links: { label: string; href: string }[] }) {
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

/** The small list version of a work image (scripts/thumbs.mjs). */
const thumb = (src: string) => asset(src.replace("/work/", "/work/thumb/"));

/** A picture that opens at full size in a dialog. */
function Zoom({ src, alt, caption, L }: { src: string; alt: string; caption?: string; L: Labels }) {
  const dlg = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className={s.zoomBtn} aria-label={`${L.enlarge}: ${alt}`} onClick={() => dlg.current?.showModal()}>
        <img src={asset(src)} width={1440} height={900} alt={alt} />
      </button>
      <dialog ref={dlg} className={s.zoom} aria-label={alt} onClick={() => dlg.current?.close()}>
        <img src={asset(src)} width={1440} height={900} alt={alt} loading="lazy" />
        <p>
          <span>{caption ?? alt}</span>
          <button type="button">{L.close}</button>
        </p>
      </dialog>
    </>
  );
}

/** Large screenshot with its caption, and small ones to pick from. */
function Gallery({ shots, note, L }: { shots: { src: string; caption: string }[]; note?: string; L: Labels }) {
  const [i, setI] = useState(0);
  const cur = shots[i];
  return (
    <figure className={s.gallery}>
      <Zoom key={cur.src} src={cur.src} alt={cur.caption} L={L} />
      <figcaption aria-live="polite">{cur.caption}</figcaption>
      {shots.length > 1 && (
        <ul className={s.thumbs} aria-label={L.screenshots}>
          {shots.map((x, n) => (
            <li key={x.src}>
              <button type="button" aria-label={x.caption} aria-pressed={n === i} onClick={() => setI(n)}>
                <img src={thumb(x.src)} width={320} height={200} alt="" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {note && <p className={s.small}>{note}</p>}
    </figure>
  );
}

/* ---------- CH1: About, the programme that is on now ---------- */

export function AboutPanel({ go }: { go: (hash: string) => void }) {
  const { lang, t } = useLang();
  const L = labels[lang];
  return (
    <div className={s.about}>
      <figure className={s.portrait}>
        <img
          src={asset("/assets/portrait-840.webp")}
          srcSet={`${asset("/assets/portrait-420.webp")} 420w, ${asset("/assets/portrait-840.webp")} 840w`}
          sizes="(min-width: 900px) 26vw, 40vw"
          width={840}
          height={2000}
          alt={L.portraitAlt}
          fetchPriority="high"
        />
        <figcaption>{t.ui.photoCredit}</figcaption>
      </figure>
      <div className={s.aboutMain}>
        <p className={s.aboutLoc}>{t.hero.location}</p>
        <h1 className={s.name}>
          <span>{t.hero.firstName}</span> <span>{t.hero.lastName}</span>
        </h1>
        <p className={s.role}>{t.hero.role}</p>
        <p className={s.tagline}>{t.hero.tagline}</p>
        <p className={s.avail}>{t.hero.availability}</p>
        <div className={s.ctas}>
          <a className={s.btnRed} href={`mailto:${t.contact.email}`}>
            {t.contact.cta}
          </a>
          <a
            className={s.btnLine}
            href="#work"
            onClick={(e) => {
              e.preventDefault();
              go("work");
            }}
          >
            {L.seeWork}
          </a>
        </div>
        <dl className={s.disciplines}>
          {t.about.disciplines.map((d) => (
            <div key={d.name}>
              <dt>{d.name}</dt>
              <dd>{d.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className={s.aboutSide}>
        <h2 className={s.sideHead}>{t.about.heading}</h2>
        {t.about.paragraphs.map((p) => (
          <p key={p} className={s.sidePara}>
            {p}
          </p>
        ))}
      </div>
    </div>
  );
}

/* ---------- CH2: ŠRSŠ flagship, three systems as sub-tabs ---------- */

export function SrssPanel() {
  const { lang, t } = useLang();
  const L = labels[lang];
  const f = t.flagship;
  const [part, setPart] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const p = f.parts[part];

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let to = -1;
    if (e.key === "ArrowRight") to = (i + 1) % f.parts.length;
    if (e.key === "ArrowLeft") to = (i - 1 + f.parts.length) % f.parts.length;
    if (e.key === "Home") to = 0;
    if (e.key === "End") to = f.parts.length - 1;
    if (to < 0) return;
    e.preventDefault();
    setPart(to);
    tabs.current[to]?.focus();
  };

  return (
    <div className={s.srss}>
      <div className={s.srssMain}>
        <p className={s.kicker}>
          {f.org}, {f.role}, <span className={s.mono}>{f.period}</span>
        </p>
        <h2 className={s.h2}>{f.title}</h2>
        <p className={s.lede}>{f.intro}</p>

        <div className={s.parts}>
          <div role="tablist" aria-label={L.parts} className={s.partTabs}>
            {f.parts.map((x, i) => (
              <button
                key={x.title}
                ref={(n) => {
                  tabs.current[i] = n;
                }}
                type="button"
                role="tab"
                id={`v5-part-tab-${i}`}
                aria-selected={i === part}
                aria-controls="v5-part-panel"
                tabIndex={i === part ? 0 : -1}
                className={s.partTab}
                onClick={() => setPart(i)}
                onKeyDown={(e) => onKey(e, i)}
              >
                <span className={s.partNo}>{i + 1}</span>
                {x.title}
              </button>
            ))}
          </div>
          <div role="tabpanel" id="v5-part-panel" aria-labelledby={`v5-part-tab-${part}`} className={s.partBody} key={`${lang}-${part}`}>
            <p className={s.partSummary}>{p.summary}</p>
            <Gallery shots={p.shots} note={p.shots[0].src.endsWith("srss-web.webp") ? undefined : f.shotsNote} L={L} />
            <div className={s.partText}>
              <ul className={s.ticks}>
                {p.points.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
              {p.link && <ExtLinks links={[p.link]} />}
            </div>
          </div>
        </div>
      </div>

      <aside className={s.srssSide} aria-label={L.facts}>
        <h3 className={s.boxHead}>{L.facts}</h3>
        <dl className={s.facts}>
          {f.facts.map((x) => (
            <div key={x.label}>
              <dt>{x.label}</dt>
              <dd>{x.value}</dd>
            </div>
          ))}
        </dl>
        <h3 className={s.boxHead}>{t.ui.stack}</h3>
        <ul className={s.tags}>
          {f.stack.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <h3 className={s.boxHead}>{L.infrastructure}</h3>
        <p className={s.small}>{f.infrastructure}</p>
      </aside>
    </div>
  );
}

/* ---------- CH3 / CH4: the programme guide with a detail pane ---------- */

function Detail({ p, L, chNo, onClose, sheet }: { p: Project; L: Labels; chNo: number; onClose: () => void; sheet: boolean }) {
  const { t } = useLang();
  const head = useRef<HTMLHeadingElement>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (box.current) box.current.scrollTop = 0;
    if (sheet) head.current?.focus({ preventScroll: true });
  }, [p.id, sheet]);

  return (
    <div
      ref={box}
      className={s.detail}
      data-sheet={sheet || undefined}
      role={sheet ? "dialog" : "region"}
      aria-modal={sheet || undefined}
      tabIndex={sheet ? undefined : 0}
      aria-labelledby={`v5-detail-${p.id}`}
    >
      <div className={s.detailBar}>
        <button type="button" className={s.back} onClick={onClose}>
          {L.backToList}
        </button>
        <span className={s.mono}>
          {L.ch} {String(chNo).padStart(2, "0")}
        </span>
        <Chip id={p.id} L={L} />
      </div>
      {p.image && (
        <figure className={s.detailShot}>
          <Zoom key={p.image} src={p.image} alt={p.title} caption={p.imageCaption} L={L} />
          {p.imageCaption && <figcaption>{p.imageCaption}</figcaption>}
        </figure>
      )}
      <div className={s.detailBody}>
        <p className={s.detailKind}>
          {p.kind}, <span className={s.mono}>{p.period}</span>
        </p>
        <h3 id={`v5-detail-${p.id}`} ref={head} tabIndex={-1} className={s.detailTitle}>
          {p.title}
        </h3>
        {(p.note || (p.status && p.status.toLowerCase() !== chipText(p.id, L)?.toLowerCase())) && (
          <p className={s.statusLine}>{[p.status, p.note].filter(Boolean).join(", ")}</p>
        )}
        <p className={s.detailSummary}>{p.summary}</p>
        <ul className={s.ticks}>
          {p.highlights.map((h) => (
            <li key={h}>{h}</li>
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
        <ExtLinks links={p.links} />
      </div>
    </div>
  );
}

export function GuidePanel({
  group,
  chNo,
  pid,
  isMobile,
  go,
}: {
  group: "build" | "client";
  chNo: number;
  pid: string | null;
  isMobile: boolean;
  go: (hash: string) => void;
}) {
  const { lang, t } = useLang();
  const L = labels[lang];
  const slug = group === "client" ? "clients" : "work";
  const list = t.projects.filter((p) => p.group === group);
  const open = pid ? (list.find((p) => p.id === pid) ?? null) : null;
  const shown = open ?? (isMobile ? null : list[0]);
  const listRef = useRef<HTMLOListElement>(null);
  const lastOpen = useRef<string | null>(null);

  // Return focus to the row that opened the sheet once it closes.
  useEffect(() => {
    if (open) {
      lastOpen.current = open.id;
      return;
    }
    if (lastOpen.current && isMobile) {
      listRef.current?.querySelector<HTMLAnchorElement>(`[data-pid="${lastOpen.current}"]`)?.focus();
    }
    lastOpen.current = null;
  }, [open, isMobile]);

  const onListKey = (e: KeyboardEvent<HTMLOListElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const rows = Array.from(listRef.current?.querySelectorAll<HTMLAnchorElement>("a[data-pid]") ?? []);
    const i = rows.indexOf(document.activeElement as HTMLAnchorElement);
    if (i < 0) return;
    e.preventDefault();
    rows[(i + (e.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length]?.focus();
  };

  return (
    <div className={s.guide} data-group={group}>
      <div className={s.guideList} {...(isMobile && open ? { inert: true } : {})}>
        <h2 className={s.h2}>{group === "client" ? t.ui.clientWork : t.ui.selectedWork}</h2>
        <div className={s.epgHead} aria-hidden="true">
          <span />
          <span>{L.colTitle}</span>
          <span>{L.colWhen}</span>
        </div>
        <ol className={s.epg} ref={listRef} onKeyDown={onListKey}>
          {list.map((p) => (
            <li key={p.id}>
              <a
                href={`#${slug}/${p.id}`}
                data-pid={p.id}
                className={s.row}
                aria-current={shown?.id === p.id ? "true" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  go(`${slug}/${p.id}`);
                }}
              >
                {p.image && <img className={s.rowPic} src={thumb(p.image)} width={320} height={200} alt="" loading="lazy" />}
                <span className={s.rowWhen}>{p.period}</span>
                <span className={s.rowTitle}>{p.title}</span>
                <span className={s.rowKind}>{p.kind}</span>
                <span className={s.rowChip}>
                  <Chip id={p.id} L={L} />
                </span>
              </a>
            </li>
          ))}
        </ol>
      </div>
      {shown && <Detail p={shown} L={L} chNo={chNo} sheet={isMobile && !!open} onClose={() => go(slug)} />}
    </div>
  );
}

/* ---------- CH5: experience, education, awards ---------- */

export function ExperiencePanel() {
  const { t } = useLang();
  return (
    <div className={s.exp}>
      <div className={s.expMain}>
        <h2 className={s.h2}>{t.ui.nav.experience}</h2>
        <ol className={s.timeline}>
          {t.experience.map((e) => (
            <li key={e.role + e.org}>
              <p className={s.tlWhen}>{e.period}</p>
              <div>
                <h3 className={s.tlRole}>{e.role}</h3>
                <p className={s.tlOrg}>
                  {e.org}, {e.place}
                </p>
                <ul className={s.ticks}>
                  {e.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className={s.expSide}>
        <section className={s.box} aria-labelledby="v5-edu">
          <h3 id="v5-edu" className={s.boxHead}>
            {t.ui.education}
          </h3>
          <p className={s.eduSchool}>{t.education.school}</p>
          <p>{t.education.field}</p>
          <p className={s.mono}>{t.education.period}</p>
          <p className={s.small}>{t.education.note}</p>
        </section>
        <section className={s.box} aria-labelledby="v5-awards">
          <h3 id="v5-awards" className={s.boxHead}>
            {t.ui.awards}
          </h3>
          <ul className={s.awards}>
            {t.awards.map((a) => (
              <li key={a.title}>
                <span className={s.awardYear}>{a.year}</span>
                <span className={s.awardPlace}>{a.place}</span>
                <span className={s.awardTitle}>{a.title}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

/* ---------- CH6: skills, languages, beyond code ---------- */

export function SkillsPanel() {
  const { t } = useLang();
  return (
    <div className={s.skills}>
      <div className={s.skillsMain}>
        <h2 className={s.h2}>{t.ui.skills}</h2>
        <dl className={s.skillRows}>
          {t.skills.map((g) => (
            <div key={g.group}>
              <dt>{g.group}</dt>
              <dd>
                <ul className={s.tags}>
                  {g.items.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
          <div>
            <dt>{t.ui.languages}</dt>
            <dd>
              <ul className={s.tags}>
                {t.languages.map((l) => (
                  <li key={l.name}>
                    {l.name} <span className={s.mono}>{l.level}</span>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
      </div>
      <section className={s.beyond} aria-labelledby="v5-beyond">
        <h3 id="v5-beyond" className={s.h3}>
          {t.beyondCode.heading}
        </h3>
        <p className={s.small}>{t.beyondCode.intro}</p>
        <ul className={s.beyondList}>
          {t.beyondCode.items.map((it) => (
            <li key={it.title}>
              <h4>{it.title}</h4>
              <p>{it.text}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/* ---------- CH7: contact ---------- */

export function ContactPanel() {
  const { lang, t } = useLang();
  const L = labels[lang];
  return (
    <div className={s.contact}>
      <figure className={s.head}>
        <img
          src={asset("/assets/portrait-head-760.webp")}
          srcSet={`${asset("/assets/portrait-head-380.webp")} 380w, ${asset("/assets/portrait-head-760.webp")} 760w`}
          sizes="(min-width: 900px) 18vw, 40vw"
          width={760}
          height={760}
          alt={L.headAlt}
          loading="lazy"
        />
        <figcaption>{t.ui.photoCredit}</figcaption>
      </figure>
      <div className={s.contactMain}>
        <h2 className={s.contactTitle}>{t.contact.heading}</h2>
        <p className={s.contactText}>{t.contact.text}</p>
        <a className={s.mail} href={`mailto:${t.contact.email}`}>
          {t.contact.email}
        </a>
        <div className={s.ctas}>
          <a className={s.btnRed} href={`mailto:${t.contact.email}`}>
            {t.contact.cta}
          </a>
          <a className={s.btnLine} href={t.contact.github} target="_blank" rel="noreferrer">
            GitHub: {t.contact.github.replace("https://github.com/", "")}
          </a>
        </div>
        <p className={s.small}>
          {t.contact.location}. {t.hero.availability}
        </p>
      </div>
    </div>
  );
}
