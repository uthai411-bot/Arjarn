"use client";

import { useEffect } from "react";

/**
 * Set the browser-tab title at runtime. The static export's metadata titles are fixed at build time,
 * so pages whose title depends on the child's or parent's language set it here once that is known.
 * Next may write its metadata <title> after this effect (streamed metadata), so the title is kept
 * while the page is mounted: if something else changes it, it is set back.
 */
export function useDocTitle(title: string | null) {
  useEffect(() => {
    if (!title) return;
    const apply = () => {
      if (document.title !== title) document.title = title;
    };
    apply();
    const watch = new MutationObserver(apply);
    watch.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => watch.disconnect();
  }, [title]);
}
