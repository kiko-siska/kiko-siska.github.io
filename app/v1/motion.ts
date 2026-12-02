"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import type { RefObject } from "react";
import { setHead } from "./store";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const PRINT = "power3.out";

/**
 * Print-like motion for the monograph.
 * - typeset: lines rise out of their own line box, one after another, like slugs dropped into a forme
 * - wipe: figures uncovered by a paper mask pulled sideways
 * - numeral: chapter numbers turn over on their horizontal axis
 * - ink: pull quotes darken word by word with the scroll, ink soaking into paper
 * Everything is a .from() inside the no-preference branch, so reduced motion leaves the page static and fully visible.
 */
export function useMonographMotion(
  scope: RefObject<HTMLElement | null>,
  progress: RefObject<HTMLElement | null>,
  folio: RefObject<HTMLElement | null>,
) {
  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;

      // Running head: which chapter is open. Functional, so it runs regardless of motion preference.
      root.querySelectorAll<HTMLElement>("[data-chapter]").forEach((el) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 40%",
          end: "bottom 40%",
          onToggle: (self) => {
            if (self.isActive) setHead({ numeral: el.dataset.chapter ?? "", title: el.dataset.title ?? "" });
          },
          onLeaveBack: (self) => {
            if (self.trigger === root.querySelector("[data-chapter]")) setHead({ numeral: "", title: "" });
          },
        });
      });

      // Reading-progress rule under the running head (adapted from Magic UI scroll-progress).
      // The folio counts screen-pages, written straight to the DOM so React never re-renders the book.
      let lastPage = "";
      const writeFolio = () => {
        const el = folio.current;
        if (!el) return;
        const page = Math.floor(window.scrollY / window.innerHeight) + 1;
        const total = Math.ceil(document.documentElement.scrollHeight / window.innerHeight);
        const text = `${page} / ${total}`;
        if (text !== lastPage) { el.textContent = text; lastPage = text; }
      };
      writeFolio();
      if (progress.current) {
        gsap.fromTo(
          progress.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: true, onUpdate: writeFolio, onRefresh: writeFolio },
          },
        );
      }

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const lenis = new Lenis({ lerp: 0.11 });
        lenis.on("scroll", ScrollTrigger.update);
        const raf = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(raf);
        gsap.ticker.lagSmoothing(0);

        // Cover: the portrait is uncovered top to bottom, then the name is typeset.
        const cover = root.querySelector<HTMLElement>("[data-cover-photo]");
        if (cover) {
          gsap.fromTo(cover, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut" });
          const img = cover.querySelector("img");
          if (img) gsap.from(img, { scale: 1.12, duration: 2.2, ease: "expo.out" });
        }

        root.querySelectorAll<HTMLElement>("[data-typeset]").forEach((el) => {
          const onCover = el.closest("[data-cover]") !== null;
          SplitText.create(el, {
            type: "lines",
            mask: "lines",
            autoSplit: true,
            linesClass: "v1-line",
            onSplit(self) {
              return gsap.from(self.lines, {
                yPercent: 105,
                duration: onCover ? 1.1 : 0.9,
                ease: PRINT,
                stagger: onCover ? 0.12 : 0.08,
                delay: onCover ? 0.55 + Number(el.dataset.typeset || 0) * 0.25 : 0,
                scrollTrigger: onCover ? undefined : { trigger: el, start: "top 88%", once: true },
              });
            },
          });
        });

        root.querySelectorAll<HTMLElement>("[data-wipe]").forEach((el) => {
          const fromLeft = el.dataset.wipe !== "right";
          gsap.fromTo(
            el,
            { clipPath: fromLeft ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.3,
              ease: "expo.inOut",
              scrollTrigger: { trigger: el, start: "top 82%", once: true },
            },
          );
        });

        root.querySelectorAll<HTMLElement>("[data-numeral]").forEach((el) => {
          gsap.from(el, {
            rotateX: -95,
            transformPerspective: 600,
            transformOrigin: "50% 50% -0.3em",
            opacity: 0,
            duration: 1.1,
            ease: "back.out(1.4)",
            scrollTrigger: { trigger: el, start: "top 85%", once: true },
          });
        });

        const cs = getComputedStyle(root);
        const faint = cs.getPropertyValue("--v1-ink-faint").trim() || "#b9ad9a";
        const ink = cs.getPropertyValue("--v1-ink").trim() || "#1b1813";
        root.querySelectorAll<HTMLElement>("[data-ink]").forEach((el) => {
          SplitText.create(el, {
            type: "words",
            autoSplit: true,
            onSplit(self) {
              return gsap.fromTo(
                self.words,
                { color: faint },
                {
                  color: ink,
                  ease: "none",
                  stagger: 0.1,
                  scrollTrigger: { trigger: el, start: "top 85%", end: "bottom 55%", scrub: true },
                },
              );
            },
          });
        });

        // Rules drawn like a compositor's line.
        root.querySelectorAll<HTMLElement>("[data-rule]").forEach((el) => {
          gsap.from(el, {
            scaleX: 0,
            transformOrigin: "0% 50%",
            duration: 1.2,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          });
        });

        return () => {
          gsap.ticker.remove(raf);
          lenis.destroy();
        };
      });
    },
    { scope },
  );
}
