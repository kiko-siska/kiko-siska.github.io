"use client";
import { useRef, type RefObject } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * v7 motion. Three things move, each for a reason:
 *  1. On load the lines are drawn in, then stations and labels appear: the network is being built.
 *  2. A train runs along the Web line while the map scrolls past: it shows the longest route.
 *  3. A train runs down the career line as the timeline scrolls: time moves in one direction.
 * Everything sits inside matchMedia("no-preference"), so reduced motion gets a static page, no train.
 * Starting states are applied by GSAP (gsap.from), never in CSS, so the pre-rendered HTML reads fine without JS.
 */
export function useV7Motion(scope: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  const bootRef = useRef(false);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add({ motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 1101px)" }, (ctx) => {
        const { motion, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };
        if (!motion) return;

        if (!bootRef.current) {
          bootRef.current = true;
          const tl = gsap.timeline({ defaults: { ease: "power2.inOut" } });
          tl.from(".v7-line-path", { strokeDashoffset: 1.001, duration: 1.7, stagger: 0.2 }, 0)
            .from(".v7-badge", { autoAlpha: 0, duration: 0.4, stagger: 0.08, clearProps: "opacity,visibility" }, 0.15)
            .from(".v7-svg .v7-st", { autoAlpha: 0, duration: 0.4, stagger: 0.04, clearProps: "opacity,visibility" }, 0.8)
            .from(".v7-map .v7-lab", { autoAlpha: 0, duration: 0.5, stagger: 0.035, clearProps: "opacity,visibility" }, 1.1)
            .from(".v7-legend", { autoAlpha: 0, duration: 0.5, clearProps: "opacity,visibility" }, 1.3);
        }

        // Career line train.
        const rail = scope.current?.querySelector<HTMLElement>(".v7-tl");
        const trainEl = scope.current?.querySelector<HTMLElement>(".v7-tl-train");
        if (rail && trainEl) {
          gsap.set(trainEl, { display: "block" });
          gsap.to(trainEl, {
            y: () => Math.max(0, rail.offsetHeight - trainEl.offsetHeight - 24),
            ease: "none",
            scrollTrigger: { trigger: rail, start: "top 55%", end: "bottom 55%", scrub: 0.4, invalidateOnRefresh: true },
          });
        }

        // Map train, desktop only. The Web line is the longest, so the train rides that.
        const map = scope.current?.querySelector<HTMLElement>(".v7-map");
        const path = scope.current?.querySelector<SVGPathElement>('.v7-line-path[data-line="W"]');
        const train = scope.current?.querySelector<SVGGElement>(".v7-train");
        let st: ScrollTrigger | null = null;
        if (desktop && map && path && train) {
          const len = path.getTotalLength();
          const place = (p: number) => {
            const at = Math.min(len, Math.max(0, p * len));
            const a = path.getPointAtLength(at);
            const b = path.getPointAtLength(Math.min(len, at + 2));
            const c = path.getPointAtLength(Math.max(0, at - 2));
            const ang = (Math.atan2(b.y - c.y, b.x - c.x) * 180) / Math.PI;
            train.setAttribute("transform", `translate(${a.x} ${a.y}) rotate(${ang})`);
            train.style.opacity = p < 0.02 || p > 0.985 ? "0" : "1";
          };
          place(0);
          train.style.display = "inline";
          st = ScrollTrigger.create({
            trigger: map,
            start: 0,
            end: "bottom 15%",
            scrub: 0.5,
            onUpdate: (self) => place(self.progress),
            onRefresh: (self) => place(self.progress),
          });
        }

        return () => {
          st?.kill();
          if (train) train.style.display = "";
          if (trainEl) gsap.set(trainEl, { clearProps: "display,transform" });
        };
      });

      return () => mm.revert();
    },
    { scope, dependencies: deps },
  );
}
