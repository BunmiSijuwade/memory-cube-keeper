import { useEffect } from "react";

const HREF =
  "https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap";

/** Adds the v0.2 fonts once. A <link> that fails to load just falls back to system fonts, it never breaks the page. */
export function useV2Fonts() {
  useEffect(() => {
    if (document.querySelector(`link[href="${HREF}"]`)) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = HREF;
    document.head.appendChild(link);
  }, []);
}
