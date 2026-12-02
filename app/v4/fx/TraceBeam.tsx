"use client";
/**
 * Copper trace between two elements, with current running along it. Adapted from Magic UI
 * "animated-beam" (magicui.design/r/animated-beam): the ResizeObserver-driven path between two refs is
 * kept, but the curve became orthogonal PCB routing (horizontal, then vertical, then horizontal, with
 * via dots at the bends) and the Motion gradient became a CSS dash pulse in tie red, which the
 * stylesheet only animates under prefers-reduced-motion: no-preference.
 */
import { useEffect, useState, type RefObject } from "react";
import clsx from "clsx";
import { s } from "../cls";

type Side = "right" | "bottom" | "left" | "top";
type Props = {
  containerRef: RefObject<HTMLElement | null>;
  fromRef: RefObject<HTMLElement | null>;
  toRef: RefObject<HTMLElement | null>;
  fromSide?: Side;
  toSide?: Side;
  delay?: number;
  duration?: number;
  className?: string;
};

function anchor(r: DOMRect, c: DOMRect, side: Side) {
  const x = r.left - c.left;
  const y = r.top - c.top;
  if (side === "right") return [x + r.width, y + r.height / 2];
  if (side === "left") return [x, y + r.height / 2];
  if (side === "top") return [x + r.width / 2, y];
  return [x + r.width / 2, y + r.height];
}

export function TraceBeam({ containerRef, fromRef, toRef, fromSide = "right", toSide = "left", delay = 0, duration = 2.6, className }: Props) {
  const [d, setD] = useState<{ path: string; vias: number[][]; w: number; h: number } | null>(null);

  useEffect(() => {
    const update = () => {
      const c = containerRef.current?.getBoundingClientRect();
      const a = fromRef.current?.getBoundingClientRect();
      const b = toRef.current?.getBoundingClientRect();
      if (!c || !a || !b) return;
      const [x1, y1] = anchor(a, c, fromSide);
      const [x2, y2] = anchor(b, c, toSide);
      const horizontal = fromSide === "right" || fromSide === "left";
      let pts: number[][];
      if (horizontal) {
        const mx = Math.round((x1 + x2) / 2);
        pts = [[x1, y1], [mx, y1], [mx, y2], [x2, y2]];
      } else {
        const my = Math.round((y1 + y2) / 2);
        pts = [[x1, y1], [x1, my], [x2, my], [x2, y2]];
      }
      setD({
        path: pts.map((p, i) => `${i ? "L" : "M"}${p[0]},${p[1]}`).join(" "),
        vias: pts.slice(1, -1),
        w: c.width,
        h: c.height,
      });
    };
    const ro = new ResizeObserver(update);
    if (containerRef.current) ro.observe(containerRef.current);
    update();
    return () => ro.disconnect();
  }, [containerRef, fromRef, toRef, fromSide, toSide]);

  if (!d) return null;
  return (
    <svg className={clsx(s.beam, className)} width={d.w} height={d.h} viewBox={`0 0 ${d.w} ${d.h}`} aria-hidden="true">
      <path d={d.path} className={s.beamBase} />
      <path
        d={d.path}
        pathLength={1}
        className={s.beamPulse}
        style={{ animationDelay: `${delay}s`, animationDuration: `${duration}s` }}
      />
      {d.vias.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={3.2} className={s.beamVia} />
      ))}
    </svg>
  );
}
