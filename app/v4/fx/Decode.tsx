"use client";
/**
 * Silkscreen decode. Adapted from Magic UI "hyper-text" (magicui.design/r/hyper-text): same idea of
 * letters resolving left to right out of random glyphs, rewritten without Motion so it can live next to
 * GSAP: one rAF loop writes textContent directly (no React re-render per frame), the real string is
 * always in the accessibility tree, and under reduced motion the text simply stays put.
 */
import { createElement, useEffect, useRef, type ElementType } from "react";
import { s } from "../cls";

const GLYPHS = "0123456789ABCDEFHJKLMNPRSTUVXZ#+/-".split("");

type Props = {
  text: string;
  as?: ElementType;
  className?: string;
  id?: string;
  /** "load" runs once on mount, "view" once when scrolled into view */
  start?: "load" | "view";
  delay?: number;
  duration?: number;
  hover?: boolean;
};

export function Decode({ text, as = "span", className, id, start = "view", delay = 0, duration = 900, hover = true }: Props) {
  const out = useRef<HTMLSpanElement>(null);
  const host = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = out.current;
    const root = host.current;
    if (!el || !root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let timer = 0;
    let guard = 0;
    let running = false;
    const run = () => {
      if (running) return;
      running = true;
      const t0 = performance.now();
      const chars = Array.from(text);
      const tick = (now: number) => {
        const p = Math.min((now - t0) / duration, 1);
        const settled = p * chars.length;
        el.textContent = chars
          .map((c, i) => (c === " " || i < settled ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
          .join("");
        if (p < 1) raf = requestAnimationFrame(tick);
        else {
          el.textContent = text;
          running = false;
        }
      };
      raf = requestAnimationFrame(tick);
      // if frames are starved (busy GPU, background tab), still land on the real text
      clearTimeout(guard);
      guard = window.setTimeout(() => {
        cancelAnimationFrame(raf);
        el.textContent = text;
        running = false;
      }, duration + 250);
    };
    let io: IntersectionObserver | null = null;
    if (start === "load") timer = window.setTimeout(run, delay);
    else {
      io = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) {
            timer = window.setTimeout(run, delay);
            io?.disconnect();
          }
        },
        { rootMargin: "0px 0px -12% 0px" },
      );
      io.observe(root);
    }
    const enter = () => run();
    if (hover) root.addEventListener("pointerenter", enter);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      clearTimeout(guard);
      io?.disconnect();
      root.removeEventListener("pointerenter", enter);
      el.textContent = text;
    };
  }, [text, start, delay, duration, hover]);

  return createElement(
    as,
    { ref: host, className, id },
    <span className={s.srOnly}>{text}</span>,
    <span ref={out} aria-hidden="true" className={s.decode}>
      {text}
    </span>,
  );
}
