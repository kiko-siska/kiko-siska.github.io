/**
 * The board model for v4 "Bring-up". Units are millimetres on a 180 x 110 mm board, y pointing down
 * (like KiCad). Both the 2D fallback (canvas) and the WebGL scene read from here, so the board looks the
 * same in both. Chip markings are short, language-independent part codes, not copy.
 */
export const BOARD = { w: 180, h: 110 };

export type Pkg = "qfp" | "qfn" | "soic" | "tssop";
export type Chip = {
  /** project id from content, or "srss" for the flagship */
  id: string;
  ref: string;
  mark: string;
  x: number;
  y: number;
  w: number;
  h: number;
  pkg: Pkg;
  /** polyline from J1 (power in) to the chip's first pin, in mm */
  net: [number, number][];
};

const J1: [number, number] = [12, 40];

export const CHIPS: Chip[] = [
  { id: "srss", ref: "U1", mark: "ŠRSŠ", x: 100, y: 58, w: 26, h: 26, pkg: "qfp", net: [J1, [30, 40], [30, 58], [87, 58]] },
  { id: "ticker", ref: "U2", mark: "TICKER :24", x: 118, y: 22, w: 18, h: 18, pkg: "qfn", net: [J1, [24, 40], [24, 36], [84, 36], [84, 22], [109, 22]] },
  { id: "autoskolago", ref: "U8", mark: "AUTOŠKOLAGO", x: 60, y: 48, w: 15, h: 10, pkg: "tssop", net: [J1, [26, 40], [26, 48], [52.5, 48]] },
  { id: "whatsapp-bot", ref: "U10", mark: "WA-BOT", x: 140, y: 37, w: 15, h: 9, pkg: "tssop", net: [J1, [24, 40], [24, 36], [120, 36], [120, 37], [132.5, 37]] },
  { id: "mixer-controller", ref: "U5", mark: "MIX-CTRL", x: 130, y: 92, w: 20, h: 12, pkg: "soic", net: [J1, [30, 40], [30, 76], [112, 76], [112, 92], [120, 92]] },
  { id: "robocup", ref: "U6", mark: "ROBOCUP", x: 165, y: 92, w: 12, h: 12, pkg: "qfn", net: [J1, [30, 40], [30, 76], [150, 76], [150, 92], [159, 92]] },
  { id: "profesia-mcp", ref: "U4", mark: "PROFESIA-MCP", x: 40, y: 20, w: 17, h: 8, pkg: "tssop", net: [J1, [18, 40], [18, 20], [31.5, 20]] },
  { id: "homelab", ref: "U9", mark: "HOMELAB", x: 160, y: 22, w: 16, h: 12, pkg: "qfn", net: [J1, [24, 40], [24, 36], [84, 36], [84, 8], [140, 8], [140, 22], [152, 22]] },
  { id: "clothdyer", ref: "U3", mark: "CLOTHDYER", x: 150, y: 58, w: 15, h: 10, pkg: "soic", net: [J1, [30, 40], [30, 76], [136, 76], [136, 58], [142.5, 58]] },
  { id: "astropage", ref: "U7", mark: "ASTROPAGE", x: 70, y: 18, w: 14, h: 14, pkg: "qfp", net: [J1, [22, 40], [22, 32], [58, 32], [58, 18], [63, 18]] },
  { id: "bellsystem", ref: "U11", mark: "BELL-CTRL", x: 48, y: 64, w: 16, h: 10, pkg: "soic", net: [J1, [30, 40], [30, 64], [40, 64]] },
  { id: "spevnik", ref: "U12", mark: "SPEVNÍK", x: 167, y: 46, w: 15, h: 9, pkg: "tssop", net: [J1, [30, 40], [30, 76], [167, 76], [167, 52]] },
];

