"use client";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { getContent, type Content, type Lang } from "@/content";

export const LANG_KEY = "ks-lang";

export function parseLang(value: string | null | undefined): Lang | null {
  return value === "en" || value === "sk" ? value : null;
}

/** Stored choice first, then browser language, then English. */
export function initialLang(stored: string | null, navigatorLang?: string): Lang {
  return parseLang(stored) ?? (navigatorLang?.toLowerCase().startsWith("sk") ? "sk" : "en");
}

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: Content };
const LangContext = createContext<Ctx | null>(null);

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  // Read storage in an effect (not during render) to avoid hydration mismatches.
  useEffect(() => {
    let stored: string | null = null;
    try { stored = localStorage.getItem(LANG_KEY); } catch {}
    setLangState(initialLang(stored, navigator.language));
  }, []);

  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { localStorage.setItem(LANG_KEY, l); } catch {}
  }, []);

  return <LangContext.Provider value={{ lang, setLang, t: getContent(lang) }}>{children}</LangContext.Provider>;
}

export function useLang(): Ctx {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used inside <LangProvider>");
  return ctx;
}
