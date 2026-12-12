"use client";
import Link from "next/link";
import { useLang } from "@/lib/lang";
import { LangToggle } from "@/components/LangToggle";

const versions = {
  en: [
    { href: "/v2/", n: "02", name: "Signal Chain", line: "A dark mixing console. Channel strips, faders and meters." },
    { href: "/v3/", n: "03", name: "On Air", line: "A newsroom broadcast. Ticker, lower thirds, hard grid." },
    { href: "/v4/", n: "04", name: "Bring-up", line: "A circuit board in 3D. Fly across it; every project is a chip." },
    { href: "/v5/", n: "05", name: "Channel Guide", line: "A TV programme guide on one screen. Switch channels, no scrolling." },
    { href: "/v6/", n: "06", name: "Patch Bay", line: "Everything on one panel. Open any module, or search with ⌘K." },
    { href: "/v7/", n: "07", name: "Line Map", line: "Your work as a transit map. Every discipline is a line; they all meet at ŠRSŠ." },
  ],
  sk: [
    { href: "/v2/", n: "02", name: "Signal Chain", line: "Tmavý mixážny pult. Kanály, fadery a meradlá." },
    { href: "/v3/", n: "03", name: "On Air", line: "Spravodajské vysielanie. Ticker, titulky, pevná mriežka." },
    { href: "/v4/", n: "04", name: "Bring-up", line: "Doska plošných spojov v 3D. Preleť ňou, každý projekt je čip." },
    { href: "/v5/", n: "05", name: "Channel Guide", line: "TV program na jednej obrazovke. Prepínaj kanály, bez scrollovania." },
    { href: "/v6/", n: "06", name: "Patch Bay", line: "Všetko na jednom paneli. Otvor ľubovoľný modul alebo hľadaj cez ⌘K." },
    { href: "/v7/", n: "07", name: "Line Map", line: "Tvoja práca ako mapa liniek. Každý odbor je linka a všetky sa stretajú pri ŠRSŠ." },
  ],
};

export default function Chooser() {
  const { lang, t } = useLang();
  return (
    <main className="min-h-screen bg-[#f3efe7] text-[#141414] px-6 py-10 md:px-16 md:py-16 font-sans">
      <div className="flex items-baseline justify-between gap-6 border-b border-[#141414] pb-4">
        <p className="text-sm tracking-wide">{t.hero.name}, portfolio</p>
        <LangToggle className="text-sm tracking-wide cursor-pointer" />
      </div>
      <h1 className="mt-14 max-w-3xl text-4xl md:text-6xl leading-[1.02] tracking-tight">
        {lang === "en" ? "Versions of one portfolio. Pick the one that feels like you." : "Verzie jedného portfólia. Vyber tú, ktorá ti sedí."}
      </h1>
      <ol className="mt-16 border-t border-[#141414]">
        {versions[lang].map((v) => (
          <li key={v.href} className="border-b border-[#141414]">
            <Link href={v.href} className="group grid grid-cols-[3rem_1fr] md:grid-cols-[5rem_18rem_1fr_auto] items-baseline gap-x-6 gap-y-1 py-7 hover:bg-[#141414] hover:text-[#f3efe7] transition-colors px-2">
              <span className="font-mono text-sm">{v.n}</span>
              <span className="text-2xl md:text-3xl">{v.name}</span>
              <span className="col-start-2 md:col-start-auto text-[#141414]/70 group-hover:text-[#f3efe7]/70">{v.line}</span>
              <span className="hidden md:inline font-mono text-sm" aria-hidden="true">→</span>
            </Link>
          </li>
        ))}
      </ol>
    </main>
  );
}