/** The camera module carrying the portrait. */
export const CAM = { ref: "CAM1", x: 95, y: 93, w: 16, h: 16, net: [J1, [30, 40], [30, 76], [78, 76], [78, 93], [87, 93]] as [number, number][] };
export const PWR_LED = { ref: "D1", x: 17, y: 31 };
export const HOLES: [number, number][] = [[5, 5], [175, 5], [5, 105], [175, 105]];
export const FIDUCIALS: [number, number][] = [[14, 8], [166, 102], [12, 96]];
export const TPS: { ref: string; x: number; y: number }[] = [
  { ref: "TP1", x: 34, y: 40 },
  { ref: "TP2", x: 88, y: 36 },
  { ref: "TP3", x: 104, y: 76 },
  { ref: "TP4", x: 145, y: 8 },
];

/** status LED position for a chip, top-right of its body */
export const ledOf = (c: { x: number; y: number; w: number; h: number }) => ({ x: c.x + c.w / 2 + 2.6, y: c.y - c.h / 2 - 0.6 });

/** gull-wing leads / QFN pads around a package, in mm, relative to chip centre */
export function pinsOf(c: Chip): { x: number; y: number; w: number; h: number }[] {
  const out: { x: number; y: number; w: number; h: number }[] = [];
  const pitch = c.pkg === "qfp" ? 1.6 : c.pkg === "qfn" ? 1.5 : c.pkg === "soic" ? 1.9 : 1.3;
  const qfn = c.pkg === "qfn";
  const len = qfn ? 0.9 : 2.0;
  const wid = qfn ? 0.7 : 0.55;
  // gull-wings stick out of the body; QFN pads only peek past it
  const off = qfn ? 0.15 : len / 2;
  const edge = (span: number) => {
    const n = Math.max(2, Math.floor((span - 2) / pitch));
    const start = -((n - 1) * pitch) / 2;
    return Array.from({ length: n }, (_, i) => start + i * pitch);
  };
  for (const px of edge(c.w)) {
    out.push({ x: px, y: -c.h / 2 - off, w: wid, h: len });
    out.push({ x: px, y: c.h / 2 + off, w: wid, h: len });
  }
  if (c.pkg === "qfp" || qfn) {
    for (const py of edge(c.h)) {
      out.push({ x: -c.w / 2 - off, y: py, w: len, h: wid });
      out.push({ x: c.w / 2 + off, y: py, w: len, h: wid });
    }
  }
  return out;
}

export const netLength = (net: [number, number][]) =>
  net.reduce((acc, p, i) => (i ? acc + Math.hypot(p[0] - net[i - 1][0], p[1] - net[i - 1][1]) : 0), 0);

/** point at distance d along a polyline */
export function along(net: [number, number][], d: number): [number, number] {
  let left = d;
  for (let i = 1; i < net.length; i++) {
    const [ax, ay] = net[i - 1];
    const [bx, by] = net[i];
    const seg = Math.hypot(bx - ax, by - ay);
    if (left <= seg) {
      const k = seg ? left / seg : 0;
      return [ax + (bx - ax) * k, ay + (by - ay) * k];
    }
    left -= seg;
  }
  return net[net.length - 1];
}

export const COLORS = {
  mask: "#EDEEE9",
  copper: "#DADCD3",
  ink: "#16171A",
  gold: "#C9A04A",
  goldHi: "#E8CD84",
  red: "#A51D26",
  fr4: "#CDBF92",
  epoxy: "#202125",
  hole: "#2B2C2F",
};

type DrawOpts = { chips: boolean; mono: string; display: string };

