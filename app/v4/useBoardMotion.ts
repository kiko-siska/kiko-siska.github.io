"use client";
import type { RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Board motion below the hero. Every effect comes from bring-up: current filling the power rail as you
 * scroll, IC leads soldering in, the logic analyzer capturing, displays switching on, test points
 * reporting PASS, the component reel feeding sideways. All of it lives inside a no-preference
 * matchMedia, so under reduced motion nothing is hidden and nothing moves.
 */
export function useBoardMotion(scope: RefObject<HTMLElement | null>, lang: string) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;
      const q = <T extends Element = HTMLElement>(sel: string) => Array.from(root.querySelectorAll<T>(sel));
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        /* Power rail fills with current as the page scrolls. */
        const board = root.querySelector<HTMLElement>("[data-board]");
        if (board) {
          ScrollTrigger.create({
            trigger: board,
            start: "top 60%",
            end: "bottom bottom",
            onUpdate: (self) => board.style.setProperty("--railp", self.progress.toFixed(4)),
            onLeaveBack: () => board.style.setProperty("--railp", "0"),
          });
          board.style.setProperty("--railp", "0");
        }

        /* IC leads: each pin label slides out of the package. */
        const pins = q("[data-pin]");
        if (pins.length) {
          gsap.from(pins, {
            clipPath: "inset(0 50% 0 50%)",
            duration: 0.5,
            ease: "power3.out",
            stagger: 0.05,
            scrollTrigger: { trigger: pins[0].closest("figure") ?? pins[0], start: "top 75%", once: true },
          });
        }

        /* Logic analyzer captures each channel left to right. */
        q("[data-wave]").forEach((w, i) => {
          gsap.fromTo(
            w,
            { clipPath: "inset(-4px 100% -4px 0)" },
            {
              clipPath: "inset(-4px 0% -4px 0)",
              duration: 1.3,
              ease: "none",
              delay: i * 0.08,
              scrollTrigger: { trigger: w, start: "top 85%", once: true },
            },
          );
        });

        /* Display modules: backlight on, then the image. */
        q("[data-screen]").forEach((sc) => {
          gsap
            .timeline({ scrollTrigger: { trigger: sc, start: "top 82%", once: true } })
            .fromTo(sc, { filter: "brightness(0)" }, { filter: "brightness(1.6)", duration: 0.25, ease: "power2.in" })
            .to(sc, { filter: "brightness(1)", duration: 0.6, ease: "power2.out" });
        });

        /* Test report: PASS stamps land one by one. */
        const pass = q("[data-pass]");
        if (pass.length) {
          gsap.from(pass, {
            scale: 1.8,
            autoAlpha: 0,
            rotate: -8,
            duration: 0.35,
            ease: "back.out(2)",
            stagger: 0.22,
            scrollTrigger: { trigger: pass[0], start: "top 85%", once: true },
          });
        }

        return () => {
          if (board) board.style.removeProperty("--railp");
        };
      });

      /* Component reel: pinned horizontal feed on large screens only. */
      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 1024px) and (min-height: 820px)", () => {
        const sec = root.querySelector<HTMLElement>("[data-reel]");
        const view = root.querySelector<HTMLElement>("[data-reel-view]");
        const track = root.querySelector<HTMLElement>("[data-track]");
        if (!sec || !view || !track) return;
        sec.dataset.pinned = "1";
        const dist = () => Math.max(0, track.scrollWidth - view.clientWidth);
        const tween = gsap.to(track, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: {
            trigger: sec,
            start: "top top",
            end: () => `+=${dist()}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
        // keyboard: focusing a link in a card that is off to the side scrolls the page to that card
        const st = tween.scrollTrigger;
        const onFocus = (e: FocusEvent) => {
          const card = (e.target as HTMLElement | null)?.closest?.("li");
          const d = dist();
          if (!card || !st || !d) return;
          const pad = parseFloat(getComputedStyle(view).paddingLeft) || 0;
          const x = Math.min(d, Math.max(0, card.offsetLeft - pad));
          window.scrollTo(0, st.start + (x / d) * (st.end - st.start));
        };
        track.addEventListener("focusin", onFocus);
        return () => {
          track.removeEventListener("focusin", onFocus);
          delete sec.dataset.pinned;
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
