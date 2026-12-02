import type { Lang } from "@/content/types";

/** Decorative broadcast labels and the few interface strings specific to the v3 design. */
export const labels: Record<Lang, {
  live: string;
  portraitAlt: string;
  navLabel: string;
  clockZone: string;
  headlines: string;
  pause: string;
  play: string;
  pauseLabel: string;
  playLabel: string;
  skip: string;
  onAirNow: string;
  profile: string;
  lead: string;
  factBox: string;
  part: string;
  infrastructure: string;
  rundown: string;
  colSlot: string;
  colSlug: string;
  colStory: string;
  colTime: string;
  videoWall: string;
  input: string;
  timeline: string;
  results: string;
  dataDesk: string;
  offAir: string;
  newsroom: string;
  newsroomLine: string;
  codes: { live: string; pilot: string; dev: string; concept: string; oss: string };
}> = {
  en: {
    live: "LIVE",
    portraitAlt: "Kristián Šiška in a dark overcoat and red tie in front of St Peter's Basilica",
    navLabel: "Sections",
    clockZone: "BA",
    headlines: "Headlines",
    pause: "Pause",
    play: "Play",
    pauseLabel: "Pause the headline ticker",
    playLabel: "Play the headline ticker",
    skip: "Skip to content",
    onAirNow: "On air now",
    profile: "Profile",
    lead: "Lead story",
    factBox: "Fact box",
    part: "Part",
    infrastructure: "Infrastructure",
    rundown: "Rundown",
    colSlot: "No.",
    colSlug: "Desk",
    colStory: "Story",
    colTime: "Time",
    videoWall: "Video wall",
    input: "IN",
    timeline: "Timeline",
    results: "Results",
    dataDesk: "Data desk",
    offAir: "Off air",
    newsroom: "Newsroom",
    newsroomLine: "Get in touch with the newsroom",
    codes: { live: "LIVE", pilot: "PILOT", dev: "IN DEV", concept: "CONCEPT", oss: "OPEN SOURCE" },
  },
  sk: {
    live: "NAŽIVO",
    portraitAlt: "Kristián Šiška v tmavom kabáte a červenej kravate pred Bazilikou svätého Petra",
    navLabel: "Sekcie",
    clockZone: "BA",
    headlines: "Správy",
    pause: "Pauza",
    play: "Spustiť",
    pauseLabel: "Pozastaviť pás so správami",
    playLabel: "Spustiť pás so správami",
    skip: "Preskočiť na obsah",
    onAirNow: "Teraz vo vysielaní",
    profile: "Profil",
    lead: "Hlavná správa",
    factBox: "Fakty",
    part: "Časť",
    infrastructure: "Infraštruktúra",
    rundown: "Scenár",
    colSlot: "Č.",
    colSlug: "Rubrika",
    colStory: "Príbeh",
    colTime: "Čas",
    videoWall: "Videostena",
    input: "VSTUP",
    timeline: "Časová os",
    results: "Výsledky",
    dataDesk: "Dáta",
    offAir: "Mimo vysielania",
    newsroom: "Redakcia",
    newsroomLine: "Spojte sa s redakciou",
    codes: { live: "NAŽIVO", pilot: "PILOT", dev: "VO VÝVOJI", concept: "KONCEPT", oss: "OPEN SOURCE" },
  },
};

export type Labels = (typeof labels)["en"];

/** Rundown status code, derived only from an existing English status string. */
export function statusCode(enStatus: string | undefined): keyof Labels["codes"] | null {
  if (!enStatus) return null;
  const s = enStatus.toLowerCase();
  if (s.startsWith("live")) return "live";
  if (s.includes("pilot")) return "pilot";
  if (s.includes("in development")) return "dev";
  if (s.includes("concept")) return "concept";
  if (s.includes("open source")) return "oss";
  return null;
}
