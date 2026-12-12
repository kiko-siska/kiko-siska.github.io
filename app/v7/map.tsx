"use client";
import { useState } from "react";
import type { Content } from "@/content/types";
import { cx } from "./cls";
import type { Labels } from "./labels";
import { MarkShape, Glyph } from "./marks";
import { infoOf } from "./lookup";
import {
  H, LINE_COLOR, LINE_ORDER, ROUTES, STATIONS, W, markOf, roundedPath, routePoints, type Label, type LineId, type StatusCode,
} from "./network";

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

/** CSS transform that anchors an overlay label (a = horizontal, v = vertical) on its x,y point. */
function anchor(l: Label): string {
  const tx = l.a === "s" ? "0" : l.a === "m" ? "-50%" : "-100%";
  const ty = l.v === "b" ? "0" : l.v === "m" ? "-50%" : "-100%";
  return `translate(${tx}, ${ty})`;
}

const USED_STATUSES: StatusCode[] = ["live", "oss", "pilot", "dev", "concept", "none"];

type Props = { t: Content; L: Labels; activeId: string | null; onOpen: (id: string) => void };

export function LineMap({ t, L, activeId, onOpen }: Props) {
  const [hl, setHl] = useState<LineId | null>(null);
  const [hot, setHot] = useState<string | null>(null);
  const hlProps = (l: LineId) => ({
    onPointerEnter: () => setHl(l),
    onPointerLeave: () => setHl(null),
    onFocus: () => setHl(l),
    onBlur: () => setHl(null),
  });

  return (
    <div className="v7-map" data-hl={hl ?? undefined} role="group" aria-label={L.mapLabel}>
      <div className="v7-map-box" style={{ aspectRatio: `${W} / ${H}` }}>
        <svg className="v7-svg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
          {LINE_ORDER.map((id) => {
            const d = roundedPath(routePoints(id));
            return (
              <g key={id} className={`v7-ln v7-ln-${id}`}>
                <path className="v7-line-path" data-line={id} d={d} pathLength={1} style={{ stroke: LINE_COLOR[id] }} />
                <path className="v7-line-hit" d={d} {...hlProps(id)} />
              </g>
            );
          })}
          {STATIONS.map((st) => {
            const m = markOf(st);
            const code = infoOf(t, st.id).code;
            const big = st.id === "srss";
            return (
              <g
                key={st.id}
                className={cx("v7-st", ...st.lines.map((l) => `v7-on-${l}`), hot === st.id && "v7-hot", activeId === st.id && "v7-active")}
                transform={`translate(${m.cx} ${m.cy})`}
              >
                {activeId === st.id && <circle className="v7-halo" r={big ? 46 : m.kind === "tick" ? 20 : 26} />}
                {m.kind === "ring" ? (
                  <g className={`v7-shape v7-s-${code}`}>
                    <circle className="v7-mk" r={12} />
                    {code === "live" && <circle className="v7-core" r={5} />}
                    {code === "oss" && <circle className="v7-core-open" r={5} />}
                    {code === "pilot" && <path className="v7-core" d="M-5 0 A5 5 0 0 1 5 0 Z" />}
                  </g>
                ) : (
                  <g transform={`rotate(${m.angle})`}>
                    {m.kind === "tick" ? (
                      <MarkShape x={-6.5} y={-11.5} w={13} h={23} rx={4} code={code} />
                    ) : (
                      <MarkShape
                        x={big ? -9 : -7}
                        y={-(m.half + (big ? 12 : 9))}
                        w={big ? 18 : 14}
                        h={2 * m.half + (big ? 24 : 18)}
                        rx={big ? 9 : 7}
                        code={code}
                      />
                    )}
                  </g>
                )}
              </g>
            );
          })}
          {LINE_ORDER.map((id) => {
            const [bx, by] = ROUTES[id].badge;
            return (
              <g key={id} className={cx("v7-badge", `v7-on-${id}`)} transform={`translate(${bx} ${by})`}>
                <rect x={-14} y={-14} width={28} height={28} rx={5} style={{ fill: LINE_COLOR[id] }} />
                <text y={1} textAnchor="middle" dominantBaseline="central">{id}</text>
              </g>
            );
          })}
          <g className="v7-train" aria-hidden="true">
            <rect x={-21} y={-9} width={42} height={18} rx={7} />
            <rect className="v7-train-win" x={-14} y={-5} width={8} height={7} rx={1.5} />
            <rect className="v7-train-win" x={-3} y={-5} width={8} height={7} rx={1.5} />
            <rect className="v7-train-win" x={8} y={-5} width={8} height={7} rx={1.5} />
          </g>
        </svg>

        {LINE_ORDER.map((id) => {
          const l = ROUTES[id].nameLabel;
          return (
            <span
              key={id}
              className={cx("v7-lab", "v7-linelab", `v7-on-${id}`)}
              style={{ left: pct(l.x, W), top: pct(l.y, H), transform: anchor(l) }}
              aria-hidden="true"
            >
              {L.lineNames[id]}
            </span>
          );
        })}

        {STATIONS.map((st) => {
          const info = infoOf(t, st.id);
          const m = markOf(st);
          const big = st.id === "srss";
          return (
            <span key={st.id} className={cx("v7-st-ui", ...st.lines.map((l) => `v7-on-${l}`))}>
              <span
                className={cx("v7-lab", "v7-stlab", big && "v7-lab-big", hot === st.id && "v7-hot", activeId === st.id && "v7-active", ...st.lines.map((l) => `v7-on-${l}`))}
                data-a={st.label.a}
                style={{ left: pct(st.label.x, W), top: pct(st.label.y, H), transform: anchor(st.label) }}
                onClick={() => onOpen(st.id)}
                onPointerEnter={() => setHot(st.id)}
                onPointerLeave={() => setHot(null)}
                aria-hidden="true"
              >
                <span className="v7-lab-name">{info.title}</span>
                {big && <span className="v7-lab-sub">{info.kind}</span>}
              </span>
              <button
                type="button"
                className="v7-hit"
                data-station={st.id}
                style={{ left: pct(m.cx, W), top: pct(m.cy, H), width: big ? 52 : 44, height: big ? 92 : 44 }}
                aria-label={L.openStation(info.title, info.status)}
                aria-expanded={activeId === st.id}
                onClick={() => onOpen(st.id)}
                onPointerEnter={() => setHot(st.id)}
                onPointerLeave={() => setHot(null)}
                onFocus={() => setHot(st.id)}
                onBlur={() => setHot(null)}
              />
            </span>
          );
        })}

        <div className="v7-legend">
          <p className="v7-legend-h">{L.key}</p>
          <ul className="v7-legend-lines">
            {LINE_ORDER.map((id) => (
              <li key={id}>
                <button type="button" className="v7-legend-line" {...hlProps(id)}>
                  <span className="v7-badge-sq" style={{ background: LINE_COLOR[id] }}>{id}</span>
                  <span>{L.lineNames[id]}</span>
                </button>
              </li>
            ))}
          </ul>
          <ul className="v7-legend-status">
            {USED_STATUSES.map((c) => (
              <li key={c}>
                <Glyph code={c} w={12} h={21} pad={2} />
                <span>{L.status[c]}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
