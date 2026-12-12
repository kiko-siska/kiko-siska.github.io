import type { Metadata } from "next";
import { Big_Shoulders, Schibsted_Grotesk, Spline_Sans_Mono } from "next/font/google";
import { en } from "@/content/en";
import { s } from "./cls";
import "./v5.css";

const display = Big_Shoulders({ subsets: ["latin", "latin-ext"], variable: "--v5-display", display: "swap", adjustFontFallback: false });
const body = Schibsted_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--v5-body", display: "swap" });
const mono = Spline_Sans_Mono({ subsets: ["latin", "latin-ext"], variable: "--v5-mono", display: "swap" });

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: `${en.meta.title} (Channel Guide)`,
  description: en.meta.description,
};

export default function V5Layout({ children }: { children: React.ReactNode }) {
  return <div className={`${display.variable} ${body.variable} ${mono.variable} ${s.root}`}>{children}</div>;
}
