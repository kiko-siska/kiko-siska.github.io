import { useSyncExternalStore } from "react";

/** Which chapter the reader is in, for the running head. Kept outside React state of the page so the typeset DOM never re-renders. */
type Head = { numeral: string; title: string };
let current: Head = { numeral: "", title: "" };
const subs = new Set<() => void>();

export function setHead(next: Head) {
  if (next.numeral === current.numeral && next.title === current.title) return;
  current = next;
  subs.forEach((fn) => fn());
}
function subscribe(fn: () => void) {
  subs.add(fn);
  return () => subs.delete(fn);
}
const empty: Head = { numeral: "", title: "" };
export function useHead(): Head {
  return useSyncExternalStore(subscribe, () => current, () => empty);
}
