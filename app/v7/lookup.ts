import type { Content } from "@/content/types";
import { en } from "@/content/en";
import { statusCode, type StatusCode } from "./network";

export const FLAGSHIP = "srss";

/** The ŠRSŠ acronym is in brackets in the organisation name: "Študentská rada ... (ŠRSŠ)". */
export function acronym(t: Content): string {
  return /\(([^)]+)\)/.exec(t.flagship.org)?.[1] ?? "ŠRSŠ";
}

export type Info = { id: string; title: string; kind: string; status?: string; code: StatusCode; image?: string };

/** Title, kind and status text in the current language; status code from the English string for the same id. */
export function infoOf(t: Content, id: string): Info {
  if (id === FLAGSHIP) {
    return { id, title: acronym(t), kind: t.flagship.role, status: undefined, code: "live", image: t.flagship.parts[0]?.image };
  }
  const p = t.projects.find((x) => x.id === id)!;
  const enP = en.projects.find((x) => x.id === id);
  return { id, title: p.title, kind: p.kind, status: p.status, code: statusCode(enP?.status), image: p.image };
}
