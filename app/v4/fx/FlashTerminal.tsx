"use client";
/**
 * Flash log on a small OLED module above the contact connector. Adapted from Magic UI "terminal"
 * (magicui.design/r/terminal: lines that type out in sequence when scrolled into view), without Motion:
 * one interval reveals characters, and under reduced motion every line is shown complete.
 */
import { useEffect, useRef, useState } from "react";
import { s } from "../cls";

export function FlashTerminal({ lines }: { lines: string[] }) {
  const full = lines.join("\n");
  const [n, setN] = useState(full.length);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(full.length);
      return;
    }
    setN(0);
    let id = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        let i = 0;
        id = window.setInterval(() => {
          i += 2;
          setN(Math.min(i, full.length));
          if (i >= full.length) clearInterval(id);
        }, 28);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearInterval(id);
    };
  }, [full]);

  const shown = full.slice(0, n).split("\n");
  return (
    <div ref={box} className={s.oled}>
      <span className={s.srOnly}>{lines.join(". ")}</span>
      <pre className={s.oledText} aria-hidden="true">
        {shown.map((l, i) => (
          <span key={i} className={s.oledLine}>
            <span className={s.oledPrompt}>{i === lines.length - 1 ? ">" : "$"}</span> {l}
            {i === shown.length - 1 && <span className={s.oledCaret} />}
          </span>
        ))}
      </pre>
    </div>
  );
}
