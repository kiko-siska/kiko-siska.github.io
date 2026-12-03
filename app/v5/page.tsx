"use client";
/**
 * v5 "Channel Guide". The portfolio is a TV set with a programme guide: one viewport, seven
 * channels, no page scroll. Every section and every project is one or two clicks from first load,
 * and the URL hash (#work, #work/ticker) makes each one linkable and keeps browser back working.
 *
 * References, adapted rather than pasted:
 * - 21st.dev "Tabs" by ddoemonn (demo 23570): roving-tabindex tablist with a sliding indicator
 *   (motion layoutId) and arrow/Home/End keys. Used for the channel rail and the ŠRSŠ systems.
 * - Magic UI "hyper-text": the letter scramble, rewritten to write textContent through a ref
 *   instead of setState per frame, used only on the short channel name in the on-screen display
 *   and skipped under reduced motion. Screen readers always get the plain name.
 * - The channel-change static is a CSS overlay (aria-hidden, no pointer events); the new panel is
 *   shown at once underneath, so content never waits on the animation.
 */
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { useLang } from "@/lib/lang";
import { LangToggle } from "@/components/LangToggle";
import { CHANNELS, labels, parseHash, type Channel, type Labels, type Route } from "./labels";
import { AboutPanel, ContactPanel, ExperiencePanel, GuidePanel, SkillsPanel, SrssPanel } from "./panels";
import { s } from "./cls";

const pad = (n: number) => String(n).padStart(2, "0");
const MQ = "(max-width: 899px)";

function useIsMobile() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(MQ);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(MQ).matches,
    () => false,
  );
}

const RM = "(prefers-reduced-motion: reduce)";
/** Reduced-motion preference that is always false during hydration, so server and client markup match. */
function useReducedMotion() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(RM);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(RM).matches,
    () => false,
  );
}

const esc = (x: string) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/** Channel name that decodes letter by letter after a switch (Magic UI hyper-text, adapted). */
function Scramble({ text, run }: { text: string; run: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce || run === 0) {
      el.textContent = text;
      return;
    }
    const chars = "ABCDEFGHIKLMNOPRSTUVZ0123456789";
    const start = performance.now();
    const dur = 460;
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min((now - start) / dur, 1);
      const n = Math.floor(p * text.length);
      el.textContent = Array.from(text)
        .map((c, i) => (c === " " || i < n ? c : chars[Math.floor(Math.random() * chars.length)]))
        .join("");
      if (p < 1) raf = requestAnimationFrame(step);
      else el.textContent = text;
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      el.textContent = text;
    };
  }, [text, run, reduce]);
  return (
    <>
      <span ref={ref} aria-hidden="true" dangerouslySetInnerHTML={{ __html: esc(text) }} />
      <span className={s.sr}>{text}</span>
    </>
  );
}

/** Headlines in the bottom bar: one at a time, every 5 s, with a pause button. Static under reduced motion. */
function Headlines({ items, L }: { items: string[]; L: Labels }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hold, setHold] = useState(false);
  useEffect(() => {
    if (reduce || paused || hold) return;
    const id = window.setInterval(() => setI((x) => (x + 1) % items.length), 5000);
    return () => window.clearInterval(id);
  }, [reduce, paused, hold, items.length]);
  return (
    <div className={s.news} onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}>
      <span className={s.newsTag}>{L.latest}</span>
      <p className={s.newsLine} key={i}>
        {items[i % items.length]}
      </p>
      {reduce ? (
        <button type="button" className={s.newsBtn} onClick={() => setI((x) => (x + 1) % items.length)}>
          {L.nextHeadline}
        </button>
      ) : (
        <button
          type="button"
          className={s.newsBtn}
          aria-pressed={paused}
          aria-label={paused ? L.playLabel : L.pauseLabel}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? L.play : L.pause}
        </button>
      )}
    </div>
  );
}

