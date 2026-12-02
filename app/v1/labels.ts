import type { Lang } from "@/content";

/** Small design labels for the Monograph version. Real copy lives in content/. */
const labels = {
  en: {
    edition: "A monograph",
    contents: "Contents",
    preface: "Preface",
    chapter: "Chapter",
    part: "Part",
    fig: "Fig.",
    plates: "Plates",
    plate: "Plate",
    infraNote: "A note on infrastructure",
    backMatter: "Back matter",
    index: "Index",
    colophon: "Colophon",
    links: "Links",
    period: "Period",
    skip: "Skip to the text",
    end: "End",
    cover: "Cover portrait",
    portraitAlt: "{name} in a dark overcoat and a red paisley tie, standing in front of the facade of St Peter's Basilica and looking up and away.",
    portraitWideAlt: "{name} in front of the columns and statues of St Peter's Basilica.",
    screenshotOf: "Screenshot of",
    progress: "Reading progress",
    email: "Email",
    place: "Location",
  },
  sk: {
    edition: "Monografia",
    contents: "Obsah",
    preface: "Predslov",
    chapter: "Kapitola",
    part: "Časť",
    fig: "Obr.",
    plates: "Obrazová príloha",
    plate: "Príloha",
    infraNote: "Poznámka k infraštruktúre",
    backMatter: "Dodatky",
    index: "Register",
    colophon: "Tiráž",
    links: "Odkazy",
    period: "Obdobie",
    skip: "Preskočiť na text",
    end: "Koniec",
    cover: "Portrét na obálke",
    portraitAlt: "{name} v tmavom kabáte a červenej kravate s paisley vzorom pred priečelím Baziliky svätého Petra, pozerá hore a do strany.",
    portraitWideAlt: "{name} pred stĺpmi a sochami Baziliky svätého Petra.",
    screenshotOf: "Snímka obrazovky:",
    progress: "Priebeh čítania",
    email: "E-mail",
    place: "Miesto",
  },
} satisfies Record<Lang, Record<string, string>>;

export type Labels = (typeof labels)["en"];
export function getLabels(lang: Lang): Labels {
  return labels[lang];
}

const ROMAN: [number, string][] = [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
export function roman(n: number): string {
  let out = "";
  for (const [v, s] of ROMAN) while (n >= v) { out += s; n -= v; }
  return out;
}
