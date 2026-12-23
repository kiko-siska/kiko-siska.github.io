export type Lang = "en" | "sk";
export type Link = { label: string; href: string };

export type Project = {
  id: string;
  title: string;
  /** e.g. "AI automation", "Hardware", "Client website" */
  kind: string;
  group: "build" | "client";
  period: string;
  summary: string;
  role: string;
  stack: string[];
  highlights: string[];
  links: Link[];
  /** public/ path, pass through asset() */
  image?: string;
  /** says what the picture shows, e.g. that it is a render or uses sample data */
  imageCaption?: string;
  /** e.g. "Live", "Pilot", "In development", "Concept" */
  status?: string;
  note?: string;
};

export type Content = {
  meta: { title: string; description: string };
  ui: {
    nav: { work: string; flagship: string; about: string; experience: string; contact: string };
    switchLang: string;
    live: string;
    source: string;
    loginRequired: string;
    present: string;
    photoCredit: string;
    backToChooser: string;
    selectedWork: string;
    clientWork: string;
    awards: string;
    skills: string;
    languages: string;
    education: string;
    beyondCode: string;
    role: string;
    stack: string;
    status: string;
  };
  hero: {
    name: string;
    firstName: string;
    lastName: string;
    role: string;
    tagline: string;
    location: string;
    availability: string;
    /** short news-style lines, usable as a ticker */
    headlines: string[];
  };
  about: {
    heading: string;
    paragraphs: string[];
    disciplines: { name: string; detail: string }[];
  };
  flagship: {
    eyebrow: string;
    title: string;
    org: string;
    role: string;
    period: string;
    intro: string;
    parts: { title: string; summary: string; points: string[]; link?: Link; image?: string; /** gallery; the first one is also `image` */ shots: { src: string; caption: string }[] }[];
    /** said once under the gallery: the people in the screenshots are not real */
    shotsNote: string;
    infrastructure: string;
    stack: string[];
    facts: { label: string; value: string }[];
  };
  projects: Project[];
  experience: { role: string; org: string; place: string; period: string; points: string[] }[];
  education: { school: string; field: string; period: string; note: string };
  awards: { title: string; place: string; year: string }[];
  skills: { group: string; items: string[] }[];
  languages: { name: string; level: string }[];
  beyondCode: { heading: string; intro: string; items: { title: string; text: string }[] };
  contact: { heading: string; text: string; email: string; github: string; location: string; cta: string };
};
