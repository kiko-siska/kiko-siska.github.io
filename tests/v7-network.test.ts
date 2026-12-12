import { describe, expect, it } from "vitest";
import { en } from "@/content/en";
import {
  CORNER, LINE_ORDER, ROUTES, STATIONS, STATION_BY_ID, STRIP_ORDER, distToPolyline, markOf, neighbours, routePoints, stopsOf,
} from "@/app/v7/network";

describe("v7 line map network", () => {
  it("has a station for every project and the flagship, and no extras", () => {
    const ids = [...en.projects.map((p) => p.id), "srss"].sort();
    expect(STATIONS.map((s) => s.id).sort()).toEqual(ids);
    expect([...STRIP_ORDER].sort()).toEqual(ids);
  });

  it("serves each station on exactly the lines it declares", () => {
    for (const st of STATIONS) {
      const served = LINE_ORDER.filter((l) => stopsOf(l).includes(st.id));
      expect(served.sort(), st.id).toEqual([...st.lines].sort());
    }
  });

  it("uses only 0, 45 and 90 degree segments", () => {
    for (const l of LINE_ORDER) {
      const pts = routePoints(l);
      for (let i = 0; i < pts.length - 1; i++) {
        const dx = Math.abs(pts[i + 1][0] - pts[i][0]);
        const dy = Math.abs(pts[i + 1][1] - pts[i][1]);
        const ok = dx < 0.01 || dy < 0.01 || Math.abs(dx - dy) < 0.01;
        expect(ok, `${l} segment ${i}: ${dx},${dy}`).toBe(true);
        expect(dx + dy, `${l} segment ${i} has length`).toBeGreaterThan(1);
      }
    }
  });

  it("puts every station on its lines, on a straight run away from corners", () => {
    for (const st of STATIONS) {
      for (const l of st.lines) {
        const pts = routePoints(l);
        const p = pts.find((_, i) => ROUTES[l].nodes[i] === st.id)!;
        expect(distToPolyline(pts, p), `${st.id} on ${l}`).toBeLessThan(0.01);
        // distance to the nearest free waypoint (a corner)
        ROUTES[l].nodes.forEach((n, i) => {
          if (typeof n === "string") return;
          const d = Math.hypot(pts[i][0] - p[0], pts[i][1] - p[1]);
          const isEnd = i === 0 || i === pts.length - 1;
          if (!isEnd) expect(d, `${st.id} too close to a corner on ${l}`).toBeGreaterThanOrEqual(CORNER * 2);
        });
      }
    }
  });

  it("walks prev/next along each line", () => {
    expect(neighbours("W", "srss")).toEqual({ prev: "astropage", next: "alphaelectrical" });
    expect(neighbours("S", "mixer-controller").prev).toBeNull();
    expect(neighbours("H", "srss").next).toBeNull();
  });

  it("draws interchange capsules only where lanes are side by side", () => {
    expect(markOf(STATION_BY_ID["srss"]).kind).toBe("capsule");
    expect(markOf(STATION_BY_ID["ticker"]).kind).toBe("ring");
    expect(markOf(STATION_BY_ID["homelab"]).kind).toBe("tick");
  });
});
