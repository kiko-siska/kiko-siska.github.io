import type { Metadata } from "next";
import { Archivo, Martian_Mono } from "next/font/google";
import { s } from "./cls";

const sans = Archivo({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--font-v4-sans",
  display: "swap",
});
const mono = Martian_Mono({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--font-v4-mono",
  display: "swap",
});

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Bring-up | Kristián Šiška",
};

export default function V4Layout({ children }: { children: React.ReactNode }) {
  return <div className={`${sans.variable} ${mono.variable} ${s.root}`}>{children}</div>;
}
