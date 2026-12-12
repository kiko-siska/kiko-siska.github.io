"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { en } from "@/content/en";
import { FLAGSHIP } from "./lookup";

const IDS = new Set<string>([...en.projects.map((p) => p.id), FLAGSHIP]);

/** "#ticker" to "ticker". Anything that is not a station id is not a route. */
export function parseStation(hash: string): string | null {
  let h = hash.replace(/^#\/?/, "");
  try { h = decodeURIComponent(h); } catch {}
  return IDS.has(h) ? h : null;
}

/**
 * Hash routing for the station board. Opening pushes one history entry (so Back closes the board);
 * moving between stations replaces it. A board opened from a deep link closes with replaceState, so
 * Back never leaves the site by surprise. pushState/replaceState keep the page from jumping to an element id.
 */
export function useStationHash() {
  const [id, setId] = useState<string | null>(null);
  const current = useRef<string | null>(null);
  const pushed = useRef(false);

  useEffect(() => {
    const first = parseStation(location.hash);
    current.current = first;
    setId(first);
    const sync = () => {
      const r = parseStation(location.hash);
      pushed.current = !!r;
      current.current = r;
      setId(r);
    };
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);

  const open = useCallback((next: string) => {
    const url = `${location.pathname}${location.search}#${next}`;
    if (current.current) history.replaceState(null, "", url);
    else {
      history.pushState(null, "", url);
      pushed.current = true;
    }
    current.current = next;
    setId(next);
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
    setId(null);
  }, []);

  return { id, open, close };
}
