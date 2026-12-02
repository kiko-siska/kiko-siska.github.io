"use client";
/**
 * The page's power net. A rail runs down the left gutter from J1 (the power connector at the top of the
 * page) and branches into every section. Hovering or focusing inside a section highlights its net back
 * to J1 and runs current along it. Same technique as TraceBeam (adapted from Magic UI animated-beam):
 * the path is measured from live DOM nodes with a ResizeObserver.
 */
import { useEffect, useRef, useState, type RefObject } from "react";
import { s } from "../cls";

type Node = { y: number; x: number };

export function NetRail({ containerRef }: { containerRef: RefObject<HTMLElement | null> }) {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [active, setActive] = useState(-1);
  const railX = 28;
  const top = 6;
  const last = useRef(-1);

  useEffect(() => {
    const host = containerRef.current;
    if (!host) return;
    const measure = () => {
      const c = host.getBoundingClientRect();
      const ns = Array.from(host.querySelectorAll<HTMLElement>("[data-net-node]")).map((el) => {
        const r = el.getBoundingClientRect();
        return { y: Math.round(r.top - c.top + r.height / 2), x: Math.round(r.left - c.left) };
      });
      setNodes(ns);
      setSize({ w: c.width, h: c.height });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    measure();
    const pick = (target: EventTarget | null) => {
      const sec = (target as HTMLElement | null)?.closest?.("[data-net]");
      const i = sec ? Number((sec as HTMLElement).dataset.net) : -1;
      if (i !== last.current) {
        last.current = i;
        setActive(i);
      }
    };
    const over = (e: Event) => pick(e.target);
    const leave = () => pick(null);
    host.addEventListener("pointerover", over);
    host.addEventListener("focusin", over);
    host.addEventListener("pointerleave", leave);
    return () => {
      ro.disconnect();
      host.removeEventListener("pointerover", over);
      host.removeEventListener("focusin", over);
      host.removeEventListener("pointerleave", leave);
    };
  }, [containerRef]);

  if (!nodes.length) return null;
  const end = nodes[nodes.length - 1].y;
  const branch = (n: Node) => `M${railX},${n.y} H${Math.max(railX + 8, n.x - 6)}`;
  const hot = active >= 0 && nodes[active] ? `M${railX},${top} V${nodes[active].y} H${Math.max(railX + 8, nodes[active].x - 6)}` : "";

  return (
    <svg className={s.rail} width={size.w} height={size.h} viewBox={`0 0 ${size.w} ${size.h}`} aria-hidden="true">
      <path d={`M${railX},${top} V${end}`} className={s.railBase} />
      <path d={`M${railX},${top} V${end}`} pathLength={1} className={s.railLive} />
      {nodes.map((n, i) => (
        <g key={i}>
          <path d={branch(n)} className={s.railBase} />
          <circle cx={railX} cy={n.y} r={3.4} className={s.railVia} />
        </g>
      ))}
      {hot && (
        <g key={active}>
          <path d={hot} className={s.railHot} />
          <path d={hot} pathLength={1} className={s.railPulse} />
        </g>
      )}
      <rect x={railX - 9} y={top - 6} width={18} height={12} className={s.railJ1} />
    </svg>
  );
}
