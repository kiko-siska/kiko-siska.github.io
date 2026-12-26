"use client";

import Script from "next/script";
import { useEffect } from "react";

declare global {
  interface Window {
    umami?: { track: (event: string) => void };
  }
}

// Cookie-free visit counting by my own Umami; clicks on links that leave the site (or mail) are counted too.
export function Analytics() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      if (a.protocol === "mailto:") window.umami?.track("email");
      else if (a.host && a.host !== location.host) window.umami?.track(`out: ${a.host}`.slice(0, 50));
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return (
    <Script
      src="https://stats.alphaelectrical.sk/s.js"
      strategy="afterInteractive"
      data-website-id="629fa03e-1f34-5b9c-896a-b6507189bc39"
      data-domains="kiko-siska.github.io"
      data-exclude-search="true"
    />
  );
}
