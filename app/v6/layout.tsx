import type { Metadata } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import { en } from "@/content/en";
import { s } from "./cls";
import "./v6.css";

/** Archivo with its width axis: wide and heavy for engraved panel titles, normal width for reading. */
const sans = Archivo({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--v6-sans", display: "swap" });
/** Plex Mono for the small engraved labels on the panel. */
const mono = IBM_Plex_Mono({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600"], variable: "--v6-mono", display: "swap" });

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: `${en.meta.title} (Patch Bay)`,
  description: en.meta.description,
};

export default function V6Layout({ children }: { children: React.ReactNode }) {
  return <div className={`${sans.variable} ${mono.variable} ${s.root}`}>{children}</div>;
}
