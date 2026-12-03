"use client";
import clsx from "clsx";
import { useLang } from "@/lib/lang";
import { asset } from "@/lib/asset";
import type { Project } from "@/content/types";
import { labels } from "./labels";
import { Chips, Engrave, Jack, Led, Links, Status, isLive } from "./parts";
import { s } from "./cls";

export type Filter = "all" | "build" | "client";

/** Three-position switch used on the rack and in the project index. Real radios, so arrow keys work natively. */
export function FilterSwitch({ name, value, onChange }: { name: string; value: Filter; onChange: (f: Filter) => void }) {
  const { lang } = useLang();
  const lb = labels[lang];
  return (
    <fieldset className={s.switch}>
      <legend className={s.srOnly}>{lb.filterLegend}</legend>
      {(["all", "build", "client"] as const).map((f) => (
        <label key={f} className={clsx(s.switchPos, value === f && s.switchOn)}>
          <input type="radio" name={name} value={f} checked={value === f} onChange={() => onChange(f)} className={s.switchInput} />
          <Led lit={value === f} />
          <span>{lb.filters[f]}</span>
        </label>
      ))}
    </fieldset>
  );
}

const H2 = ({ children }: { children: React.ReactNode }) => (
  <h2 id="v6-dlg-title" className={s.dH2} tabIndex={-1}>
    {children}
  </h2>
);

function Flagship() {
  const { lang, t } = useLang();
  const lb = labels[lang];
  const f = t.flagship;
  return (
    <>
      <p className={s.dEyebrow}>{f.eyebrow}</p>
      <H2>{f.title}</H2>
      <p className={s.dMeta}>
        {f.org}
        <br />
        {f.role}, {f.period}
      </p>
      <p className={s.dLead}>{f.intro}</p>
      <dl className={s.facts}>
        {f.facts.map((x) => (
          <div key={x.label}>
            <dt>{x.label}</dt>
            <dd>{x.value}</dd>
          </div>
        ))}
      </dl>
      {f.parts.map((part) => (
        <section key={part.title} className={s.dBlock}>
          <h3 className={s.dH3}>{part.title}</h3>
          {part.image ? (
            <div className={s.bezel}>
              <img src={asset(part.image)} width={1440} height={900} loading="lazy" alt={`${lb.screenshotOf} ${part.link?.label ?? part.title}`} />
            </div>
          ) : null}
          <p>{part.summary}</p>
          <ul className={s.points}>
            {part.points.map((pt) => (
              <li key={pt}>{pt}</li>
            ))}
          </ul>
          {part.link ? (
            <a href={part.link.href} className={s.key} target="_blank" rel="noopener noreferrer">
              {part.link.label}
            </a>
          ) : null}
        </section>
      ))}
      <section className={s.dBlock}>
        <p className={s.psu}>{f.infrastructure}</p>
        <Chips items={f.stack} label={t.ui.stack} />
      </section>
    </>
  );
}

function ProjectRow({ p, onOpen }: { p: Project; onOpen: (r: string) => void }) {
  return (
    <li>
      <button type="button" className={s.indexRow} onClick={() => onOpen(`work/${p.id}`)}>
        <Jack />
        <span className={s.indexMain}>
          <span className={s.indexTitle}>{p.title}</span>
          <span className={s.indexSum}>{p.summary}</span>
        </span>
        <span className={s.indexKind}>
          <Led lit={isLive(p.id)} />
          {p.kind}
        </span>
      </button>
    </li>
  );
}

function WorkIndex({ filter, setFilter, onOpen }: { filter: Filter; setFilter: (f: Filter) => void; onOpen: (r: string) => void }) {
  const { lang, t } = useLang();
  const lb = labels[lang];
  const list = t.projects.filter((p) => filter === "all" || p.group === filter);
  return (
    <>
      <H2>{lb.allProjects}</H2>
      <FilterSwitch name="v6-filter-index" value={filter} onChange={setFilter} />
      <ul className={s.index}>
        {list.map((p) => (
          <ProjectRow key={p.id} p={p} onOpen={onOpen} />
        ))}
      </ul>
    </>
  );
}

function ProjectDetail({ id, onOpen }: { id: string; onOpen: (r: string) => void }) {
  const { lang, t } = useLang();
  const lb = labels[lang];
  const i = t.projects.findIndex((x) => x.id === id);
  const p = t.projects[i];
  if (!p) return null;
  const prev = t.projects[(i - 1 + t.projects.length) % t.projects.length];
  const next = t.projects[(i + 1) % t.projects.length];
  return (
    <>
      <p className={s.dEyebrow}>
        {p.kind}
        <span className={s.dCount} aria-hidden="true">
          {i + 1}/{t.projects.length}
        </span>
      </p>
      <H2>{p.title}</H2>
      <p className={s.dMeta}>
        {p.role}
        <br />
        {p.period}
      </p>
      <Status p={p} />
      {p.image ? (
        <div className={s.bezel}>
          <img src={asset(p.image)} width={1440} height={900} alt={`${lb.screenshotOf} ${p.title}`} />
        </div>
      ) : null}
      <p className={s.dLead}>{p.summary}</p>
      <ul className={s.points}>
        {p.highlights.map((h) => (
          <li key={h}>{h}</li>
        ))}
      </ul>
      <Chips items={p.stack} label={t.ui.stack} />
      <Links p={p} />
      <nav className={s.stepper} aria-label={lb.projects}>
        <button type="button" className={s.step} onClick={() => onOpen(`work/${prev.id}`)}>
          <Engrave>{lb.prev}</Engrave>
          <span>{prev.title}</span>
        </button>
        <button type="button" className={clsx(s.step, s.stepNext)} onClick={() => onOpen(`work/${next.id}`)}>
          <Engrave>{lb.next}</Engrave>
          <span>{next.title}</span>
        </button>
      </nav>
    </>
  );
}

