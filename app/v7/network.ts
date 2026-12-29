/**
 * The Line Map. Five lines (disciplines), nineteen stations (projects + the ŠRSŠ flagship).
 * Everything geometric lives here as plain data so tests can check it: every segment is 0/45/90
 * degrees and every station sits on each of its lines. Coordinates are in a 1400 x 680 canvas.
 *
 * Parallel lines are 11 units apart. Where lines share a corridor (A+W, W+I, H+S) the stations
 * carry a per-line offset so each line passes through its own lane of the interchange capsule.
 */
export type Pt = [number, number];
export type LineId = "A" | "W" | "H" | "I" | "S";
export type StatusCode = "live" | "oss" | "pilot" | "dev" | "concept" | "none";

export const W = 1400;
export const H = 680;
export const LANE = 11;
export const CORNER = 14;

/** Display order everywhere (legend, panel, strip columns use their own order). */
export const LINE_ORDER: LineId[] = ["A", "W", "H", "I", "S"];
/** Index of each line in content.about.disciplines, so names and details come from content. */
export const DISCIPLINE_INDEX: Record<LineId, number> = { A: 0, W: 1, H: 2, I: 3, S: 4 };

/** Print-ink colours. Every one passes 4.5:1 for white text and 3:1 against the paper. */
export const LINE_COLOR: Record<LineId, string> = {
  A: "#b83a17",
  W: "#1b5fa3",
  H: "#14785a",
  I: "#8a6a00",
  S: "#23282e",
};

export type Label = { x: number; y: number; a: "s" | "m" | "e"; v: "t" | "m" | "b" };
export type Station = {
  id: string;
  lines: LineId[];
  x: number;
  y: number;
  off?: Partial<Record<LineId, Pt>>;
  label: Label;
};

const S = (id: string, lines: LineId[], x: number, y: number, label: Label, off?: Station["off"]): Station => ({ id, lines, x, y, label, off });

export const STATIONS: Station[] = [
  S("ticker", ["A", "I"], 130, 140, { x: 148, y: 152, a: "s", v: "b" }),
  S("profesia-mcp", ["A"], 250, 140, { x: 250, y: 122, a: "m", v: "t" }),
  S("spevnik", ["W"], 170, 289, { x: 170, y: 306, a: "m", v: "b" }),
  S("autoskolago", ["W", "I"], 320, 294.5, { x: 330, y: 318, a: "e", v: "b" }, { W: [0, -5.5], I: [0, 5.5] }),
  S("whatsapp-bot", ["A", "W"], 480, 283.5, { x: 470, y: 262, a: "s", v: "t" }, { A: [0, -5.5], W: [0, 5.5] }),
  S("clothdyer", ["A", "W"], 590, 283.5, { x: 590, y: 306, a: "m", v: "b" }, { A: [0, -5.5], W: [0, 5.5] }),
  S("astropage", ["A", "W"], 700, 283.5, { x: 700, y: 262, a: "m", v: "t" }, { A: [0, -5.5], W: [0, 5.5] }),
  S("homelab", ["I"], 560, 420, { x: 560, y: 404, a: "m", v: "t" }),
  S("robocup", ["H"], 150, 470, { x: 150, y: 452, a: "m", v: "t" }),
  S("mixer-controller", ["H", "S"], 330, 545.5, { x: 330, y: 522, a: "m", v: "t" }, { H: [0, -5.5], S: [0, 5.5] }),
  S("bellsystem", ["H", "S"], 460, 545.5, { x: 460, y: 566, a: "m", v: "b" }, { H: [0, -5.5], S: [0, 5.5] }),
  S("srss", ["A", "W", "I", "H", "S"], 860, 300, { x: 890, y: 338, a: "s", v: "b" }, {
    A: [0, -22], W: [0, -11], I: [0, 0], H: [0, 11], S: [0, 22],
  }),
  S("alphaelectrical", ["W", "I"], 970, 294.5, { x: 970, y: 266, a: "m", v: "t" }, { W: [0, -5.5], I: [0, 5.5] }),
  S("jarofotos", ["W"], 1060, 289, { x: 1060, y: 306, a: "m", v: "b" }),
  S("stvorkolka", ["W"], 1150, 289, { x: 1150, y: 270, a: "m", v: "t" }),
  S("alpha-clay", ["W"], 1240, 385, { x: 1222, y: 385, a: "e", v: "m" }),
  S("titulkar", ["W"], 1240, 450, { x: 1222, y: 450, a: "e", v: "m" }),
  S("bag-id", ["W"], 1240, 515, { x: 1222, y: 515, a: "e", v: "m" }),
  S("aquarea", ["W"], 1240, 580, { x: 1222, y: 580, a: "e", v: "m" }),
];

