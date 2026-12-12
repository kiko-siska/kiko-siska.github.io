import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kristián Šiška: portfolio versions",
  robots: { index: false, follow: false },
};

export default function VersionsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
