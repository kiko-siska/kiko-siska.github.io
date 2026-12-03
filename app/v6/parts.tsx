"use client";
import clsx from "clsx";
import type { Project } from "@/content/types";
import { en } from "@/content/en";
import { s } from "./cls";

/** Live status is read from the English data so the LED does not depend on translated wording. */
export const isLive = (id: string) => en.projects.find((p) => p.id === id)?.status === "Live";

/** Panel LED. Red only; lit means a real "live" state or the hovered/active patch point. */
export function Led({ lit, className }: { lit?: boolean; className?: string }) {
  return <span aria-hidden="true" className={clsx(s.led, lit && s.ledOn, className)} />;
}

/** A 6.35 mm jack socket, drawn in CSS. data-jack marks the point a patch cable plugs into. */
export function Jack({ className }: { className?: string }) {
  return <span aria-hidden="true" data-jack className={clsx(s.jack, className)} />;
}

/** The "open" control every module carries: a jack plus an engraved label. data-src is where the cable starts. */
export function OpenJack({ route, name, label, onOpen }: { route: string; name: string; label: string; onOpen: (r: string) => void }) {
  return (
    <button type="button" className={s.openJack} data-src={route} onClick={() => onOpen(route)} aria-label={`${label}: ${name}`}>
      <Jack />
      <span className={s.openLabel} aria-hidden="true">{label}</span>
    </button>
  );
}

export function Chips({ items, label }: { items: string[]; label: string }) {
  return (
    <ul className={s.chips} aria-label={label}>
      {items.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  );
}

export function Status({ p }: { p: Project }) {
  if (!p.status) return null;
  return (
    <p className={s.status}>
      <Led lit={isLive(p.id)} />
      <span>{p.status}</span>
    </p>
  );
}

export function Links({ p }: { p: Project }) {
  if (!p.links.length && !p.note) return null;
  return (
    <div className={s.linkRow}>
      {p.links.map((l) => (
        <a key={l.href} href={l.href} className={s.key} target="_blank" rel="noopener noreferrer">
          {l.label}
        </a>
      ))}
      {p.note ? <span className={s.note}>{p.note}</span> : null}
    </div>
  );
}

/** Engraved panel label (the vernacular of rack hardware, so it is the one place uppercase mono is used). */
export function Engrave({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={clsx(s.engrave, className)}>{children}</span>;
}
