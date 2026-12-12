"use client";
import type { Content } from "@/content/types";
import { cx } from "./cls";
import type { Labels } from "./labels";
import { Glyph } from "./marks";
import { infoOf } from "./lookup";
import { LINE_COLOR, STATION_BY_ID, STRIP_COLS, STRIP_ORDER, stopsOf, type LineId } from "./network";

const COL = 18; // width of one line column, px
const BAR = 7;

/** First and last row each line touches, so its bar can run between its end stations. */
const SPAN: Record<LineId, [number, number]> = Object.fromEntries(
  STRIP_COLS.map((l) => {
    const rows = stopsOf(l).map((id) => STRIP_ORDER.indexOf(id));
    return [l, [Math.min(...rows), Math.max(...rows)] as [number, number]];
  }),
) as Record<LineId, [number, number]>;

/** Runs of neighbouring columns a station sits on; each run becomes one capsule. */
function runs(lines: LineId[]): [number, number][] {
  const cols = STRIP_COLS.map((l, i) => (lines.includes(l) ? i : -1)).filter((i) => i >= 0);
  const out: [number, number][] = [];
  for (const c of cols) {
    const last = out[out.length - 1];
    if (last && last[1] === c - 1) last[1] = c;
    else out.push([c, c]);
  }
  return out;
}

type Props = { t: Content; L: Labels; activeId: string | null; onOpen: (id: string) => void };

/** Vertical strip map, like the route diagram above a tram door: line bars on the left, stops listed beside them. */
export function StripMap({ t, L, activeId, onOpen }: Props) {
  return (
    <div className="v7-strip" role="group" aria-label={L.stripLabel}>
      <div className="v7-strip-head" aria-hidden="true">
        <div className="v7-strip-cols" style={{ width: COL * STRIP_COLS.length }}>
          {STRIP_COLS.map((l) => (
            <span key={l} className="v7-badge-sq v7-badge-sm" style={{ background: LINE_COLOR[l], width: COL - 2 }}>{l}</span>
          ))}
        </div>
      </div>
      <ul className="v7-strip-keys">
        {STRIP_COLS.map((l) => (
          <li key={l}>
            <span className="v7-badge-sq v7-badge-sm" style={{ background: LINE_COLOR[l] }} aria-hidden="true">{l}</span>
            <span>{L.lineNames[l]}</span>
          </li>
        ))}
      </ul>
      <ol className="v7-strip-list">
        {STRIP_ORDER.map((id, row) => {
          const st = STATION_BY_ID[id];
          const info = infoOf(t, id);
          const groups = runs(st.lines);
          return (
            <li key={id}>
              <button
                type="button"
                className={cx("v7-row", activeId === id && "v7-active")}
                data-station={id}
                onClick={() => onOpen(id)}
                aria-label={L.openStation(info.title, info.status)}
                aria-expanded={activeId === id}
              >
                <span className="v7-row-bars" style={{ width: COL * STRIP_COLS.length }} aria-hidden="true">
                  {STRIP_COLS.map((l, ci) => {
                    const [a, b] = SPAN[l];
                    if (row < a || row > b) return null;
                    return (
                      <span
                        key={l}
                        className={cx("v7-bar", row === a && "v7-bar-top", row === b && "v7-bar-end")}
                        style={{ left: ci * COL + (COL - BAR) / 2, width: BAR, background: LINE_COLOR[l] }}
                      />
                    );
                  })}
                  {groups.map(([c0, c1]) => {
                    const n = c1 - c0 + 1;
                    const w = n * COL - 4;
                    return (
                      <span key={c0} className="v7-row-glyph" style={{ left: c0 * COL + 2 - 3, width: w + 6 }}>
                        <Glyph code={info.code} w={w} h={13} pad={3} />
                      </span>
                    );
                  })}
                </span>
                <span className="v7-row-text">
                  <span className="v7-row-title">{info.title}</span>
                  <span className="v7-row-meta">{info.status && !info.kind.toLowerCase().includes(info.status.split(/[ ;(]/)[0].toLowerCase()) ? `${info.kind}, ${info.status}` : info.kind}</span>
                  {st.lines.length > 1 && (
                    <span className="v7-row-also">
                      {st.lines.map((l) => (
                        <span key={l} className="v7-badge-sq v7-badge-sm" style={{ background: LINE_COLOR[l] }}>{l}</span>
                      ))}
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <ul className="v7-strip-status" aria-hidden="true">
        {(["live", "oss", "pilot", "dev", "concept", "none"] as const).map((c) => (
          <li key={c}>
            <Glyph code={c} w={22} h={11} pad={2} />
            <span>{L.status[c]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
