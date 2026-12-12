"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { LangToggle } from "@/components/LangToggle";
import { useLang } from "@/lib/lang";
import type { Labels } from "./labels";
import { s } from "./styles";

gsap.registerPlugin(useGSAP);

/** Bratislava wall clock. Renders a placeholder on the server, ticks on the client. */
export function Clock({ zone }: { zone: string }) {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Bratislava",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className={s.clock} aria-hidden="true">
      <span className={s.clockZone}>{zone}</span>
      <span className={s.clockTime}>{now ?? "--:--:--"}</span>
    </span>
  );
}

export function TopBar({ L }: { L: Labels }) {
  const { t } = useLang();
  const nav = [
    { href: "#lead", label: t.ui.nav.flagship },
    { href: "#rundown", label: t.ui.nav.work },
    { href: "#profile", label: t.ui.nav.about },
    { href: "#timeline", label: t.ui.nav.experience },
    { href: "#newsroom", label: t.ui.nav.contact },
  ];
  return (
    <header className={s.topbar}>
      <a href="#top" className={s.bugLink} aria-label={t.hero.name}>
        <span className={s.bugMark} aria-hidden="true">KŠ</span>
      </a>
      <span className={s.liveBug} data-live>
        <span className={s.liveDot} aria-hidden="true" />
        {L.live}
      </span>
      <Clock zone={L.clockZone} />
      <nav className={s.nav} aria-label={L.navLabel}>
        <ul>
          {nav.map((n) => (
            <li key={n.href}>
              <a href={n.href}>{n.label}</a>
            </li>
          ))}
        </ul>
      </nav>
      <div className={s.topRight}>
        <LangToggle className={s.lang} />
        <Link href="/versions/" className={s.back}>
          {t.ui.backToChooser}
        </Link>
      </div>
    </header>
  );
}

/**
 * Bottom crawl. Adapted from Magic UI "marquee" (two copies of the track, the
 * second aria-hidden) but driven by a GSAP tween so it can be paused from a
 * real button, and it is not started at all under reduced motion.
 */
export function Crawl({ items, L }: { items: string[]; L: Labels }) {
  const wrap = useRef<HTMLDivElement>(null);
  const tween = useRef<gsap.core.Tween | null>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  pausedRef.current = paused;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const track = wrap.current?.querySelector<HTMLElement>("[data-track]");
        if (!track) return;
        const width = track.scrollWidth / 2;
        tween.current = gsap.to(track, { xPercent: -50, duration: width / 80, ease: "none", repeat: -1 });
        if (pausedRef.current) tween.current.pause();
        return () => {
          tween.current = null;
        };
      });
      return () => mm.revert();
    },
    { scope: wrap, dependencies: [items] },
  );

  useEffect(() => {
    if (!tween.current) return;
    if (paused) tween.current.pause();
    else tween.current.resume();
  }, [paused]);

  const hold = () => tween.current?.pause();
  const release = () => {
    if (!pausedRef.current) tween.current?.resume();
  };

  const group = (hidden: boolean) => (
    <ul className={s.crawlGroup} aria-hidden={hidden || undefined} data-dup={hidden || undefined}>
      {items.map((h, i) => (
        <li key={i} className={s.crawlItem}>
          <span className={s.crawlSep} aria-hidden="true" />
          {h}
        </li>
      ))}
    </ul>
  );

  return (
    <div className={s.crawl} ref={wrap} role="region" aria-label={L.headlines}>
      <span className={s.crawlLabel}>{L.headlines}</span>
      <div
        className={s.crawlViewport}
        onMouseEnter={hold}
        onMouseLeave={release}
        onFocus={hold}
        onBlur={release}
      >
        <div className={s.crawlTrack} data-track>
          {group(false)}
          {group(true)}
        </div>
      </div>
      <button
        type="button"
        className={s.crawlBtn}
        aria-pressed={paused}
        aria-label={paused ? L.playLabel : L.pauseLabel}
        onClick={() => setPaused((p) => !p)}
      >
        {paused ? L.play : L.pause}
      </button>
    </div>
  );
}

/** Section strap: red tag plus a headline bar, wiped in by the page motion. */
export function Strap({
  tag,
  children,
  as = "h2",
  id,
}: {
  tag: string;
  children: ReactNode;
  as?: "h2" | "p";
  id?: string;
}) {
  const Bar = as;
  return (
    <div className={s.strap} data-strap>
      <span className={s.strapTag} data-strap-tag>
        <span data-strap-tag-text>{tag}</span>
      </span>
      <Bar id={id} className={s.strapBar} data-strap-bar>
        <span className={s.strapText} data-strap-text>
          {children}
        </span>
      </Bar>
    </div>
  );
}

/**
 * Text whose small numbers (under 1000) tick up when they scroll into view.
 * The real value is always in the DOM; motion only rewrites the text node.
 */
export function TickText({ text }: { text: string }) {
  const parts = text.split(/(\d+)/);
  return (
    <>
      {parts.map((p, i) =>
        /^\d+$/.test(p) && Number(p) < 1000 && Number(p) > 0 ? (
          <span key={i} className={s.num} data-tick={p}>
            {p}
          </span>
        ) : (
          p
        ),
      )}
    </>
  );
}

/**
 * Headline with a block wipe. Adapted from 21st.dev "Text Reveal Block"
 * (soralabs, demo 19260): a solid block sweeps across, the text is revealed
 * behind it. Done per heading rather than SplitText lines, so a language
 * switch never fights split DOM.
 */
export function WipeHeading({
  as: Tag = "h2",
  className,
  id,
  children,
}: {
  as?: "h2" | "h3" | "p";
  className?: string;
  id?: string;
  children: ReactNode;
}) {
  return (
    <Tag id={id} className={`${s.wipe} ${className ?? ""}`} data-wipe>
      <span data-wipe-text>{children}</span>
      <span className={s.wipeBlock} data-wipe-block aria-hidden="true" />
    </Tag>
  );
}
