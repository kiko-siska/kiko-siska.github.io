import type { Lang } from "@/content/types";
import type { LineId, StatusCode } from "./network";

/** Small design-only labels for v7. Everything else comes from content/. */
type L = {
  mapTitle: string;
  mapHint: string;
  mapHover: string;
  mapLabel: string;
  stripLabel: string;
  key: string;
  linesKey: string;
  statusKey: string;
  lineNames: Record<LineId, string>;
  status: Record<StatusCode, string>;
  skip: string;
  openStation: (title: string, status: string | undefined) => string;
  board: string;
  close: string;
  linesHere: string;
  prev: string;
  next: string;
  prevLine: (line: string) => string;
  facts: string;
  parts: string;
  part: string;
  hereOn: (names: string) => string;
  alsoOn: string;
  portraitAlt: string;
  intro: string;
  disciplines: string;
  careerLine: string;
  careerNote: string;
  from: string;
  toPresent: string;
  trainAlt: string;
  notices: string;
  ticket: string;
  skillsTitle: string;
  localStops: string;
  terminus: string;
  directory: string;
  mail: string;
  github: string;
  jump: string;
};

const en: L = {
  mapTitle: "Network map",
  mapHint: "Select a station to open its board.",
  mapHover: "Hover a line to follow it.",
  mapLabel: "Line map of projects. Each station is a project, each line a discipline.",
  stripLabel: "Strip map of projects, one row per station",
  key: "Key",
  linesKey: "Lines",
  statusKey: "Stations",
  lineNames: { A: "AI & automation", W: "Web", H: "Hardware", I: "Infrastructure", S: "Sound & community" },
  status: {
    live: "Live",
    oss: "Open source",
    pilot: "Pilot",
    dev: "In development",
    concept: "Concept",
    none: "No status listed",
  },
  skip: "Skip to content",
  openStation: (title, status) => (status ? `${title}, ${status}. Open station board` : `${title}. Open station board`),
  board: "Station board",
  close: "Close",
  linesHere: "Lines at this station",
  prev: "Previous",
  next: "Next",
  prevLine: (line) => `Along line ${line}`,
  facts: "At a glance",
  parts: "Four systems at this station",
  part: "System",
  hereOn: (names) => `On ${names}`,
  alsoOn: "Also on",
  portraitAlt: "Portrait of Kristián Šiška",
  intro: "About the network",
  disciplines: "The five lines",
  careerLine: "Career line",
  careerNote: "Runs from the first job to today. The train follows your scroll.",
  from: "From",
  toPresent: "Today",
  trainAlt: "",
  notices: "Service notices",
  ticket: "Ticket",
  skillsTitle: "Lines index",
  localStops: "Local stops",
  terminus: "Terminus",
  directory: "Stations",
  mail: "Email",
  github: "GitHub",
  jump: "Map",
};

const sk: L = {
  mapTitle: "Schéma liniek",
  mapHint: "Vyber stanicu a otvorí sa jej tabuľa.",
  mapHover: "Nabehni na linku a sleduj jej trasu.",
  mapLabel: "Schéma liniek s projektmi. Každá stanica je projekt, každá linka odbor.",
  stripLabel: "Pásová schéma projektov, jeden riadok na stanicu",
  key: "Legenda",
  linesKey: "Linky",
  statusKey: "Stanice",
  lineNames: { A: "AI a automatizácia", W: "Web", H: "Hardvér", I: "Infraštruktúra", S: "Zvuk a komunita" },
  status: {
    live: "V prevádzke",
    oss: "Open source",
    pilot: "Pilot",
    dev: "Vo vývoji",
    concept: "Koncept",
    none: "Bez uvedeného stavu",
  },
  skip: "Preskočiť na obsah",
  openStation: (title, status) => (status ? `${title}, ${status}. Otvoriť tabuľu stanice` : `${title}. Otvoriť tabuľu stanice`),
  board: "Tabuľa stanice",
  close: "Zavrieť",
  linesHere: "Linky na tejto stanici",
  prev: "Predchádzajúca",
  next: "Nasledujúca",
  prevLine: (line) => `Po linke ${line}`,
  facts: "Stručne",
  parts: "Štyri systémy na tejto stanici",
  part: "Systém",
  hereOn: (names) => `Linky: ${names}`,
  alsoOn: "Ďalej aj",
  portraitAlt: "Portrét Kristiána Šišku",
  intro: "O sieti",
  disciplines: "Päť liniek",
  careerLine: "Pracovná linka",
  careerNote: "Vedie od prvej práce po dnešok. Vlak ide podľa tvojho posúvania.",
  from: "Od",
  toPresent: "Dnes",
  trainAlt: "",
  notices: "Oznamy pre cestujúcich",
  ticket: "Lístok",
  skillsTitle: "Register liniek",
  localStops: "Miestne zastávky",
  terminus: "Konečná",
  directory: "Stanice",
  mail: "E-mail",
  github: "GitHub",
  jump: "Schéma",
};

export const labels: Record<Lang, L> = { en, sk };
export type Labels = L;
