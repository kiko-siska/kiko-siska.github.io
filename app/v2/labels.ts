import type { Lang } from "@/content/types";

/** Copy that exists only in this version (v2, "Signal Chain"). Every sentence has EN and SK. */
type Labels = {
  skip: string;
  sections: string;
  portraitAlt: string;
  screenshotOf: string;
  period: string;
  flowTitle: string;
  flow: { tag: string; name: string }[];
  email: string;
  github: string;
  stack: string;
};

export const labels: Record<Lang, Labels> = {
  en: {
    skip: "Skip to content",
    sections: "Sections",
    portraitAlt: "Kristián Šiška in a dark overcoat and a red tie, in front of St Peter's Basilica",
    screenshotOf: "Screenshot of",
    period: "Period",
    flowTitle: "Signal flow of the Ticker pipeline",
    flow: [
      { tag: "IN", name: "Sources" },
      { tag: "ASYNC", name: "Crawl" },
      { tag: "LLM", name: "LLM ranking" },
      { tag: "EDIT", name: "Editor approval" },
      { tag: "OUT", name: "On air" },
    ],
    email: "Email",
    github: "GitHub",
    stack: "Stack",
  },
  sk: {
    skip: "Preskočiť na obsah",
    sections: "Sekcie",
    portraitAlt: "Kristián Šiška v tmavom kabáte a červenej kravate pred Bazilikou svätého Petra",
    screenshotOf: "Snímka obrazovky:",
    period: "Obdobie",
    flowTitle: "Tok signálu v pipeline Tickera",
    flow: [
      { tag: "IN", name: "Zdroje" },
      { tag: "ASYNC", name: "Zber správ" },
      { tag: "LLM", name: "Hodnotenie LLM" },
      { tag: "EDIT", name: "Schválenie editorom" },
      { tag: "OUT", name: "Vo vysielaní" },
    ],
    email: "E-mail",
    github: "GitHub",
    stack: "Technológie",
  },
};
