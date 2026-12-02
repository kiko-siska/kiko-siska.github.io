"use client";
/**
 * Oscilloscope probe cursor with a live X/Y readout in millimetres.
 * Built on Magic UI "pointer" (magicui.design/r/pointer: a pointer layer that tracks the page and hides
 * the native cursor) and styled after the 21st.dev "Crosshair Scope Cursor" (felix-au, id 46019):
 * reticle with corner ticks that changes colour over interactive elements. Rewritten without Motion:
 * one rAF writes transform and textContent, nothing re-renders. Only mounts for fine pointers that hover.
 */
import { useEffect, useRef, useState } from "react";
import { s } from "../cls";

const MM_PER_PX = 25.4 / 96;
const FIG = String.fromCharCode(0x2007);

export function ProbeCursor() {
  const [enabled, setEnabled] = useState(false);
  const dot = useRef<HTMLDivElement>(null);
  const read = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const on = () => setEnabled(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const el = dot.current;
    const ro = read.current;
    const root = el?.closest<HTMLElement>("[data-v4-root]");
    if (!el || !ro || !root) return;
    root.dataset.probe = "on";
    let x = -100;
    let y = -100;
    let raf = 0;
    let dirty = false;
    const paint = () => {
      dirty = false;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      const mx = (x + window.scrollX) * MM_PER_PX;
      const my = (y + window.scrollY) * MM_PER_PX;
      ro.textContent = `X ${mx.toFixed(1).padStart(6, FIG)}  Y ${my.toFixed(1).padStart(7, FIG)} mm`;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      el.dataset.show = "1";
      const hot = (e.target as HTMLElement | null)?.closest?.("a, button, [role=button], summary, label");
      el.dataset.hot = hot ? "1" : "0";
      if (!dirty) {
        dirty = true;
        raf = requestAnimationFrame(paint);
      }
    };
    const out = () => (el.dataset.show = "0");
    const down = () => (el.dataset.down = "1");
    const up = () => (el.dataset.down = "0");
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", out);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    return () => {
      cancelAnimationFrame(raf);
      delete root.dataset.probe;
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", out);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div ref={dot} className={s.probe} aria-hidden="true" data-show="0">
      <svg width="64" height="64" viewBox="-32 -32 64 64" className={s.probeSvg}>
        <circle r="9" className={s.probeRing} />
        <path d="M-30 0 H-13 M13 0 H30 M0 -30 V-13 M0 13 V30" className={s.probeLine} />
        <path d="M-22 -16 V-22 H-16 M16 -22 H22 V-16 M22 16 V22 H16 M-16 22 H-22 V16" className={s.probeTick} />
        <circle r="1.6" className={s.probeTip} />
      </svg>
      <span ref={read} className={s.probeRead} />
    </div>
  );
}