export const STATION_BY_ID: Record<string, Station> = Object.fromEntries(STATIONS.map((st) => [st.id, st]));

export function pointAt(id: string, line: LineId): Pt {
  const st = STATION_BY_ID[id];
  const o = st.off?.[line] ?? [0, 0];
  return [st.x + o[0], st.y + o[1]];
}

/** x of the 45-degree diagonal x + y = c at height y (diagonals running down-left). */
const D = LANE * Math.SQRT2;
const C = 300 + 780; // the I line's diagonal into the interchange: x + y = 1080
const diagX = (extra: number, y: number): number => C + extra - y;

export type Node = string | Pt;
export type Route = { id: LineId; nodes: Node[]; badge: Pt; nameLabel: Label };

export const ROUTES: Record<LineId, Route> = {
  A: {
    id: "A",
    badge: [62, 140],
    nameLabel: { x: 62, y: 120, a: "m", v: "t" },
    nodes: [[62, 140], "ticker", "profesia-mcp", [300, 140], [438, 278], "whatsapp-bot", "clothdyer", "astropage", "srss"],
  },
  W: {
    id: "W",
    badge: [1240, 632],
    nameLabel: { x: 1222, y: 632, a: "e", v: "m" },
    nodes: [
      "spevnik", "autoskolago", "whatsapp-bot", "clothdyer", "astropage", "srss", "alphaelectrical", "jarofotos", "stvorkolka",
      [1190, 289], [1240, 339], "alpha-clay", "titulkar", "bag-id", "aquarea", [1240, 632],
    ],
  },
  H: {
    id: "H",
    badge: [100, 470],
    nameLabel: { x: 100, y: 490, a: "m", v: "b" },
    nodes: [[100, 470], "robocup", [190, 470], [260, 540], "mixer-controller", "bellsystem", [diagX(D, 540), 540], [diagX(D, 311), 311], "srss"],
  },
  I: {
    id: "I",
    badge: [130, 90],
    nameLabel: { x: 150, y: 90, a: "s", v: "m" },
    nodes: [
      [130, 90], "ticker", [130, 190], [240, 300], "autoskolago", [360, 300], [480, 420], "homelab", [660, 420], [780, 300],
      "srss", "alphaelectrical",
    ],
  },
  S: {
    id: "S",
    badge: [225, 606],
    nameLabel: { x: 225, y: 628, a: "m", v: "b" },
    nodes: [[225, 606], [280, 551], "mixer-controller", "bellsystem", [diagX(2 * D, 551), 551], [diagX(2 * D, 322), 322], "srss"],
  },
};

export function routePoints(line: LineId): Pt[] {
  return ROUTES[line].nodes.map((n) => (typeof n === "string" ? pointAt(n, line) : n));
}

/** Station ids a line serves, in travel order. */
export function stopsOf(line: LineId): string[] {
  return ROUTES[line].nodes.filter((n): n is string => typeof n === "string");
}

/** Line ids whose route serves a station (always equals STATION_BY_ID[id].lines, checked by tests). */
export function neighbours(line: LineId, id: string): { prev: string | null; next: string | null } {
  const stops = stopsOf(line);
  const i = stops.indexOf(id);
  return { prev: i > 0 ? stops[i - 1] : null, next: i >= 0 && i < stops.length - 1 ? stops[i + 1] : null };
}

