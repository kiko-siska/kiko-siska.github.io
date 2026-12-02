"use client";
import clsx from "clsx";
import type { CSSProperties, ReactNode } from "react";
import { s } from "./cls";

/** Panel LED. Lights on hover/active via the parent .channel / .strip classes. */
export function Led({ lit, red = true, className }: { lit?: boolean; red?: boolean; className?: string }) {
  return <span aria-hidden="true" className={clsx(s.led, lit && s.ledOn, !red && s.ledAmber, className)} />;
}

/** Rotary pot. The angle is decoration only. */
export function Knob({ angle = 30, label, small }: { angle?: number; label?: string; small?: boolean }) {
  return (
    <span aria-hidden="true" className={clsx(s.knobWrap, small && s.knobSmall)}>
      <span className={s.knob} data-knob data-angle={angle} style={{ transform: `rotate(${angle}deg)` }}>
        <span className={s.knobTick} />
      </span>
      {label ? <span className={s.knobLabel}>{label}</span> : null}
    </span>
  );
}

/** Long-throw fader. --lvl is the resting position (0..1); GSAP rides it in on scroll. */
export function Fader({ level = 0.7, master }: { level?: number; master?: boolean }) {
  return (
    <span aria-hidden="true" className={s.fader} style={{ "--lvl": level } as CSSProperties} data-fader>
      <span className={s.faderScale} />
      <span className={s.faderSlot} />
      <span className={clsx(s.faderCap, master && s.faderCapMaster)} data-fader-cap data-level={level} />
    </span>
  );
}

/** Vertical LED bar meter. */
export function Meter({ level = 0.7 }: { level?: number }) {
  return (
    <span aria-hidden="true" className={s.meter}>
      <span className={s.meterFill} data-meter data-level={level} style={{ "--m": level } as CSSProperties} />
    </span>
  );
}

/** Four panel screws, absolutely positioned in the corners of a relative parent. */
export function Screws() {
  return (
    <span aria-hidden="true" className={s.screws}>
      <span /><span /><span /><span />
    </span>
  );
}

/** Scribble strip: white console tape with marker writing. */
export function Tape({ children, as: Tag = "p", className, id }: { children: ReactNode; as?: "p" | "h1" | "h2" | "h3" | "span"; className?: string; id?: string }) {
  return (
    <Tag id={id} className={clsx(s.tape, className)}>
      <span className={s.tapeText}>{children}</span>
    </Tag>
  );
}