function About() {
  const { t } = useLang();
  return (
    <>
      <H2>{t.about.heading}</H2>
      {t.about.paragraphs.map((x) => (
        <p key={x} className={s.dPara}>{x}</p>
      ))}
      <dl className={s.disc}>
        {t.about.disciplines.map((d) => (
          <div key={d.name}>
            <dt>{d.name}</dt>
            <dd>{d.detail}</dd>
          </div>
        ))}
      </dl>
      <section className={s.dBlock}>
        <h3 className={s.dH3}>{t.beyondCode.heading}</h3>
        <p>{t.beyondCode.intro}</p>
        <dl className={s.disc}>
          {t.beyondCode.items.map((d) => (
            <div key={d.title}>
              <dt>{d.title}</dt>
              <dd>{d.text}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}

function Experience() {
  const { t } = useLang();
  return (
    <>
      <H2>{t.ui.nav.experience}</H2>
      <ol className={s.timeline}>
        {t.experience.map((e) => (
          <li key={e.role + e.period}>
            <p className={s.tPeriod}>{e.period}</p>
            <h3 className={s.dH3}>{e.role}</h3>
            <p className={s.tOrg}>
              {e.org}, {e.place}
            </p>
            <ul className={s.points}>
              {e.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      <section className={s.dBlock}>
        <h3 className={s.dH3}>{t.ui.education}</h3>
        <p>
          {t.education.school}, {t.education.field}. {t.education.period}.
        </p>
        <p className={s.dSmall}>{t.education.note}</p>
      </section>
    </>
  );
}

function Skills() {
  const { lang, t } = useLang();
  const lb = labels[lang];
  return (
    <>
      <H2>{t.ui.skills}</H2>
      <div className={s.skillGroups}>
        {t.skills.map((g) => (
          <section key={g.group}>
            <h3 className={s.dH3}>{g.group}</h3>
            <Chips items={g.items} label={g.group} />
          </section>
        ))}
      </div>
      <section className={s.dBlock}>
        <h3 className={s.dH3}>{t.ui.languages}</h3>
        <dl className={s.facts}>
          {t.languages.map((l) => (
            <div key={l.name}>
              <dt>{l.name}</dt>
              <dd>{l.level}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className={s.dBlock}>
        <h3 className={s.dH3}>{lb.record}</h3>
        <ul className={s.awards}>
          {t.awards.map((a) => (
            <li key={a.title}>
              <span className={s.awardPlace}>{a.place}</span>
              <span>{a.title}</span>
              <span className={s.awardYear}>{a.year}</span>
            </li>
          ))}
        </ul>
        <p className={s.dSmall}>
          {t.education.school}, {t.education.field}. {t.education.period}.
        </p>
      </section>
    </>
  );
}

function Contact() {
  const { lang, t } = useLang();
  const lb = labels[lang];
  const c = t.contact;
  return (
    <>
      <H2>{c.heading}</H2>
      <p className={s.dLead}>{c.text}</p>
      <a className={s.bigMail} href={`mailto:${c.email}`}>
        {c.email}
      </a>
      <dl className={s.facts}>
        <div>
          <dt>{lb.github}</dt>
          <dd>
            <a href={c.github} target="_blank" rel="noopener noreferrer">
              {c.github.replace("https://", "")}
            </a>
          </dd>
        </div>
        <div>
          <dt>{lb.location}</dt>
          <dd>{c.location}</dd>
        </div>
      </dl>
      <p className={s.status}>
        <Led lit />
        <span>{t.hero.availability}</span>
      </p>
    </>
  );
}

export function Detail({ route, filter, setFilter, onOpen }: { route: string; filter: Filter; setFilter: (f: Filter) => void; onOpen: (r: string) => void }) {
  if (route.startsWith("work/")) return <ProjectDetail id={route.slice(5)} onOpen={onOpen} />;
  switch (route) {
    case "srss": return <Flagship />;
    case "work": return <WorkIndex filter={filter} setFilter={setFilter} onOpen={onOpen} />;
    case "about": return <About />;
    case "experience": return <Experience />;
    case "skills": return <Skills />;
    case "contact": return <Contact />;
    default: return null;
  }
}
