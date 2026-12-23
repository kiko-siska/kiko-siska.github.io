import type { Lang } from "@/content/types";

/** The seven channels, in remote-control order. The slug is also the URL hash. */
export const CHANNELS = ["about", "srss", "work", "clients", "experience", "skills", "contact"] as const;
export type Channel = (typeof CHANNELS)[number];

type L = {
  channels: Record<Channel, string>;
  channelsLabel: string;
  guide: string;
  ch: string;
  now: string;
  next: string;
  nextLabel: string;
  latest: string;
  pause: string;
  play: string;
  nextHeadline: string;
  pauseLabel: string;
  playLabel: string;
  keys: string;
  skip: string;
  portraitAlt: string;
  headAlt: string;
  colWhen: string;
  colTitle: string;
  backToList: string;
  enlarge: string;
  close: string;
  screenshots: string;
  openProgramme: string;
  programmes: (n: number) => string;
  sites: (n: number) => string;
  roles: (n: number) => string;
  groups: (n: number) => string;
  switchedTo: (n: number, name: string) => string;
  facts: string;
  infrastructure: string;
  parts: string;
  seeWork: string;
  codes: { live: string; pilot: string; dev: string; concept: string; oss: string };
};

export const labels: Record<Lang, L> = {
  en: {
    channels: {
      about: "About",
      srss: "ŠRSŠ",
      work: "Work",
      clients: "Clients",
      experience: "Experience & education",
      skills: "Skills & beyond code",
      contact: "Contact",
    },
    channelsLabel: "Channels",
    guide: "Channel guide",
    ch: "CH",
    now: "Now",
    next: "Next",
    nextLabel: "Switch to the next channel",
    latest: "Latest",
    pause: "Pause",
    play: "Play",
    nextHeadline: "Next",
    pauseLabel: "Pause the headlines",
    playLabel: "Play the headlines",
    keys: "Keys 1 to 7 switch channels",
    skip: "Skip to the channel",
    portraitAlt: "Kristián Šiška in a dark overcoat and red tie in front of St Peter's Basilica",
    headAlt: "Kristián Šiška",
    colWhen: "When",
    colTitle: "Programme",
    backToList: "Back to the list",
    enlarge: "Enlarge the picture",
    close: "Close",
    screenshots: "Screenshots",
    openProgramme: "Open",
    programmes: (n) => `${n} projects`,
    sites: (n) => `${n} websites`,
    roles: (n) => `${n} roles, school, awards`,
    groups: (n) => `${n} skill groups`,
    switchedTo: (n, name) => `Channel ${n}, ${name}`,
    facts: "In short",
    infrastructure: "Infrastructure",
    parts: "Systems",
    seeWork: "See the work",
    codes: { live: "Live", pilot: "Pilot", dev: "In development", concept: "Concept", oss: "Open source" },
  },
  sk: {
    channels: {
      about: "O mne",
      srss: "ŠRSŠ",
      work: "Projekty",
      clients: "Klienti",
      experience: "Skúsenosti a vzdelanie",
      skills: "Zručnosti a mimo kódu",
      contact: "Kontakt",
    },
    channelsLabel: "Kanály",
    guide: "Programový sprievodca",
    ch: "K",
    now: "Teraz",
    next: "Ďalej",
    nextLabel: "Prepnúť na ďalší kanál",
    latest: "Novinky",
    pause: "Pauza",
    play: "Spustiť",
    nextHeadline: "Ďalšia",
    pauseLabel: "Pozastaviť novinky",
    playLabel: "Spustiť novinky",
    keys: "Klávesy 1 až 7 prepínajú kanály",
    skip: "Preskočiť na kanál",
    portraitAlt: "Kristián Šiška v tmavom kabáte a červenej kravate pred Bazilikou svätého Petra",
    headAlt: "Kristián Šiška",
    colWhen: "Kedy",
    colTitle: "Program",
    backToList: "Späť na zoznam",
    enlarge: "Zväčšiť obrázok",
    close: "Zavrieť",
    screenshots: "Snímky obrazovky",
    openProgramme: "Otvoriť",
    programmes: (n) => `${n} projektov`,
    sites: (n) => `${n} weby`,
    roles: (n) => `${n} pozícií, škola, ocenenia`,
    groups: (n) => `${n} oblastí`,
    switchedTo: (n, name) => `Kanál ${n}, ${name}`,
    facts: "V skratke",
    infrastructure: "Infraštruktúra",
    parts: "Systémy",
    seeWork: "Pozrieť projekty",
    codes: { live: "Naživo", pilot: "Pilot", dev: "Vo vývoji", concept: "Koncept", oss: "Open source" },
  },
};

export type Labels = L;

/** Short status code for the guide, derived only from the English status string. */
export function statusCode(enStatus: string | undefined): keyof L["codes"] | null {
  if (!enStatus) return null;
  const x = enStatus.toLowerCase();
  if (x.startsWith("live")) return "live";
  if (x.includes("pilot")) return "pilot";
  if (x.includes("in development")) return "dev";
  if (x.includes("concept")) return "concept";
  if (x.includes("open source")) return "oss";
  return null;
}

export type Route = { ch: Channel; pid: string | null };

/** "#work/ticker" to a route. Unknown hashes fall back to About; a project id always resolves to its own group. */
export function parseHash(hash: string, projects: { id: string; group: "build" | "client" }[]): Route {
  const [head, tail] = hash.replace(/^#/, "").split("/");
  const p = tail ? projects.find((x) => x.id === tail) : undefined;
  if (p) return { ch: p.group === "client" ? "clients" : "work", pid: p.id };
  const ch = (CHANNELS as readonly string[]).includes(head) ? (head as Channel) : "about";
  return { ch, pid: null };
}
