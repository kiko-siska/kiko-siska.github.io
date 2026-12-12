import type { Metadata } from "next";
import { Sofia_Sans, Sofia_Sans_Condensed, Martian_Mono, Sedgwick_Ave } from "next/font/google";
import { en } from "@/content/en";
import { s } from "./cls";
import "./v2.css";

const sans = Sofia_Sans({ subsets: ["latin", "latin-ext"], variable: "--v2-sans", display: "swap" });
const cond = Sofia_Sans_Condensed({ subsets: ["latin", "latin-ext"], variable: "--v2-cond", display: "swap" });
const mono = Martian_Mono({ subsets: ["latin", "latin-ext"], variable: "--v2-mono", display: "swap" });
const marker = Sedgwick_Ave({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--v2-marker", display: "swap" });

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: `${en.meta.title} (Signal Chain)`,
  description: en.meta.description,
};

export default function V2Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${sans.variable} ${cond.variable} ${mono.variable} ${marker.variable} ${s.root}`}>
      {children}
    </div>
  );
}
