"use client";
import type { RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const HARD = "expo.out";
const CUT = "power4.inOut";

/**
 * All v3 motion. Everything is set up inside a no-preference matchMedia, so
 * under reduced motion nothing is hidden and nothing moves.
 */
export function useBroadcastMotion(scope: RefObject<HTMLElement | null>, lang: string) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const q = <T extends Element = HTMLElement>(sel: string, el: ParentNode = root) =>
        Array.from(el.querySelectorAll<T>(sel) as NodeListOf<T>);
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        /* Hero: the frame cuts in, then the lower third builds bar by bar like a CG operator firing it. */
        const frame = root.querySelector("[data-hero-frame]");
        const tl = gsap.timeline({ defaults: { ease: HARD } });
        if (frame) {
          tl.fromTo(frame, { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.9, ease: CUT });
          const img = frame.querySelector("img");
          if (img) tl.from(img, { scale: 1.12, duration: 1.6 }, 0);
        }
        const bars = q("[data-lt-bar]");
        tl.from(bars, { scaleX: 0, transformOrigin: "0% 50%", duration: 0.55, stagger: 0.14 }, 0.55);
        tl.from(q("[data-lt-text]"), { yPercent: 115, duration: 0.5, stagger: 0.14 }, 0.75);
        tl.from(q("[data-hero-side] > *"), { clipPath: "inset(0 100% 0 0)", duration: 0.7, stagger: 0.1 }, 0.9);
        tl.from(q("[data-frame-bug]"), { autoAlpha: 0, duration: 0.01 }, 1.2);

        /* Section straps: tag cuts in, bar wipes across, text slides out from behind the tag. */
        q("[data-strap]").forEach((strap) => {
          const st = gsap.timeline({
            scrollTrigger: { trigger: strap, start: "top 90%", once: true },
            defaults: { ease: HARD },
          });
          st.from(strap.querySelector("[data-strap-tag]"), { scaleX: 0, transformOrigin: "0% 50%", duration: 0.4, ease: "power4.out" })
            .from(strap.querySelector("[data-strap-tag-text]"), { yPercent: 120, duration: 0.35 }, 0.2)
            .fromTo(
              strap.querySelector("[data-strap-bar]"),
              { clipPath: "inset(0 100% 0 0)" },
              { clipPath: "inset(0 0% 0 0)", duration: 0.6 },
              0.15,
            )
            .from(strap.querySelector("[data-strap-text]"), { xPercent: -40, duration: 0.6 }, 0.25);
        });

        /* Block-wipe headlines. */
        q("[data-wipe]").forEach((h) => {
          const block = h.querySelector("[data-wipe-block]");
          const text = h.querySelector("[data-wipe-text]");
          gsap.set(text, { autoAlpha: 0 });
          gsap
            .timeline({ scrollTrigger: { trigger: h, start: "top 88%", once: true } })
            .fromTo(block, { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: 0.45, ease: "power4.in" })
            .set(text, { autoAlpha: 1 })
            .set(block, { transformOrigin: "100% 50%" })
            .to(block, { scaleX: 0, duration: 0.5, ease: "power4.out" });
        });

        /* Rundown rows populate top to bottom, each one cut in from the left. */
        const rows = q("[data-row]");
        gsap.set(rows, { clipPath: "inset(0 100% 0 0)" });
        ScrollTrigger.batch(rows, {
          start: "top 92%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, { clipPath: "inset(0 0% 0 0)", duration: 0.7, ease: HARD, stagger: 0.09 }),
        });

        /* Video wall: each monitor switches on like a CRT, a line that snaps open with a flash. */
        q("[data-monitor]").forEach((m, i) => {
          const screen = m.querySelector("[data-screen]");
          gsap
            .timeline({ scrollTrigger: { trigger: m, start: "top 85%", once: true }, delay: (i % 2) * 0.12 })
            .fromTo(screen, { scaleY: 0.008, filter: "brightness(5)" }, { scaleY: 1, duration: 0.45, ease: HARD })
            .to(screen, { filter: "brightness(1)", duration: 0.5, ease: "power2.out" }, 0.2);
        });

        /* Timeline: the rail draws with the scroll, entries slide in hard. */
        const rail = root.querySelector("[data-rail]");
        if (rail) {
          gsap.fromTo(
            rail,
            { scaleY: 0 },
            {
              scaleY: 1,
              transformOrigin: "50% 0%",
              ease: "none",
              scrollTrigger: { trigger: rail, start: "top 75%", end: "bottom 60%", scrub: 0.4 },
            },
          );
        }
        const entries = q("[data-entry]");
        gsap.set(entries, { x: -56, autoAlpha: 0 });
        ScrollTrigger.batch(entries, {
          start: "top 88%",
          once: true,
          onEnter: (batch) => gsap.to(batch, { x: 0, autoAlpha: 1, duration: 0.6, ease: "power4.out", stagger: 0.1 }),
        });

        /* Numbers tick up to their real value. */
        q("[data-tick]").forEach((el) => {
          const target = Number(el.dataset.tick);
          const node = el.firstChild;
          if (!node || !Number.isFinite(target)) return;
          const proxy = { v: 0 };
          node.nodeValue = "0";
          gsap.to(proxy, {
            v: target,
            duration: Math.min(1.6, 0.6 + target / 120),
            ease: "power2.out",
            snap: { v: 1 },
            scrollTrigger: { trigger: el, start: "top 92%", once: true },
            onUpdate: () => {
              node.nodeValue = String(proxy.v);
            },
          });
        });

        return () => {
          q("[data-tick]").forEach((el) => {
            if (el.firstChild) el.firstChild.nodeValue = el.dataset.tick ?? "";
          });
        };
      });

      const refresh = () => ScrollTrigger.refresh();
      document.fonts?.ready.then(refresh);
      window.addEventListener("load", refresh);
      return () => {
        window.removeEventListener("load", refresh);
        mm.revert();
      };
    },
    { scope, dependencies: [lang], revertOnUpdate: true },
  );
}