/** Draw the whole board top layer at s pixels per mm. */
export function drawBoard(ctx: CanvasRenderingContext2D, s: number, o: DrawOpts) {
  const C = COLORS;
  const W = BOARD.w * s;
  const H = BOARD.h * s;
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  // mask with the faintest sheen
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#F1F2ED");
  g.addColorStop(1, "#E8E9E3");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // copper pour hatch under the mask, bottom-right quadrant (ground plane)
  ctx.strokeStyle = "rgba(160,162,150,0.10)";
  ctx.lineWidth = 0.25 * s;
  for (let x = 110; x < 230; x += 2.2) {
    ctx.beginPath();
    ctx.moveTo((x - 60) * s, 110 * s);
    ctx.lineTo(x * s, 50 * s);
    ctx.stroke();
  }

  // traces (copper under mask reads slightly darker)
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const nets = [...CHIPS.map((c) => c.net), CAM.net];
  for (const net of nets) {
    ctx.strokeStyle = C.copper;
    ctx.lineWidth = 1.15 * s;
    ctx.beginPath();
    net.forEach(([x, y], i) => (i ? ctx.lineTo(x * s, y * s) : ctx.moveTo(x * s, y * s)));
    ctx.stroke();
  }
  // a few signal traces between chips, thinner
  const sig: [number, number][][] = [
    [[113, 50], [124, 50], [124, 31]],
    [[113, 66], [128, 66], [128, 58], [142.5, 58]],
    [[87, 66], [70, 66], [70, 53]],
    [[160, 28], [160, 40], [150, 40], [150, 53]],
    [[47, 24], [47, 30], [63, 30], [63, 25]],
  ];
  for (const t of sig) {
    ctx.strokeStyle = C.copper;
    ctx.lineWidth = 0.5 * s;
    ctx.beginPath();
    t.forEach(([x, y], i) => (i ? ctx.lineTo(x * s, y * s) : ctx.moveTo(x * s, y * s)));
    ctx.stroke();
  }

  // vias at net corners
  const vias = new Set<string>();
  for (const net of nets) net.slice(1, -1).forEach(([x, y]) => vias.add(`${x},${y}`));
  for (const v of vias) {
    const [x, y] = v.split(",").map(Number);
    ctx.fillStyle = C.gold;
    ctx.beginPath();
    ctx.arc(x * s, y * s, 0.95 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.hole;
    ctx.beginPath();
    ctx.arc(x * s, y * s, 0.42 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  // mounting holes
  for (const [x, y] of HOLES) {
    ctx.fillStyle = C.gold;
    ctx.beginPath();
    ctx.arc(x * s, y * s, 3.1 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#3a3b3e";
    ctx.beginPath();
    ctx.arc(x * s, y * s, 1.65 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 0.18 * s;
    ctx.beginPath();
    ctx.arc(x * s, y * s, 4.1 * s, 0, Math.PI * 2);
    ctx.stroke();
  }
  // fiducials: bare gold dot inside a mask opening
  for (const [x, y] of FIDUCIALS) {
    ctx.fillStyle = "#e3e1d6";
    ctx.beginPath();
    ctx.arc(x * s, y * s, 1.6 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.gold;
    ctx.beginPath();
    ctx.arc(x * s, y * s, 0.75 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  // silkscreen
  ctx.strokeStyle = C.ink;
  ctx.fillStyle = C.ink;
  ctx.lineWidth = 0.2 * s;
  ctx.strokeRect(1.6 * s, 1.6 * s, (BOARD.w - 3.2) * s, (BOARD.h - 3.2) * s);
  const mono = (mm: number, weight = 500) => `${weight} ${mm * s}px ${o.mono}`;
  ctx.textBaseline = "alphabetic";

  const all = [...CHIPS, { ref: CAM.ref, x: CAM.x, y: CAM.y, w: CAM.w, h: CAM.h, pkg: "qfn" as Pkg }];
  for (const c of all) {
    const m = c.pkg === "qfn" ? 1.4 : 3.2;
    const x0 = (c.x - c.w / 2 - m) * s;
    const y0 = (c.y - c.h / 2 - m) * s;
    const w = (c.w + 2 * m) * s;
    const h = (c.h + 2 * m) * s;
    // corner-bracket courtyard
    const k = Math.min(w, h) * 0.18;
    ctx.beginPath();
    for (const [cx, cy, dx, dy] of [[x0, y0, 1, 1], [x0 + w, y0, -1, 1], [x0, y0 + h, 1, -1], [x0 + w, y0 + h, -1, -1]] as const) {
      ctx.moveTo(cx + dx * k, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + dy * k);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x0 - 1.2 * s, y0 - 1.2 * s, 0.6 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = mono(2.3, 600);
    ctx.fillText(c.ref, x0, y0 - 1.1 * s - 0.4 * s + (c.y < 14 ? h + 4.6 * s : 0));
    // status LED footprint
    const l = ledOf(c);
    ctx.strokeRect((l.x - 1.2) * s, (l.y - 0.8) * s, 2.4 * s, 1.6 * s);
  }

  // J1 USB-C, D1, test points
  ctx.font = mono(2.3, 600);
  ctx.fillText("J1", 2.4 * s, 31 * s);
  ctx.font = mono(1.6, 500);
  ctx.fillText("USB-C 5V", 2.4 * s, 50.6 * s);
  ctx.strokeRect((PWR_LED.x - 1.4) * s, (PWR_LED.y - 0.9) * s, 2.8 * s, 1.8 * s);
  ctx.font = mono(1.8, 600);
  ctx.fillText("D1 PWR", (PWR_LED.x - 1.6) * s, (PWR_LED.y - 2) * s);
  for (const tp of TPS) {
    ctx.fillStyle = C.gold;
    ctx.beginPath();
    ctx.arc(tp.x * s, tp.y * s, 0.9 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.ink;
    ctx.font = mono(1.5, 500);
    ctx.fillText(tp.ref, (tp.x + 1.5) * s, (tp.y - 1.1) * s);
  }

  // board marking, bottom right
  ctx.font = mono(2.2, 600);
  ctx.textAlign = "right";
  ctx.fillText("KŠ-01  REV 2026.12", 172 * s, 106.4 * s);
  ctx.font = mono(1.5, 400);
  ctx.fillText("BRING-UP / FR4 1.6MM / ENIG / WHITE MASK", 172 * s, 103 * s);
  ctx.textAlign = "left";

  // the board's DOM title sits bottom-left; give it a silkscreen frame mark
  ctx.lineWidth = 0.2 * s;
  ctx.beginPath();
  ctx.moveTo(4 * s, 70 * s);
  ctx.lineTo(4 * s, 66 * s);
  ctx.lineTo(8 * s, 66 * s);
  ctx.stroke();

  if (o.chips) drawChips(ctx, s, o);
  ctx.restore();
}

function drawChips(ctx: CanvasRenderingContext2D, s: number, o: DrawOpts) {
  const C = COLORS;
  for (const c of CHIPS) {
    for (const p of pinsOf(c)) {
      ctx.fillStyle = C.gold;
      ctx.fillRect((c.x + p.x - p.w / 2) * s, (c.y + p.y - p.h / 2) * s, p.w * s, p.h * s);
    }
    ctx.fillStyle = C.epoxy;
    ctx.fillRect((c.x - c.w / 2) * s, (c.y - c.h / 2) * s, c.w * s, c.h * s);
    ctx.fillStyle = "#3a3b40";
    ctx.beginPath();
    ctx.arc((c.x - c.w / 2 + 1.6) * s, (c.y - c.h / 2 + 1.6) * s, 0.55 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#B9BBC0";
    let size = Math.min(c.h * 0.26, 3.4);
    ctx.font = `600 ${size * s}px ${o.mono}`;
    while (ctx.measureText(c.mark).width > (c.w - 2) * s && size > 0.8) {
      size -= 0.1;
      ctx.font = `600 ${size * s}px ${o.mono}`;
    }
    ctx.textAlign = "center";
    ctx.fillText(c.mark, c.x * s, (c.y + size * 0.35) * s);
    ctx.textAlign = "left";
    const l = ledOf(c);
    ctx.fillStyle = C.red;
    ctx.fillRect((l.x - 0.9) * s, (l.y - 0.5) * s, 1.8 * s, 1.0 * s);
  }
  // J1 shell
  ctx.fillStyle = "#B8BBC1";
  ctx.fillRect(0, 35.5 * s, 9 * s, 9 * s);
  ctx.fillStyle = "#6b6e74";
  ctx.fillRect(0.6 * s, 38.2 * s, 2.2 * s, 3.6 * s);
  ctx.fillStyle = C.red;
  ctx.fillRect((PWR_LED.x - 0.9) * s, (PWR_LED.y - 0.5) * s, 1.8 * s, 1.0 * s);
}

/** Map board mm to scene units (1 unit = 10 mm, origin at board centre, y up). */
export const to3 = (x: number, y: number): [number, number] => [(x - BOARD.w / 2) / 10, -(y - BOARD.h / 2) / 10];
