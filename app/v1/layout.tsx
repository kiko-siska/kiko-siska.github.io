import type { Metadata } from "next";
import { Fraunces, Schibsted_Grotesk, IBM_Plex_Mono } from "next/font/google";
import { en } from "@/content/en";
import "./v1.css";

const serif = Fraunces({
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  axes: ["opsz", "SOFT", "WONK"],
  variable: "--v1-serif",
  display: "swap",
});
const sans = Schibsted_Grotesk({
  subsets: ["latin", "latin-ext"],
  variable: "--v1-sans",
  display: "swap",
});
const mono = IBM_Plex_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  variable: "--v1-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${en.hero.name}: Monograph`,
};

export default function V1Layout({ children }: { children: React.ReactNode }) {
  return <div className={`v1-root ${serif.variable} ${sans.variable} ${mono.variable}`}>{children}</div>;
}