/** SVG path with rounded corners (quadratic bends of at most `r`). */
export function roundedPath(pts: Pt[], r = CORNER): string {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1];
    const [x, y] = pts[i];
    const [nx, ny] = pts[i + 1];
    const l1 = Math.hypot(x - px, y - py);
    const l2 = Math.hypot(nx - x, ny - y);
    const k = Math.min(r, l1 / 2, l2 / 2);
    const ax = x - ((x - px) / l1) * k;
    const ay = y - ((y - py) / l1) * k;
    const bx = x + ((nx - x) / l2) * k;
    const by = y + ((ny - y) / l2) * k;
    d += ` L${+ax.toFixed(2)} ${+ay.toFixed(2)} Q${x} ${y} ${+bx.toFixed(2)} ${+by.toFixed(2)}`;
  }
  const last = pts[pts.length - 1];
  return `${d} L${last[0]} ${last[1]}`;
}

/** Unit direction of the route segment that contains a point (used to orient station marks). */
export function directionAt(line: LineId, p: Pt): Pt {
  const pts = routePoints(line);
  let best = { d: Infinity, dir: [1, 0] as Pt };
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[i + 1];
    const len = Math.hypot(bx - ax, by - ay);
    const ux = (bx - ax) / len;
    const uy = (by - ay) / len;
    const t = Math.max(0, Math.min(len, (p[0] - ax) * ux + (p[1] - ay) * uy));
    const d = Math.hypot(ax + ux * t - p[0], ay + uy * t - p[1]);
    if (d < best.d - 1e-6) best = { d, dir: [ux, uy] };
  }
  return best.dir;
}

/** Distance from a point to a polyline. */
export function distToPolyline(pts: Pt[], p: Pt): number {
  let m = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[i + 1];
    const len = Math.hypot(bx - ax, by - ay);
    const ux = (bx - ax) / len;
    const uy = (by - ay) / len;
    const t = Math.max(0, Math.min(len, (p[0] - ax) * ux + (p[1] - ay) * uy));
    m = Math.min(m, Math.hypot(ax + ux * t - p[0], ay + uy * t - p[1]));
  }
  return m;
}

export type Mark =
  | { kind: "tick"; cx: number; cy: number; angle: number }
  | { kind: "capsule"; cx: number; cy: number; angle: number; half: number }
  | { kind: "ring"; cx: number; cy: number };

/** Station symbol: tick (one line), capsule (lines side by side) or ring (lines crossing at one point). */
export function markOf(st: Station): Mark {
  const pts = st.lines.map((l) => pointAt(st.id, l));
  if (st.lines.length === 1) {
    const [dx, dy] = directionAt(st.lines[0], pts[0]);
    return { kind: "tick", cx: pts[0][0], cy: pts[0][1], angle: (Math.atan2(dy, dx) * 180) / Math.PI };
  }
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const span = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2;
  const cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  if (span < 0.5) return { kind: "ring", cx, cy };
  // The capsule's long axis is the lane axis, perpendicular to the route direction.
  const [dx, dy] = directionAt(st.lines[0], pts[0]);
  return { kind: "capsule", cx, cy, angle: (Math.atan2(dy, dx) * 180) / Math.PI, half: span / 2 };
}

/** Short status code, derived only from the English status string (looked up by id). */
export function statusCode(enStatus: string | undefined): StatusCode {
  if (!enStatus) return "none";
  const x = enStatus.toLowerCase();
  if (x.startsWith("live")) return "live";
  if (x.includes("pilot")) return "pilot";
  if (x.includes("in development")) return "dev";
  if (x.includes("concept")) return "concept";
  if (x.includes("open source")) return "oss";
  return "none";
}

/** Row order for the mobile strip map. */
export const STRIP_ORDER = [
  "ticker", "profesia-mcp", "spevnik", "autoskolago", "homelab", "whatsapp-bot", "clothdyer", "astropage", "robocup",
  "mixer-controller", "bellsystem", "srss", "alphaelectrical", "jarofotos", "stvorkolka", "alpha-clay", "titulkar", "bag-id", "aquarea",
];
/** Column order of the strip's vertical bars. */
export const STRIP_COLS: LineId[] = ["A", "W", "I", "H", "S"];
