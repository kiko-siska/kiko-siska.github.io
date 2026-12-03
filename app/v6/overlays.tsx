"use client";
import clsx from "clsx";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Content } from "@/content/types";
import { useLang } from "@/lib/lang";
import { labels } from "./labels";
import { Detail, type Filter } from "./details";
import { Engrave } from "./parts";
import { s } from "./cls";

type Lb = (typeof labels)["en"];

export function routeName(route: string, t: Content, lb: Lb): string {
  if (route.startsWith("work/")) return t.projects.find((p) => p.id === route.slice(5))?.title ?? lb.projects;
  const map: Record<string, string> = {
    srss: t.ui.nav.flagship,
    work: lb.allProjects,
    about: t.ui.nav.about,
    experience: t.ui.nav.experience,
    skills: t.ui.skills,
    contact: t.ui.nav.contact,
  };
  return map[route] ?? "";
}

type Cable = { d: string; side: "l" | "r"; sx: number; sy: number; tx: number; ty: number };

/**
 * The patch cable. Adapted from Magic UI "animated-beam": like the beam, it measures two element rects
 * and joins their centres with an SVG path that is rebuilt on resize. Unlike the beam it is a sagging
 * cubic (a cable hangs), it is drawn once with stroke-dashoffset instead of looping a gradient, and
 * it plugs into a jack on the drawer's inner edge.
 */
function cablePath(sx: number, sy: number, tx: number, ty: number) {
  const sag = Math.min(240, Math.hypot(tx - sx, ty - sy) * 0.3 + 40);
  const low = Math.max(sy, ty) + sag;
  return `M ${sx} ${sy} C ${sx + (tx - sx) * 0.15} ${low}, ${tx - (tx - sx) * 0.35} ${low}, ${tx} ${ty}`;
}

const JACK_Y = 34; // centre of the drawer's input jack, from the top of the drawer

/** Detail drawer: a native modal dialog (focus trap, inert page, Esc) holding a scrim, the cable and the panel. */
export function Drawer({ route, onClose, onOpen, filter, setFilter }: { route: string | null; onClose: () => void; onOpen: (r: string) => void; filter: Filter; setFilter: (f: Filter) => void }) {
  const { lang, t } = useLang();
  const lb = labels[lang];
  const dlg = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [cable, setCable] = useState<Cable | null>(null);
  const [side, setSide] = useState<"l" | "r">("r");

  const measure = useCallback(() => {
    if (!route || !panel.current) return setCable(null);
    const src =
      document.querySelector<HTMLElement>(`[data-src="${route}"] [data-jack]`) ??
      (route.startsWith("work/") ? document.querySelector<HTMLElement>('[data-src="work"] [data-jack]') : null);
    const wide = window.matchMedia("(min-width: 900px)").matches;
    if (!src || !wide) {
      setSide("r");
      return setCable(null);
    }
    const r = src.getBoundingClientRect();
    const sx = r.left + r.width / 2;
    const sy = r.top + r.height / 2;
    const vw = document.documentElement.clientWidth;
    const sd: "l" | "r" = sx > vw / 2 ? "l" : "r";
    const w = panel.current.offsetWidth;
    const tx = sd === "r" ? vw - w : w;
    const ty = JACK_Y;
    setSide(sd);
    if (sy < -20 || sy > window.innerHeight + 20) return setCable(null);
    setCable({ d: cablePath(sx, sy, tx, ty), side: sd, sx, sy, tx, ty });
  }, [route]);

  useLayoutEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (route) {
      if (!d.open) d.showModal();
      measure();
      body.current?.scrollTo(0, 0);
    } else if (d.open) d.close();
  }, [route, measure]);

  useEffect(() => {
    if (!route) return;
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [route, measure]);

  const name = route ? routeName(route, t, lb) : "";

  return (
    <dialog
      ref={dlg}
      className={clsx(s.dlg, side === "l" ? s.dlgL : s.dlgR)}
      aria-labelledby="v6-dlg-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className={s.scrim} onClick={onClose} aria-hidden="true" />
      <div ref={panel} className={s.drawer}>
        <div className={s.drawerHead}>
          <span aria-hidden="true" className={clsx(s.jack, s.inJack)} />
          <Engrave className={s.drawerName}>{name}</Engrave>
          <button type="button" className={s.closeBtn} onClick={onClose}>
            {lb.close}
            <kbd className={s.kbd}>Esc</kbd>
          </button>
        </div>
        <div ref={body} className={s.drawerBody}>
          {route ? <Detail key={route} route={route} filter={filter} setFilter={setFilter} onOpen={onOpen} /> : null}
        </div>
      </div>
      {cable ? (
        <svg className={s.cable} aria-hidden="true" width="100%" height="100%">
          <g key={cable.d}>
            <path d={cable.d} className={s.cableShadow} pathLength={1} />
            <path d={cable.d} className={s.cableCore} pathLength={1} />
            <circle cx={cable.sx} cy={cable.sy} r={7} className={s.plug} />
            <rect x={cable.side === "r" ? cable.tx - 14 : cable.tx} y={cable.ty - 6} width={14} height={12} className={s.plugEnd} />
          </g>
        </svg>
      ) : null}
    </dialog>
  );
}

/* ---------------- command palette ---------------- */

type Item = { route: string; title: string; meta: string; group: "s" | "p"; hay: string };

