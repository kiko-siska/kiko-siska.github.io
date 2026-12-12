"use client";
import type { Content } from "@/content/types";
import { asset } from "@/lib/asset";
import { cx } from "./cls";
import type { Labels } from "./labels";
import { DISCIPLINE_INDEX, LINE_COLOR, LINE_ORDER, type LineId } from "./network";

type Props = { t: Content; L: Labels };

/** About: the network's introduction, with the five lines as its key. */
export function About({ t, L }: Props) {
  return (
    <section className="v7-sec v7-about" id="about" aria-labelledby="v7-about-h">
      <div className="v7-about-main">
        <h2 id="v7-about-h" className="v7-h2">{t.about.heading}</h2>
        <div className="v7-prose">
          {t.about.paragraphs.map((p) => <p key={p}>{p}</p>)}
        </div>
        <p className="v7-about-where">
          <strong>{t.hero.location}</strong>
          <span>{t.hero.availability}</span>
        </p>
      </div>
      <figure className="v7-portrait">
        <img
          src={asset("/assets/portrait-head-760.webp")}
          srcSet={`${asset("/assets/portrait-head-380.webp")} 380w, ${asset("/assets/portrait-head-760.webp")} 760w`}
          sizes="(min-width: 1041px) 22vw, 60vw"
          width={760}
          height={760}
          alt={L.portraitAlt}
          loading="lazy"
        />
        <figcaption>{t.ui.photoCredit}</figcaption>
      </figure>
      <div className="v7-about-key">
        <h3 className="v7-h3">{L.disciplines}</h3>
        <ul className="v7-keylist">
          {LINE_ORDER.map((l) => {
            const d = t.about.disciplines[DISCIPLINE_INDEX[l]];
            return (
              <li key={l}>
                <span className="v7-badge-sq" style={{ background: LINE_COLOR[l] }} aria-hidden="true">{l}</span>
                <span className="v7-keylist-name">{d.name}</span>
                <span className="v7-keylist-detail">{d.detail}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** Experience as a line of its own. Oldest first, so the line runs toward today and the train follows the scroll. */
export function Experience({ t, L }: Props) {
  const roles = [...t.experience].reverse();
  return (
    <section className="v7-sec v7-exp" id="experience" aria-labelledby="v7-exp-h">
      <div className="v7-sec-head">
        <h2 id="v7-exp-h" className="v7-h2">{t.ui.nav.experience}</h2>
        <p className="v7-sec-note">{L.careerNote}</p>
      </div>
      <ol className="v7-tl">
        <li className="v7-tl-rail" aria-hidden="true">
          <span className="v7-tl-train" />
        </li>
        {roles.map((r, i) => (
          <li key={`${r.org}-${r.period}`} className={cx("v7-tl-stop", i === roles.length - 1 && "v7-tl-last")}>
            <span className="v7-tl-mark" aria-hidden="true" />
            <p className="v7-tl-when">{r.period}</p>
            <div className="v7-tl-what">
              <h3 className="v7-tl-role">{r.role}</h3>
              <p className="v7-tl-org">{r.org}, {r.place}</p>
              <ul className="v7-panel-list">{r.points.map((p) => <li key={p}>{p}</li>)}</ul>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Which line each skills group belongs to, by position in content.skills. Languages are shared by all lines. */
const SKILL_LINE: (LineId | null)[] = [null, "A", "A", "W", "A", "I", "H"];

/** Skills as a lines index: each group is a line, each skill a name plate on it. */
export function LinesIndex({ t, L }: Props) {
  return (
    <section className="v7-sec v7-index" id="skills" aria-labelledby="v7-skills-h">
      <div className="v7-sec-head">
        <h2 id="v7-skills-h" className="v7-h2">{L.skillsTitle}</h2>
        <p className="v7-sec-note">{t.ui.skills}</p>
      </div>
      <ul className="v7-index-list">
        {t.skills.map((g, i) => {
          const l = SKILL_LINE[i] ?? null;
          return (
            <li key={g.group} className="v7-index-row" style={{ ["--v7-row" as string]: l ? LINE_COLOR[l] : "var(--v7-ink)" }}>
              <h3 className="v7-index-name">
                <span className="v7-badge-sq" aria-hidden="true">{l ?? "•"}</span>
                {g.group}
              </h3>
              <ul className="v7-plates v7-plates-line">
                {g.items.map((x) => <li key={x}>{x}</li>)}
              </ul>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Education as a ticket, awards and languages as service notices. */
export function Notices({ t, L }: Props) {
  return (
    <section className="v7-sec v7-notices" id="notices" aria-labelledby="v7-notices-h">
      <h2 id="v7-notices-h" className="v7-h2">{L.notices}</h2>
      <div className="v7-notices-grid">
        <article className="v7-ticket" aria-label={t.ui.education}>
          <p className="v7-ticket-tag">{t.ui.education}</p>
          <h3 className="v7-ticket-school">{t.education.school}</h3>
          <p className="v7-ticket-field">{t.education.field}</p>
          <p className="v7-ticket-period">{t.education.period}</p>
          <p className="v7-ticket-note">{t.education.note}</p>
          <div className="v7-ticket-langs">
            <h4>{t.ui.languages}</h4>
            <ul>
              {t.languages.map((x) => (
                <li key={x.name}><span>{x.name}</span><strong>{x.level}</strong></li>
              ))}
            </ul>
          </div>
        </article>
        <div className="v7-board">
          <h3 className="v7-board-h">{t.ui.awards}</h3>
          <ul>
            {t.awards.map((a) => (
              <li key={a.title}>
                <span className="v7-board-year">{a.year}</span>
                <span className="v7-board-text">
                  <strong>{a.place}</strong>
                  <span>{a.title}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** Beyond code as local stops: a short branch of the Sound & community line. */
export function LocalStops({ t, L }: Props) {
  return (
    <section className="v7-sec v7-local" id="beyond" aria-labelledby="v7-local-h">
      <div className="v7-sec-head">
        <h2 id="v7-local-h" className="v7-h2">{t.beyondCode.heading}</h2>
        <p className="v7-sec-note">{t.beyondCode.intro}</p>
      </div>
      <ol className="v7-local-line" aria-label={L.localStops}>
        {t.beyondCode.items.map((it) => (
          <li key={it.title}>
            <span className="v7-local-mark" aria-hidden="true" />
            <h3 className="v7-h3">{it.title}</h3>
            <p>{it.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Contact as the terminus: all five lines run into the buffer stop. */
export function Terminus({ t, L }: Props) {
  return (
    <section className="v7-sec v7-term" id="contact" aria-labelledby="v7-term-h">
      <div className="v7-term-lines" aria-hidden="true">
        {LINE_ORDER.map((l) => <span key={l} style={{ background: LINE_COLOR[l] }} />)}
        <i className="v7-term-buffer" />
      </div>
      <div className="v7-term-body">
        <p className="v7-term-sign">{L.terminus}</p>
        <h2 id="v7-term-h" className="v7-h2">{t.contact.heading}</h2>
        <p className="v7-term-text">{t.contact.text}</p>
        <div className="v7-term-actions">
          <a className="v7-btn" href={`mailto:${t.contact.email}`}>{t.contact.cta}</a>
          <a className="v7-textlink" href={t.contact.github} target="_blank" rel="noreferrer">{L.github}</a>
        </div>
        <p className="v7-term-meta">{t.contact.email}<br />{t.contact.location}</p>
      </div>
    </section>
  );
}
