"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { en } from "@/content/en";

/** Every drawer has a hash route: #srss, #work, #work/<project id>, #about, #experience, #skills, #contact. */
export const SECTIONS = ["srss", "work", "about", "experience", "skills", "contact"] as const;
export type Section = (typeof SECTIONS)[number];
const IDS = new Set(en.projects.map((p) => p.id));

export function parseRoute(hash: string): string | null {
  let h = hash.replace(/^#\/?/, "");
  try { h = decodeURIComponent(h); } catch {}
  if ((SECTIONS as readonly string[]).includes(h)) return h;
  if (h.startsWith("work/") && IDS.has(h.slice(5))) return h;
  return null;
}

/**
 * Hash routing for the drawers. Opening pushes one history entry (so Back closes the drawer);
 * switching between drawers replaces it, so there is never more than one entry to unwind.
 * A drawer opened from a deep link closes with replaceState, so Back never leaves the site by surprise.
 * pushState/replaceState are used instead of location.hash so the page never jumps to an element id.
 */
export function useHashRoute() {
  const [route, setRoute] = useState<string | null>(null);
  const current = useRef<string | null>(null);
  const pushed = useRef(false);

  useEffect(() => {
    const first = parseRoute(location.hash);
    current.current = first;
    setRoute(first);
    const sync = () => {
      const r = parseRoute(location.hash);
      pushed.current = !!r;
      current.current = r;
      setRoute(r);
    };
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);

  const open = useCallback((r: string) => {
    const url = `${location.pathname}${location.search}#${r}`;
    if (current.current) history.replaceState(null, "", url);
    else {
      history.pushState(null, "", url);
      pushed.current = true;
    }
    current.current = r;
    setRoute(r);
  }, []);

  const close = useCallback(() => {
    if (!current.current) return;
    current.current = null;
    if (pushed.current) {
      pushed.current = false;
      history.back();
    } else {
      history.replaceState(null, "", `${location.pathname}${location.search}`);
    }
    setRoute(null);
  }, []);

  return { route, open, close };
}
