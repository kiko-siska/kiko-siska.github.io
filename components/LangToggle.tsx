"use client";
import { useLang } from "@/lib/lang";

/** Unstyled language switch; versions pass className to style it. */
export function LangToggle({ className }: { className?: string }) {
  const { lang, setLang } = useLang();
  return (
    <button
      type="button"
      className={className}
      onClick={() => setLang(lang === "en" ? "sk" : "en")}
      aria-label={lang === "en" ? "Prepnúť do slovenčiny" : "Switch to English"}
    >
      <span aria-hidden={lang !== "en"} style={{ opacity: lang === "en" ? 1 : 0.45 }}>EN</span>
      <span aria-hidden="true"> / </span>
      <span aria-hidden={lang !== "sk"} style={{ opacity: lang === "sk" ? 1 : 0.45 }}>SK</span>
    </button>
  );
}
