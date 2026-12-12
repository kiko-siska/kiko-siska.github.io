"use client";
import { useEffect, useRef } from "react";
import type { Content } from "@/content/types";
import { asset } from "@/lib/asset";
import { cx } from "./cls";
import type { Labels } from "./labels";
import { Glyph } from "./marks";
import { FLAGSHIP, infoOf } from "./lookup";
import { LINE_COLOR, LINE_ORDER, STATION_BY_ID, neighbours } from "./network";

type Props = { t: Content; L: Labels; id: string | null; onClose: () => void; onGo: (id: string) => void };

/** The station information board: a project's facts, plus where to ride next along each of its lines. */
export function StationPanel({ t, L, id, onClose, onGo }: Props) {
  const ref = useRef<HTMLElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!id) return;
    const el = ref.current;
    if (!returnTo.current && document.activeElement instanceof HTMLElement && document.activeElement !== document.body) {
      returnTo.current = document.activeElement;
    }
    el?.focus({ preventScroll: true });
    el?.scrollTo({ top: 0 });
  }, [id]);

  useEffect(() => {
    if (!id) {
      returnTo.current?.focus({ preventScroll: true });
      returnTo.current = null;
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const lock = window.matchMedia("(max-width: 1100px)").matches;
    if (lock) document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [id, onClose]);

  if (!id) return null;
  const st = STATION_BY_ID[id];
  const info = infoOf(t, id);
  const isFlag = id === FLAGSHIP;
  const p = isFlag ? null : t.projects.find((x) => x.id === id)!;
  const f = t.flagship;
  const names = st.lines.map((l) => L.lineNames[l]);

  return (
    <>
      <div className="v7-scrim" onClick={onClose} aria-hidden="true" />
      <aside ref={ref} className={cx("v7-panel", isFlag && "v7-panel-flag")} role="dialog" aria-modal="false" aria-labelledby="v7-panel-title" tabIndex={-1}>
        <div className="v7-panel-bands" aria-hidden="true">
          {st.lines.map((l) => <span key={l} style={{ background: LINE_COLOR[l] }} />)}
        </div>
        <div className="v7-panel-top">
          <span className="v7-panel-tag">{L.board}</span>
          <button type="button" className="v7-panel-close" onClick={onClose}>
            <span>{L.close}</span>
            <kbd aria-hidden="true">Esc</kbd>
          </button>
        </div>

        <div className="v7-panel-body">
          <ul className="v7-panel-lines" aria-label={L.linesHere}>
            {st.lines.map((l) => (
              <li key={l}>
                <span className="v7-badge-sq" style={{ background: LINE_COLOR[l] }} aria-hidden="true">{l}</span>
                <span>{L.lineNames[l]}</span>
              </li>
            ))}
          </ul>
          <h2 id="v7-panel-title" className="v7-panel-title">{info.title}</h2>
          {isFlag ? (
            <>
              <p className="v7-panel-lead">{f.title}</p>
              <p className="v7-panel-kind"><span>{f.org}</span><span className="v7-panel-period">{f.period}</span></p>
            </>
          ) : (
            <p className="v7-panel-kind"><span>{info.kind}</span><span className="v7-panel-period">{p!.period}</span></p>
          )}

          {!isFlag && (
          <dl className="v7-panel-meta">
            <div><dt>{t.ui.role}</dt><dd>{p!.role}</dd></div>
            {info.status && (
              <div className="v7-panel-status">
                <dt>{t.ui.status}</dt>
                <dd><Glyph code={info.code} w={10} h={17} pad={2} /><span>{info.status}{p?.note ? `, ${p.note}` : ""}</span></dd>
              </div>
            )}
          </dl>
          )}

          {!isFlag && p!.image && (
            <img className="v7-panel-img" src={asset(p!.image)} width={1440} height={900} alt={p!.title} loading="lazy" />
          )}

          {isFlag ? (
            <>
              <p className="v7-panel-text">{f.intro}</p>
              <ul className="v7-facts">
                {f.facts.map((x) => (
                  <li key={x.label}><span>{x.label}</span><strong>{x.value}</strong></li>
                ))}
              </ul>
              <h3 className="v7-panel-h">{L.parts}</h3>
              <ol className="v7-parts">
                {f.parts.map((part) => (
                  <li key={part.title}>
                    <h4>{part.title}</h4>
                    <p>{part.summary}</p>
                    {part.image && <img src={asset(part.image)} width={1440} height={900} alt={part.title} loading="lazy" />}
                    <ul className="v7-panel-list">{part.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
                    {part.link && <a className="v7-link" href={part.link.href} target="_blank" rel="noreferrer">{part.link.label}</a>}
                  </li>
                ))}
              </ol>
              <p className="v7-panel-text">{f.infrastructure}</p>
              <h3 className="v7-panel-h">{t.ui.stack}</h3>
              <ul className="v7-plates">{f.stack.map((x) => <li key={x}>{x}</li>)}</ul>
            </>
          ) : (
            <>
              <p className="v7-panel-text">{p!.summary}</p>
              <ul className="v7-panel-list">{p!.highlights.map((x) => <li key={x}>{x}</li>)}</ul>
              <h3 className="v7-panel-h">{t.ui.stack}</h3>
              <ul className="v7-plates">{p!.stack.map((x) => <li key={x}>{x}</li>)}</ul>
              {p!.links.length > 0 && (
                <ul className="v7-links">
                  {p!.links.map((l) => (
                    <li key={l.href}><a className="v7-link" href={l.href} target="_blank" rel="noreferrer">{l.label}</a></li>
                  ))}
                </ul>
              )}
            </>
          )}

          <nav className="v7-ride" aria-label={names.join(", ")}>
            {LINE_ORDER.filter((l) => st.lines.includes(l)).map((l) => {
              const { prev, next } = neighbours(l, id);
              return (
                <div key={l} className="v7-ride-row">
                  <span className="v7-badge-sq" style={{ background: LINE_COLOR[l] }} aria-hidden="true">{l}</span>
                  <span className="v7-ride-name">{L.lineNames[l]}</span>
                  <button type="button" disabled={!prev} onClick={() => prev && onGo(prev)} aria-label={prev ? `${L.prev}: ${infoOf(t, prev).title}` : L.prev}>
                    <span className="v7-ride-dir">{L.prev}</span>
                    <span className="v7-ride-to">{prev ? infoOf(t, prev).title : " "}</span>
                  </button>
                  <button type="button" disabled={!next} onClick={() => next && onGo(next)} aria-label={next ? `${L.next}: ${infoOf(t, next).title}` : L.next}>
                    <span className="v7-ride-dir">{L.next}</span>
                    <span className="v7-ride-to">{next ? infoOf(t, next).title : " "}</span>
                  </button>
                </div>
              );
            })}
          </nav>
        </div>
      </aside>
    </>
  );
}
