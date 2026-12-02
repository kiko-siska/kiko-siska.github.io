import type { Lang } from "@/content/types";

/** Interface strings specific to the v4 "Bring-up" design. Real sentences exist in both languages. */
export type Labels = {
  skip: string;
  navLabel: string;
  portraitAlt: string;
  portraitHeadAlt: string;
  powerIn: string;
  datasheet: string;
  description: string;
  features: string;
  pinout: string;
  pinoutCaption: string;
  blockDiagram: string;
  characteristics: string;
  parameter: string;
  value: string;
  infrastructure: string;
  subsystem: string;
  reel: string;
  displays: string;
  timing: string;
  timingCaption: string;
  now: string;
  bom: string;
  colItem: string;
  colQty: string;
  colRef: string;
  colPart: string;
  colPackage: string;
  tests: string;
  testCol: string;
  resultCol: string;
  pass: string;
  fab: string;
  headers: string;
  flash: string;
  flashLines: [string, string, string];
  github: string;
  email: string;
  camera: string;
  scrollBoard: string;
  highlights: string;
  links: string;
  noLinks: string;
};

export const labels: Record<Lang, Labels> = {
  en: {
    skip: "Skip to content",
    navLabel: "Sections",
    portraitAlt: "Kristián Šiška in a dark overcoat and a red tie, in front of St Peter's Basilica",
    portraitHeadAlt: "Portrait of Kristián Šiška in a red tie",
    powerIn: "POWER IN",
    datasheet: "Datasheet",
    description: "General description",
    features: "Features",
    pinout: "Pin configuration",
    pinoutCaption: "Each pin is one part of the stack the system runs on.",
    blockDiagram: "Functional block diagram",
    characteristics: "Characteristics",
    parameter: "Parameter",
    value: "Value",
    infrastructure: "Infrastructure",
    subsystem: "Subsystem",
    reel: "Component reel",
    displays: "Display modules",
    timing: "Timing diagram",
    timingCaption: "Each signal is high while the role was active.",
    now: "now",
    bom: "Bill of materials",
    colItem: "Item",
    colQty: "Qty",
    colRef: "Designator",
    colPart: "Part",
    colPackage: "Package",
    tests: "Test report",
    testCol: "Test point",
    resultCol: "Result",
    pass: "PASS",
    fab: "Fabrication notes",
    headers: "Expansion headers",
    flash: "Flash firmware",
    flashLines: ["Connecting to J1 over USB-C", "Target found", "Ready to write"],
    github: "GitHub",
    email: "Email",
    camera: "Camera module",
    scrollBoard: "Board overview",
    highlights: "Highlights",
    links: "Links",
    noLinks: "No public link",
  },
  sk: {
    skip: "Preskočiť na obsah",
    navLabel: "Sekcie",
    portraitAlt: "Kristián Šiška v tmavom kabáte a červenej kravate pred Bazilikou svätého Petra",
    portraitHeadAlt: "Portrét Kristiána Šišku v červenej kravate",
    powerIn: "NAPÁJANIE",
    datasheet: "Katalógový list",
    description: "Všeobecný popis",
    features: "Vlastnosti",
    pinout: "Zapojenie vývodov",
    pinoutCaption: "Každý vývod je jedna časť technológií, na ktorých systém beží.",
    blockDiagram: "Funkčná bloková schéma",
    characteristics: "Parametre",
    parameter: "Parameter",
    value: "Hodnota",
    infrastructure: "Infraštruktúra",
    subsystem: "Subsystém",
    reel: "Cievka súčiastok",
    displays: "Zobrazovacie moduly",
    timing: "Časový diagram",
    timingCaption: "Každý signál je vo vysokej úrovni, kým rola trvala.",
    now: "teraz",
    bom: "Kusovník",
    colItem: "Pol.",
    colQty: "Ks",
    colRef: "Označenie",
    colPart: "Súčiastka",
    colPackage: "Puzdro",
    tests: "Protokol testov",
    testCol: "Testovací bod",
    resultCol: "Výsledok",
    pass: "PASS",
    fab: "Výrobné poznámky",
    headers: "Rozširujúce konektory",
    flash: "Nahrať firmvér",
    flashLines: ["Pripájam sa na J1 cez USB-C", "Cieľ nájdený", "Pripravené na zápis"],
    github: "GitHub",
    email: "E-mail",
    camera: "Kamerový modul",
    scrollBoard: "Prehľad dosky",
    highlights: "Hlavné body",
    links: "Odkazy",
    noLinks: "Bez verejného odkazu",
  },
};

/** Language-independent status code from the English status string (same idea as v3). */
export type StatusCode = "live" | "pilot" | "dev" | "concept" | "oss";
export function statusCode(enStatus?: string): StatusCode | null {
  if (!enStatus) return null;
  const s = enStatus.toLowerCase();
  if (s.startsWith("live")) return "live";
  if (s.startsWith("pilot")) return "pilot";
  if (s.includes("development")) return "dev";
  if (s.startsWith("concept")) return "concept";
  if (s.includes("open source")) return "oss";
  return null;
}
