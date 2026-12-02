"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { Content } from "@/content/types";
import { asset } from "@/lib/asset";
import { BOARD, CAM, CHIPS, PWR_LED, drawBoard } from "./board";
import type { Labels } from "./labels";
import type { Store } from "./Scene3D";
import { Decode } from "./fx/Decode";
import { s } from "./cls";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const Scene3D = dynamic(() => import("./Scene3D"), { ssr: false });

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

function readMono(el: HTMLElement | null) {
  const v = el ? getComputedStyle(el).getPropertyValue("--font-v4-mono").trim() : "";
  return v || "ui-monospace, monospace";
}

/** 2D board for reduced motion, small screens and browsers without WebGL. Same drawing as the 3D texture. */
function FlatBoard({ mono, L }: { mono: string; L: Labels }) {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    const draw = () => {
      const w = c.clientWidth;
      if (!w) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const sc = (w * dpr) / BOARD.w;
      c.width = Math.round(BOARD.w * sc);
      c.height = Math.round(BOARD.h * sc);
      drawBoard(c.getContext("2d")!, sc, { chips: true, mono, display: mono });
    };
    const ro = new ResizeObserver(draw);
    ro.observe(c);
    draw();
    return () => ro.disconnect();
  }, [mono]);
  const pct = (v: number, of: number) => `${(v / of) * 100}%`;
  return (
    <div className={s.flatBoard}>
      <canvas ref={cv} className={s.flatCanvas} aria-hidden="true" />
      <img
        className={s.flatCam}
        src={asset("/assets/portrait-head-380.webp")}
        srcSet={`${asset("/assets/portrait-head-380.webp")} 380w, ${asset("/assets/portrait-head-760.webp")} 760w`}
        sizes="20vw"
        width={380}
        height={380}
        alt={L.portraitHeadAlt}
        style={{
          left: pct(CAM.x - CAM.w / 2 + 0.9, BOARD.w),
          top: pct(CAM.y - CAM.h / 2 + 0.9, BOARD.h),
          width: pct(CAM.w - 1.8, BOARD.w),
        }}
      />
      <span className={s.flatLed} aria-hidden="true" style={{ left: pct(PWR_LED.x, BOARD.w), top: pct(PWR_LED.y, BOARD.h) }} />
    </div>
  );
}