export default function ChannelGuide() {
  const { lang, t } = useLang();
  const L = labels[lang];
  const isMobile = useIsMobile();
  const reduce = useReducedMotion();
  const [route, setRoute] = useState<Route>({ ch: "about", pid: null });
  const [flip, setFlip] = useState(0);
  const [announce, setAnnounce] = useState("");
  const tabRefs = useRef<Partial<Record<Channel, HTMLButtonElement | null>>>({});
  const panelRefs = useRef<Partial<Record<Channel, HTMLElement | null>>>({});
  const railRef = useRef<HTMLDivElement>(null);
  const chRef = useRef<Channel>("about");

  const projects = t.projects;

  // The hash is the source of truth. Read it after mount (the server has no hash), then follow hashchange.
  useEffect(() => {
    const apply = (animate: boolean) => {
      const r = parseHash(window.location.hash, projects);
      setRoute((prev) => (prev.ch === r.ch && prev.pid === r.pid ? prev : r));
      if (r.ch !== chRef.current) {
        chRef.current = r.ch;
        if (animate) setFlip((f) => f + 1);
        const panel = panelRefs.current[r.ch];
        if (panel) panel.scrollTop = 0;
      }
    };
    apply(false);
    const onHash = () => apply(true);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [projects]);

  const go = useCallback((hash: string) => {
    if (window.location.hash.replace(/^#/, "") === hash) return;
    window.location.hash = hash;
  }, []);

  const idx = CHANNELS.indexOf(route.ch);
  const nextCh = CHANNELS[(idx + 1) % CHANNELS.length];

  // Announce the switch for screen readers (not on first paint).
  useEffect(() => {
    if (flip > 0) setAnnounce(L.switchedTo(idx + 1, L.channels[route.ch]));
  }, [flip, idx, route.ch, L]);

  // Keep the active chip in view in the mobile channel bar.
  useEffect(() => {
    const bar = railRef.current;
    const tab = tabRefs.current[route.ch];
    if (!bar || !tab || !isMobile) return;
    bar.scrollTo({ left: tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" });
  }, [route.ch, isMobile, reduce]);

  // Remote control: number keys 1 to 7 switch channels; Esc closes an open programme.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if (e.key === "Escape" && route.pid) {
        e.preventDefault();
        go(route.ch);
        return;
      }
      const n = Number(e.key);
      if (Number.isInteger(n) && n >= 1 && n <= CHANNELS.length && !e.shiftKey) {
        e.preventDefault();
        const ch = CHANNELS[n - 1];
        go(ch);
        // If focus sat inside the panel that is about to hide, move it to the channel's tab.
        const active = document.activeElement;
        if (!active || active === document.body || active.closest("[role=tabpanel][data-ch]")) {
          requestAnimationFrame(() => tabRefs.current[ch]?.focus());
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, route.ch, route.pid]);

  const onTabKey = (e: React.KeyboardEvent<HTMLButtonElement>, i: number) => {
    let to = -1;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") to = (i + 1) % CHANNELS.length;
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") to = (i - 1 + CHANNELS.length) % CHANNELS.length;
    if (e.key === "Home") to = 0;
    if (e.key === "End") to = CHANNELS.length - 1;
    if (to < 0) return;
    e.preventDefault();
    go(CHANNELS[to]);
    tabRefs.current[CHANNELS[to]]?.focus();
  };

  const builds = projects.filter((p) => p.group === "build").length;
  const clients = projects.filter((p) => p.group === "client").length;
  const meta: Record<Channel, string> = {
    about: t.hero.role,
    srss: t.flagship.role,
    work: L.programmes(builds),
    clients: L.sites(clients),
    experience: L.roles(t.experience.length),
    skills: L.groups(t.skills.length),
    contact: t.contact.email,
  };

  // While a project sheet covers the screen on phones, the chrome behind it is inert.
  const sheetOpen = isMobile && !!route.pid;
  const behind = sheetOpen ? { inert: true } : {};

  const panel = (ch: Channel) => {
    switch (ch) {
      case "about":
        return <AboutPanel go={go} />;
      case "srss":
        return <SrssPanel />;
      case "work":
        return <GuidePanel group="build" chNo={3} pid={route.ch === "work" ? route.pid : null} isMobile={isMobile} go={go} />;
      case "clients":
        return <GuidePanel group="client" chNo={4} pid={route.ch === "clients" ? route.pid : null} isMobile={isMobile} go={go} />;
      case "experience":
        return <ExperiencePanel />;
      case "skills":
        return <SkillsPanel />;
      case "contact":
        return <ContactPanel />;
    }
  };

  return (
    <div className={s.shell} data-ch={route.ch} data-sheet={sheetOpen || undefined}>
      <button type="button" className={s.skip} onClick={() => panelRefs.current[route.ch]?.focus()}>
        {L.skip}
      </button>

      <header className={s.top} {...behind}>
        <a
          href="#about"
          className={s.bug}
          aria-label={`${t.hero.name}, ${L.channels.about}`}
          onClick={(e) => {
            e.preventDefault();
            go("about");
          }}
        >
          KŠ
        </a>
        <p className={s.brand}>
          <span className={s.brandName}>{t.hero.name}</span>
          <span className={s.brandGuide}>{L.guide}</span>
        </p>
        <div className={s.topRight}>
          <Link href="/" className={s.chooser}>
            {t.ui.backToChooser}
          </Link>
          <LangToggle className={s.lang} />
          <a
            href="#contact"
            className={s.topContact}
            aria-current={route.ch === "contact" ? "true" : undefined}
            onClick={(e) => {
              e.preventDefault();
              go("contact");
            }}
          >
            {t.ui.nav.contact}
          </a>
        </div>
      </header>

      <nav className={s.rail} aria-label={L.channelsLabel} {...behind}>
        <div
          ref={railRef}
          role="tablist"
          aria-label={L.channelsLabel}
          aria-orientation={isMobile ? "horizontal" : "vertical"}
          className={s.tabs}
        >
          {CHANNELS.map((ch, i) => {
            const on = route.ch === ch;
            return (
              <button
                key={ch}
                ref={(n) => {
                  tabRefs.current[ch] = n;
                }}
                type="button"
                role="tab"
                id={`v5-tab-${ch}`}
                aria-selected={on}
                aria-controls={`v5-panel-${ch}`}
                tabIndex={on ? 0 : -1}
                className={s.tab}
                onClick={() => go(ch)}
                onKeyDown={(e) => onTabKey(e, i)}
              >
                {on && (
                  <motion.span
                    layoutId="v5-tab-ind"
                    className={s.tabInd}
                    aria-hidden="true"
                    transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 620, damping: 44, mass: 0.4 }}
                  />
                )}
                <span className={s.tabNo}>{i + 1}</span>
                <span className={s.tabText}>
                  <span className={s.tabName}>{L.channels[ch]}</span>
                  <span className={s.tabMeta}>{meta[ch]}</span>
                </span>
              </button>
            );
          })}
        </div>
        <p className={s.keys}>{L.keys}</p>
      </nav>

      <main className={s.screen}>
        <div className={s.osd} aria-hidden="true" {...behind}>
          <span className={s.osdNo}>
            {L.ch} {pad(idx + 1)}
          </span>
          <span className={s.osdName} key={`${lang}-${route.ch}`}>
            <Scramble text={L.channels[route.ch]} run={flip} />
          </span>
          <span className={s.osdBug}>KŠ</span>
        </div>
        <div className={s.panels}>
          {CHANNELS.map((ch) => (
            <section
              key={ch}
              ref={(n) => {
                panelRefs.current[ch] = n;
              }}
              id={`v5-panel-${ch}`}
              role="tabpanel"
              aria-labelledby={`v5-tab-${ch}`}
              data-ch={ch}
              hidden={route.ch !== ch}
              tabIndex={0}
              className={s.panel}
            >
              {panel(ch)}
            </section>
          ))}
          {flip > 0 && <span key={flip} className={s.static} aria-hidden="true" />}
        </div>
      </main>

      <footer className={s.bottom}>
        <p className={s.nowNext}>
          <span className={s.nowTag}>{L.now}</span>
          <span className={s.nowName}>
            {pad(idx + 1)} {L.channels[route.ch]}
          </span>
        </p>
        <button type="button" className={s.nextBtn} aria-label={L.nextLabel} onClick={() => go(nextCh)}>
          <span className={s.nextTag}>{L.next}</span>
          <span>
            {pad(CHANNELS.indexOf(nextCh) + 1)} {L.channels[nextCh]}
          </span>
        </button>
        <Headlines items={t.hero.headlines} L={L} />
      </footer>

      <p className={s.sr} aria-live="polite">
        {announce}
      </p>
    </div>
  );
}
