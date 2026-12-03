import type { Lang } from "@/content/types";

/** Copy that exists only in this version (v6, "Patch Bay"). Every string has EN and SK. */
type Labels = {
  skip: string;
  open: string;
  close: string;
  search: string;
  searchLabel: string;
  searchPlaceholder: string;
  noResults: string;
  groupSections: string;
  groupProjects: string;
  filterLegend: string;
  filters: { all: string; build: string; client: string };
  projects: string;
  allProjects: string;
  prev: string;
  next: string;
  portraitAlt: string;
  screenshotOf: string;
  email: string;
  github: string;
  location: string;
  systems: string;
  keyMove: string;
  keyOpen: string;
  keyClose: string;
  menu: string;
  record: string;
};

export const labels: Record<Lang, Labels> = {
  en: {
    skip: "Skip to the overview",
    open: "Open",
    close: "Close",
    search: "Search",
    searchLabel: "Search sections and projects",
    searchPlaceholder: "Project, technology or type",
    noResults: "Nothing matches. Try a project name or a technology, for example Python.",
    groupSections: "Sections",
    groupProjects: "Projects",
    filterLegend: "Show",
    filters: { all: "All", build: "Builds", client: "Clients" },
    projects: "Projects",
    allProjects: "All projects",
    prev: "Previous project",
    next: "Next project",
    portraitAlt: "Kristián Šiška in a dark overcoat and a red tie, in front of St Peter's Basilica",
    screenshotOf: "Screenshot of",
    email: "Email",
    github: "GitHub",
    location: "Location",
    systems: "Systems",
    keyMove: "move",
    keyOpen: "open",
    keyClose: "close",
    menu: "Sections",
    record: "Record",
  },
  sk: {
    skip: "Preskočiť na prehľad",
    open: "Otvoriť",
    close: "Zavrieť",
    search: "Hľadať",
    searchLabel: "Hľadať sekcie a projekty",
    searchPlaceholder: "Projekt, technológia alebo typ",
    noResults: "Nič sa nenašlo. Skúste názov projektu alebo technológiu, napríklad Python.",
    groupSections: "Sekcie",
    groupProjects: "Projekty",
    filterLegend: "Zobraziť",
    filters: { all: "Všetko", build: "Vlastné", client: "Klienti" },
    projects: "Projekty",
    allProjects: "Všetky projekty",
    prev: "Predchádzajúci projekt",
    next: "Ďalší projekt",
    portraitAlt: "Kristián Šiška v tmavom kabáte a červenej kravate pred Bazilikou svätého Petra",
    screenshotOf: "Snímka obrazovky:",
    email: "E-mail",
    github: "GitHub",
    location: "Miesto",
    systems: "Systémy",
    keyMove: "výber",
    keyOpen: "otvoriť",
    keyClose: "zavrieť",
    menu: "Sekcie",
    record: "Ocenenia a vzdelanie",
  },
};
