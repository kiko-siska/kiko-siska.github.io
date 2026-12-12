import type { StatusCode } from "./network";

/**
 * One station symbol, drawn as an outlined white shape with a core that says what state it is in:
 * solid core = live, half core = pilot, hollow core = open source, dashed outline = in development,
 * thin grey outline = concept, empty = no status listed.
 */
export function MarkShape({ x, y, w, h, code, rx }: { x: number; y: number; w: number; h: number; code: StatusCode; rx?: number }) {
  const r = rx ?? Math.min(w, h) / 2;
  const inset = Math.min(3.4, Math.min(w, h) / 3.4);
  const cw = w - inset * 2;
  const ch = h - inset * 2;
  const vertical = h >= w;
  const core =
    code === "live" ? { x: x + inset, y: y + inset, w: cw, h: ch, cls: "v7-core" }
    : code === "pilot" ? (vertical
        ? { x: x + inset, y: y + inset, w: cw, h: ch / 2, cls: "v7-core" }
        : { x: x + inset, y: y + inset, w: cw / 2, h: ch, cls: "v7-core" })
    : code === "oss" ? { x: x + inset, y: y + inset, w: cw, h: ch, cls: "v7-core-open" }
    : null;
  return (
    <g className={`v7-shape v7-s-${code}`}>
      <rect className="v7-mk" x={x} y={y} width={w} height={h} rx={r} />
      {core && <rect className={core.cls} x={core.x} y={core.y} width={Math.max(core.w, 0.1)} height={Math.max(core.h, 0.1)} rx={Math.max(r - inset, 1)} />}
    </g>
  );
}

/** Small standalone glyph for legends and the strip map. */
export function Glyph({ code, w = 12, h = 22, pad = 3 }: { code: StatusCode; w?: number; h?: number; pad?: number }) {
  return (
    <svg className="v7-glyph" width={w + pad * 2} height={h + pad * 2} viewBox={`0 0 ${w + pad * 2} ${h + pad * 2}`} aria-hidden="true" focusable="false">
      <MarkShape x={pad} y={pad} w={w} h={h} code={code} />
    </svg>
  );
}
