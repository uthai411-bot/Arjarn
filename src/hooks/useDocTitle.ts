"use client";

import { useEffect } from "react";

/**
 * Set the browser-tab title at runtime. The static export's metadata titles are fixed at build time,
 * so pages whose title depends on the child's or parent's language set it here once that is known.
 */
export function useDocTitle(title: string | null) {
  useEffect(() => {
    if (title) document.title = title;
  }, [title]);
}