export function Hero({ t, L }: { t: Content; L: Labels }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const leader = useRef<SVGLineElement>(null);
  const leaderDot = useRef<SVGCircleElement>(null);
  const [mode, setMode] = useState<"flat" | "3d">("flat");
  const [mono, setMono] = useState("ui-monospace, monospace");
  const [running, setRunning] = useState(true);
  const silk = useRef<HTMLDivElement>(null);
  const store = useRef<Store>({ progress: 0, pointer: { x: 0, y: 0 }, active: -1, anchor: { x: 0, y: 0 }, leader: null, leaderDot: null, silk: null });

  useEffect(() => {
    let alive = true;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wide = window.matchMedia("(min-width: 768px)");
    const gl = hasWebGL();
    const decide = () => alive && setMode(!reduce.matches && wide.matches && gl ? "3d" : "flat");
    const ready = document.fonts?.ready ?? Promise.resolve();
    ready.then(() => {
      if (!alive) return;
      setMono(readMono(section.current));
      decide();
    });
    reduce.addEventListener("change", decide);
    wide.addEventListener("change", decide);
    return () => {
      alive = false;
      reduce.removeEventListener("change", decide);
      wide.removeEventListener("change", decide);
    };
  }, []);

  // only render while the hero is on screen
  useEffect(() => {
    const el = section.current;
    if (!el || mode !== "3d") return;
    const io = new IntersectionObserver(([e]) => setRunning(e.isIntersecting), { rootMargin: "80px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [mode]);

  useEffect(() => {
    store.current.leader = leader.current;
    store.current.leaderDot = leaderDot.current;
    store.current.silk = silk.current;
  });

  useGSAP(
    () => {
      if (mode !== "3d") return;
      const root = section.current;
      const st = stage.current;
      if (!root || !st) return;
      const callouts = Array.from(root.querySelectorAll<HTMLElement>("[data-callout]"));
      const hud = root.querySelector<HTMLElement>("[data-hud]");
      const lead = root.querySelector<SVGElement>("[data-leader]");
      const n = CHIPS.length + 1;
      let current = -2;
      const setActive = (i: number) => {
        if (i === current) return;
        current = i;
        store.current.active = i;
        callouts.forEach((c, k) => (c.dataset.on = k === i ? "1" : "0"));
        if (lead) lead.dataset.on = i >= 0 ? "1" : "0";
        const c = callouts[i];
        if (c) {
          const r = c.getBoundingClientRect();
          store.current.anchor = { x: r.left - 2, y: r.top + 30 };
        }
      };
      const trig = ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          store.current.progress = self.progress;
          const sp = self.progress * n;
          const near = Math.round(sp);
          setActive(near >= 1 && near <= CHIPS.length && Math.abs(sp - near) < 0.34 ? near - 1 : -1);
          if (hud) gsap.set(hud, { opacity: Math.max(0, 1 - sp * 2.4) });
        },
        onRefresh: () => {
          const c = callouts[current];
          if (c) {
            const r = c.getBoundingClientRect();
            store.current.anchor = { x: r.left - 2, y: r.top + 30 };
          }
        },
      });
      setActive(-1);
      const move = (e: PointerEvent) => {
        const r = st.getBoundingClientRect();
        store.current.pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
        store.current.pointer.y = ((e.clientY - r.top) / r.height) * 2 - 1;
      };
      st.addEventListener("pointermove", move);
      ScrollTrigger.refresh();
      return () => {
        st.removeEventListener("pointermove", move);
        trig.kill();
        if (hud) gsap.set(hud, { clearProps: "all" });
      };
    },
    { dependencies: [mode], scope: section, revertOnUpdate: true },
  );

  const title = (
    <div className={s.silk}>
      <h1 id="v4-name" className={s.name}>
        <Decode as="span" className={s.nameLine} text={t.hero.firstName} start="load" delay={300} duration={1100} hover={false} />{" "}
        <Decode as="span" className={s.nameLine} text={t.hero.lastName} start="load" delay={500} duration={1100} hover={false} />
      </h1>
      <p className={s.role}>{t.hero.role}</p>
    </div>
  );

  const stops = CHIPS.map((c) => {
    if (c.id === "srss") {
      return { c, title: t.ui.nav.flagship, kind: t.flagship.role, period: t.flagship.period, status: undefined, note: undefined, summary: t.flagship.intro };
    }
    const p = t.projects.find((x) => x.id === c.id)!;
    return { c, title: p.title, kind: p.kind, period: p.period, status: p.status, note: p.note, summary: p.summary };
  });

  return (
    <section ref={section} className={s.hero} data-mode={mode} aria-labelledby="v4-name" id="top">
      <div ref={stage} className={s.stage}>
        {mode === "3d" ? (
          <>
            <Scene3D store={store.current} running={running} mono={mono} />
            <div ref={silk} className={s.silkProjected}>
              {title}
            </div>
            <svg className={s.leader} aria-hidden="true" data-leader data-on="0">
              <line ref={leader} x1="0" y1="0" x2="0" y2="0" />
              <circle ref={leaderDot} r="5" cx="-20" cy="-20" />
            </svg>
            <div className={s.callouts} aria-hidden="true">
              {stops.map((st) => (
                <div key={st.c.id} className={s.callout} data-callout data-on="0">
                  <p className={s.calloutRef}>
                    <span>{st.c.ref}</span>
                    <span>{st.kind}</span>
                  </p>
                  <p className={s.calloutTitle}>{st.title}</p>
                  <p className={s.calloutMeta}>
                    {st.period}
                    {st.status ? ` / ${st.status}` : ""}
                    {st.note ? `, ${st.note}` : ""}
                  </p>
                  <p className={s.calloutText}>{st.summary}</p>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className={s.flatHead}>
            {title}
            <FlatBoard mono={mono} L={L} />
          </div>
        )}
        <div className={s.hud} data-hud>
          <p className={s.hudTag}>{t.hero.tagline}</p>
          <p className={s.hudAvail}>
            <span className={s.ledDot} aria-hidden="true" />
            {t.hero.availability}
          </p>
          <div className={s.hudMeta}>
            <p>{t.hero.location}</p>
            <p className={s.credit}>{t.ui.photoCredit}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
