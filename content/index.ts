import { en } from "./en";
import { sk } from "./sk";
import type { Content, Lang } from "./types";
export type { Content, Lang, Project, Link } from "./types";

export const content: Record<Lang, Content> = { en, sk };
export function getContent(lang: Lang): Content {
  return content[lang];
}
