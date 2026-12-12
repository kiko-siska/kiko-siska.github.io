import type { Metadata } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { en } from "@/content/en";
import { s } from "./cls";
import "./v7.css";

/** Barlow was drawn after highway and transit signage; the condensed cut is for station names. */
const body = Barlow({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600", "700"], variable: "--v7-body", display: "swap" });
const sign = Barlow_Condensed({ subsets: ["latin", "latin-ext"], weight: ["500", "600", "700"], variable: "--v7-sign-face", display: "swap" });

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: `${en.meta.title} (Line Map)`,
  description: en.meta.description,
};

export default function V7Layout({ children }: { children: React.ReactNode }) {
  return <div className={`${body.variable} ${sign.variable} ${s.root}`}>{children}</div>;
}