/** Lower-case and strip diacritics one character at a time, so indexes still line up with the original title. */
const fold = (x: string) => Array.from(x, (c) => c.normalize("NFD")[0].toLowerCase()).join("");

function Highlight({ text, q }: { text: string; q: string }) {
  const first = q.trim().split(/\s+/)[0] ?? "";
  if (!first) return <>{text}</>;
  const chars = Array.from(text);
  const at = fold(text).indexOf(fold(first));
  if (at < 0) return <>{text}</>;
  const end = at + Array.from(first).length;
  return (
    <>
      {chars.slice(0, at).join("")}
      <mark className={s.hit}>{chars.slice(at, end).join("")}</mark>
      {chars.slice(end).join("")}
    </>
  );
}

/**
 * Command palette. Idea taken from the 21st.dev "Command Palette" by vovalopuh13 (Cmd/Ctrl+K, grouped
 * results, matched letters underlined, combobox + listbox semantics); rebuilt here from scratch in the
 * panel style on a native modal dialog.
 */
export function Palette({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (r: string) => void }) {
  const { lang, t } = useLang();
  const lb = labels[lang];
  const dlg = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (open && !d.open) {
      setQ("");
      setActive(0);
      d.showModal();
      input.current?.focus();
    } else if (!open && d.open) d.close();
  }, [open]);

  const items = useMemo<Item[]>(() => {
    const sec = (["srss", "work", "about", "experience", "skills", "contact"] as const).map((r) => {
      const title = routeName(r, t, lb);
      const meta = r === "srss" ? t.flagship.org : r === "about" ? t.about.heading : r === "contact" ? t.contact.email : lb.groupSections;
      return { route: r, title, meta, group: "s" as const, hay: fold([title, meta, r].join(" ")) };
    });
    const proj = t.projects.map((p) => ({
      route: `work/${p.id}`,
      title: p.title,
      meta: `${p.kind}, ${p.stack.slice(0, 3).join(", ")}`,
      group: "p" as const,
      hay: fold([p.title, p.kind, p.stack.join(" "), lb.filters[p.group]].join(" ")),
    }));
    return [...sec, ...proj];
  }, [t, lb]);

  const results = useMemo(() => {
    const tokens = fold(q).split(/\s+/).filter(Boolean);
    return tokens.length ? items.filter((it) => tokens.every((tk) => it.hay.includes(tk))) : items;
  }, [items, q]);

  const act = Math.min(active, Math.max(results.length - 1, 0));

  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-i="${act}"]`)?.scrollIntoView({ block: "nearest" });
  }, [act]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((act + 1) % Math.max(results.length, 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((act - 1 + results.length) % Math.max(results.length, 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const it = results[act];
      if (it) onPick(it.route);
    }
  };

  const groups: { key: "s" | "p"; label: string }[] = [
    { key: "s", label: lb.groupSections },
    { key: "p", label: lb.groupProjects },
  ];

  return (
    <dialog
      ref={dlg}
      className={s.pal}
      aria-label={lb.searchLabel}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dlg.current) onClose();
      }}
    >
      <div className={s.palBox}>
        <div className={s.palHead}>
          <label htmlFor="v6-pal-input" className={s.srOnly}>
            {lb.searchLabel}
          </label>
          <span aria-hidden="true" className={s.palPrompt}>/</span>
          <input
            id="v6-pal-input"
            ref={input}
            className={s.palInput}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="v6-pal-list"
            aria-autocomplete="list"
            aria-activedescendant={results[act] ? `v6-opt-${act}` : undefined}
            autoComplete="off"
            spellCheck={false}
            placeholder={lb.searchPlaceholder}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKey}
          />
          <button type="button" className={s.palClose} onClick={onClose}>
            {lb.close}
          </button>
        </div>
        <ul id="v6-pal-list" ref={list} role="listbox" aria-label={lb.searchLabel} className={s.palList}>
          {groups.map((g) => {
            const rows = results.map((it, i) => ({ it, i })).filter((x) => x.it.group === g.key);
            if (!rows.length) return null;
            return (
              <li key={g.key} role="presentation">
                <p className={s.palGroup} aria-hidden="true">{g.label}</p>
                <ul role="group" aria-label={g.label}>
                  {rows.map(({ it, i }) => (
                    <li
                      key={it.route}
                      id={`v6-opt-${i}`}
                      data-i={i}
                      role="option"
                      aria-selected={i === act}
                      className={clsx(s.palOpt, i === act && s.palOptOn)}
                      onMouseMove={() => i !== act && setActive(i)}
                      onClick={() => onPick(it.route)}
                    >
                      <span aria-hidden="true" className={s.palJack} />
                      <span className={s.palTitle}>
                        <Highlight text={it.title} q={q} />
                      </span>
                      <span className={s.palMeta}>{it.meta}</span>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
        {results.length === 0 ? <p className={s.palEmpty} role="status">{lb.noResults}</p> : null}
        <p className={s.palKeys} aria-hidden="true">
          <span><kbd className={s.kbd}>↑</kbd><kbd className={s.kbd}>↓</kbd> {lb.keyMove}</span>
          <span><kbd className={s.kbd}>Enter</kbd> {lb.keyOpen}</span>
          <span><kbd className={s.kbd}>Esc</kbd> {lb.keyClose}</span>
        </p>
      </div>
    </dialog>
  );
}
