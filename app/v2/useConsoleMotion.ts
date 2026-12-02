"use client";
import { type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { s } from "./cls";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * All motion for v2. The CSS default is the finished, readable state; everything here
 * only runs under prefers-reduced-motion: no-preference and is reverted otherwise.
 * The motion is the desk itself: faders ride up, meters move and knobs turn as a
 * channel passes, the signal walks through the Ticker diagram, the master meter tracks the page.
 */
export function useConsoleMotion(scope: RefObject<HTMLElement | null>, lang: string) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 900px)" },
        (ctx) => {
          const { motion, wide } = ctx.conditions as { motion: boolean; wide: boolean };
          if (!motion) return;
          const q = gsap.utils.selector(root);

          /* Power-on: tape is laid down, the monitor switches on, master meters kick. */
          const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
          intro
            .fromTo(q("[data-name-tape]"), { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9 })
            .fromTo(q("[data-screen]"), { scaleY: 0.015, filter: "brightness(2.4)" }, { scaleY: 1, filter: "brightness(1)", duration: 0.55, ease: "expo.out" }, 0.25);
          q("[data-hero] [data-meter]").forEach((m: HTMLElement, i: number) => {
            const lvl = Number(m.dataset.level ?? 0.7);
            intro.fromTo(m, { "--m": 0 }, { keyframes: [{ "--m": Math.min(1, lvl + 0.18), duration: 0.25 }, { "--m": lvl, duration: 0.6, ease: "power2.out" }] }, 0.35 + i * 0.06);
          });
          q("[data-hero] [data-fader-cap]").forEach((cap: HTMLElement, i: number) => {
            const slot = cap.parentElement as HTMLElement;
            const lvl = Number(cap.dataset.level ?? 0.7);
            intro.fromTo(cap, { y: () => (slot.clientHeight - cap.offsetHeight) * lvl }, { y: 0, duration: 0.9, ease: "power2.inOut" }, 0.3 + i * 0.08);
          });

          /* Channel strips: scroll is the engineer's hand. */
          q("[data-strip]").forEach((strip: HTMLElement) => {
            const own = <T extends Element>(sel: string) =>
              Array.from(strip.querySelectorAll<HTMLElement>(sel)).filter((el) => el.closest("[data-strip]") === strip) as unknown as T[];
            const tl = gsap.timeline({
              scrollTrigger: { trigger: strip, start: "top 88%", end: "bottom 20%", scrub: 0.6, invalidateOnRefresh: true },
            });
            own<HTMLElement>("[data-fader-cap]").forEach((cap) => {
              const slot = cap.parentElement as HTMLElement;
              const lvl = Number(cap.dataset.level ?? 0.7);
              const travel = () => (slot.clientHeight - cap.offsetHeight) * lvl;
              tl.fromTo(cap, { y: travel }, { y: 0, duration: 0.4, ease: "power2.out" }, 0).to(cap, { y: () => travel() * 0.35, duration: 0.6, ease: "sine.inOut" }, 0.4);
            });
            own<HTMLElement>("[data-meter]").forEach((m) => {
              const lvl = Number(m.dataset.level ?? 0.7);
              tl.fromTo(
                m,
                { "--m": 0.05 },
                {
                  keyframes: [
                    { "--m": lvl, duration: 0.3 },
                    { "--m": lvl * 0.7, duration: 0.12 },
                    { "--m": Math.min(1, lvl * 1.08), duration: 0.12 },
                    { "--m": lvl * 0.82, duration: 0.18 },
                    { "--m": lvl * 0.4, duration: 0.28 },
                  ],
                  ease: "none",
                },
                0,
              );
            });
            own<HTMLElement>("[data-knob]").forEach((k) => {
              tl.fromTo(k, { rotation: -140 }, { rotation: Number(k.dataset.angle ?? 30), duration: 0.45, ease: "power1.out" }, 0);
            });
            ScrollTrigger.create({ trigger: strip, start: "top 62%", end: "bottom 38%", toggleClass: { targets: strip, className: s.active } });
          });

          /* Ticker: the signal walks the patch, each stage lights when it arrives. */
          const flow = q("[data-flow]")[0] as HTMLElement | undefined;
          if (flow) {
            const wires = Array.from(flow.querySelectorAll<HTMLElement>("[data-wire]"));
            const nodes = Array.from(flow.querySelectorAll<HTMLElement>("[data-node]"));
            flow.classList.add(s.flowArmed);
            const light = (p: number) => {
              const n = p <= 0.001 ? 0 : 1 + Math.floor(p * wires.length + 0.02);
              nodes.forEach((node, i) => node.classList.toggle(s.nodeOn, i < n));
            };
            const prop = wide ? "scaleX" : "scaleY";
            const ftl = gsap.timeline({
              scrollTrigger: {
                trigger: flow,
                start: "top 80%",
                end: wide ? "bottom 45%" : "bottom 55%",
                scrub: 0.4,
                onUpdate: (self) => light(self.progress),
                onRefresh: (self) => light(self.progress),
              },
            });
            wires.forEach((w) => ftl.fromTo(w, { [prop]: 0 }, { [prop]: 1, duration: 1, ease: "none" }));
            light(0);
            return () => {
              flow.classList.remove(s.flowArmed);
              nodes.forEach((n) => n.classList.remove(s.nodeOn));
              root.querySelectorAll("[data-strip]").forEach((el) => el.classList.remove(s.active));
            };
          }
          return () => {
            root.querySelectorAll("[data-strip]").forEach((el) => el.classList.remove(s.active));
          };
        },
      );

      /* Master bridge meter: page position as programme level. */
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-master-meter]",
          { "--m": 0.02 },
          { "--m": 1, ease: "none", scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.3 } },
        );
      });

      const onLoad = () => ScrollTrigger.refresh();
      window.addEventListener("load", onLoad);
      return () => {
        window.removeEventListener("load", onLoad);
        mm.revert();
      };
    },
    { scope, dependencies: [lang], revertOnUpdate: true },
  );
}
